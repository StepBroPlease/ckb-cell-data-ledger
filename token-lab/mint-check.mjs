import assert from "node:assert/strict";
import { mkdir, writeFile } from "node:fs/promises";
import { ccc } from "@ckb-ccc/core";
import { argsForIssuer, findCoins, jsonSafe, makeAccount, mintCoins, moveCoins } from "./engine.ts";
import { labClient } from "./net.ts";

const labKey = process.env.LAB_KEY;
const labTo = process.env.LAB_TO;
if (!labKey || !labTo) throw new Error("Set LAB_KEY and LAB_TO from test-only offckb accounts.");

const minted = process.env.LAB_MINT ?? "1337";
const moved = process.env.LAB_SEND ?? "317";
const trail = [];
const note = (event, details) => {
  const line = JSON.stringify(jsonSafe({ event, ...details }), null, 2);
  trail.push(line);
  console.log(line);
};

async function chainCall(method, params) {
  const reply = await fetch("http://127.0.0.1:28114", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
  if (!reply.ok) throw new Error(`RPC HTTP ${reply.status}`);
  const response = await reply.json();
  if (response.error) throw new Error(JSON.stringify(response.error));
  return response.result;
}

async function indexed(hash, lockHash) {
  const deadline = Date.now() + 30000;
  while (Date.now() < deadline) {
    const found = await findCoins(lockHash);
    if (found.some((cell) => cell.outPoint.txHash === hash)) return found;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`Indexer did not return transaction ${hash}`);
}

const issuer = await makeAccount(labKey);
const holder = await ccc.Address.fromString(labTo, labClient);
assert(!issuer.script.eq(holder.script), "Issuer and recipient must be different accounts");
const ownerHash = issuer.script.hash();
const issuedTypeArgs = argsForIssuer(ownerHash);
const oldRows = await findCoins(ownerHash);
const sum = (rows) => rows.reduce((total, cell) => total + BigInt(cell.units), 0n);
const heldBy = (rows, lock) => rows.filter((cell) => cell.lock.eq(lock));
note("before", { issuer: issuer.address, ownerHash, recipient: labTo, cells: oldRows });

const issue = await mintCoins(labKey, minted);
const created = await indexed(issue.hash, ownerHash);
const issueRpc = await chainCall("get_transaction", [issue.hash]);
assert.equal(issueRpc.tx_status.status, "committed");
assert.equal(sum(created), sum(oldRows) + BigInt(minted));
assert(created.some((cell) => cell.outPoint.txHash === issue.hash && cell.units === minted));
note("mint", { hash: issue.hash, status: issueRpc.tx_status, minted, args: issuedTypeArgs });
note("query", { input: ownerHash, cells: created });

const send = await moveCoins(labKey, issuedTypeArgs, moved, labTo);
const finalRows = await indexed(send.hash, ownerHash);
const sendRpc = await chainCall("get_transaction", [send.hash]);
assert.equal(sendRpc.tx_status.status, "committed");
assert.equal(sum(finalRows), sum(created), "Transfer must conserve token units");
assert.equal(sum(heldBy(finalRows, holder.script)), sum(heldBy(oldRows, holder.script)) + BigInt(moved));
assert.equal(sum(heldBy(finalRows, issuer.script)), sum(heldBy(created, issuer.script)) - BigInt(moved));
const transferredRows = finalRows.filter((cell) => cell.outPoint.txHash === send.hash);
assert(transferredRows.some((cell) => cell.lock.eq(holder.script) && cell.units === moved));
assert(transferredRows.every((cell) => cell.type?.eq(issue.output.type)));
note("transfer", { hash: send.hash, status: sendRpc.tx_status, moved, change: send.change, cells: finalRows });

const liveRows = [];
for (const cell of transferredRows) {
  const live = await chainCall("get_live_cell", [{ tx_hash: cell.outPoint.txHash, index: `0x${cell.outPoint.index.toString(16)}` }, true]);
  assert.equal(live.status, "live");
  assert.equal(ccc.numLeFromBytes(live.cell.data.content).toString(), cell.units);
  liveRows.push({ outPoint: cell.outPoint, ...live });
}

const receipt = jsonSafe({
  capturedAt: new Date().toISOString(),
  project: "ckb-cell-data-ledger / Token Lab",
  chain: "OffCKB local devnet",
  rpc: "http://127.0.0.1:28114",
  dapp: "http://localhost:1241/page.html",
  ownerHash,
  issuedTypeArgs,
  issuer: issuer.address,
  recipient: labTo,
  mint: { hash: issue.hash, units: minted, status: issueRpc.tx_status.status, blockHash: issueRpc.tx_status.block_hash },
  query: { input: ownerHash, cellCount: created.length, cells: created },
  send: { hash: send.hash, units: moved, change: send.change, status: sendRpc.tx_status.status, blockHash: sendRpc.tx_status.block_hash },
  after: finalRows,
  checks: { issueCommitted: true, sendCommitted: true, supplyConserved: true, recipientLockChanged: true, typeUnchanged: true, liveCellsReadBack: true },
  rpcEvidence: { issue: issueRpc, transfer: sendRpc, liveRows },
});

await mkdir(new URL("./evidence/", import.meta.url), { recursive: true });
await writeFile(new URL("./evidence/receipt.json", import.meta.url), `${JSON.stringify(receipt, null, 2)}\n`);
note("verified", { mintHash: issue.hash, sendHash: send.hash, units: moved, change: send.change });
await writeFile(new URL("./evidence/ledger-run.log", import.meta.url), `${trail.join("\n\n")}\n`);
