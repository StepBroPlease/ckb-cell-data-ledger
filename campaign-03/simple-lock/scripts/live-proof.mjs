#!/usr/bin/env node

import fs from "node:fs";

const result = JSON.parse(
  fs.readFileSync(
    new URL("../../proof/campaign-03-result.json", import.meta.url),
  ),
);
const rpcUrl = result.rpcUrl;

async function rpc(method, params = []) {
  const response = await fetch(rpcUrl, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ id: 1, jsonrpc: "2.0", method, params }),
  });
  const body = await response.json();
  if (!response.ok || body.error) {
    throw new Error(body.error?.message || `RPC ${response.status}`);
  }
  return body.result;
}

function outPoint(txHash, index) {
  return { tx_hash: txHash, index: `0x${index.toString(16)}` };
}

function capacityCkb(cell) {
  if (!cell.cell) return null;
  const shannons = BigInt(cell.cell.output.capacity);
  const whole = shannons / 100_000_000n;
  const fraction = (shannons % 100_000_000n)
    .toString()
    .padStart(8, "0")
    .replace(/0+$/, "");
  return fraction ? `${whole}.${fraction}` : whole.toString();
}

const [
  tip,
  deployment,
  deposit,
  unlock,
  codeCell,
  spentDeposit,
  recipient,
  change,
] = await Promise.all([
  rpc("get_tip_header"),
  rpc("get_transaction", [result.contract.deploymentTx]),
  rpc("get_transaction", [result.deposit.txHash]),
  rpc("get_transaction", [result.unlock.txHash]),
  rpc("get_live_cell", [outPoint(result.contract.deploymentTx, 0), true]),
  rpc("get_live_cell", [outPoint(result.deposit.txHash, 0), true]),
  rpc("get_live_cell", [outPoint(result.unlock.txHash, 0), true]),
  rpc("get_live_cell", [outPoint(result.unlock.txHash, 1), true]),
]);

console.log(
  JSON.stringify(
    {
      node: { rpc: rpcUrl, tip: tip.number },
      transactions: {
        deployment: {
          hash: result.contract.deploymentTx,
          status: deployment.tx_status.status,
        },
        deposit: {
          hash: result.deposit.txHash,
          status: deposit.tx_status.status,
        },
        unlock: {
          hash: result.unlock.txHash,
          status: unlock.tx_status.status,
        },
      },
      cells: {
        deployedBytecode: {
          status: codeCell.status,
          dataHash: result.contract.codeHash,
        },
        depositAfterUnlock: { status: spentDeposit.status },
        recipient: {
          status: recipient.status,
          capacityCkb: capacityCkb(recipient),
        },
        lockChange: {
          status: change.status,
          capacityCkb: capacityCkb(change),
        },
      },
    },
    null,
    2,
  ),
);
