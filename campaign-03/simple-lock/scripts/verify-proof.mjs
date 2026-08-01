#!/usr/bin/env node

import { ccc, bytesFrom, hashTypeToBytes, hexFrom } from "@ckb-ccc/core";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const directory = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(directory, "..");
const proofDirectory = path.resolve(root, "../proof");
const evidence = JSON.parse(
  fs.readFileSync(path.join(proofDirectory, "rpc-evidence.json"), "utf8"),
);
const deployments = JSON.parse(
  fs.readFileSync(path.join(root, "deployment/scripts.json"), "utf8"),
);
const systemScripts = JSON.parse(
  fs.readFileSync(path.join(root, "deployment/system-scripts.json"), "utf8"),
);
const bytecode = fs.readFileSync(path.join(root, "dist/simple-lock.bc"));

const DEPLOYMENT_TX =
  "0x6dcd1496e338795c437764ee03fba142ebb9fbb81bd38e7a71ff23075854b35e";
const DEPOSIT_TX =
  "0x521a422e7765c1707fcc91cb5d8e7711d8b4c00d790d54a3fd3a6f31f457ccaa";
const UNLOCK_TX =
  "0xb5aa717049eb8c76ce76c22e199710ac9e65b61539074f288c67b203dfda530b";
const PREIMAGE = "cells are state, not accounts";
const SALT = "0x7374657062726f2d6c6f636b2d303031";
const OTHER_SALT = "0x7374657062726f2d6c6f636b2d303032";
const DOMAIN = new TextEncoder().encode("CKB_SIMPLE_LOCK_V1");
const CODE_HASH =
  "0xb635dac53a92d68c2b2dfa32851f2b99674d61f151c04ee5246c462732b141c3";
const COMMITMENT =
  "0x114916ac2b15512f3074126e3172e4abebd5723121abdd218e873bb0f737241d";

const checks = [];
function check(name, condition) {
  if (!condition) throw new Error(`FAIL ${name}`);
  checks.push(name);
  console.log(`PASS ${name}`);
}

function textToHex(value) {
  return hexFrom(new TextEncoder().encode(value));
}

function concat(...values) {
  const result = new Uint8Array(
    values.reduce((length, value) => length + value.byteLength, 0),
  );
  let offset = 0;
  for (const value of values) {
    result.set(value, offset);
    offset += value.byteLength;
  }
  return result;
}

function scriptFromRpc(script) {
  return ccc.Script.from({
    codeHash: script.code_hash,
    hashType: script.hash_type,
    args: script.args,
  });
}

function capacity(output) {
  return BigInt(output.capacity);
}

const deployment = evidence.deploymentTransaction;
const deposit = evidence.depositTransaction;
const unlock = evidence.unlockTransaction;
const deploymentInfo = deployments.devnet["simple-lock.bc"];
const deploymentOutput = deployment.transaction.outputs[0];
const depositOutput = deposit.transaction.outputs[0];
const recipientOutput = unlock.transaction.outputs[0];
const changeOutput = unlock.transaction.outputs[1];
const expectedWitness = hexFrom(
  new ccc.WitnessArgs(textToHex(PREIMAGE)).toBytes(),
);
const bytecodeHex = hexFrom(bytecode);
const computedCodeHash = ccc.hashCkb(bytecodeHex);
const computedCommitment = ccc.hashCkb(
  hexFrom(concat(DOMAIN, bytesFrom(SALT), new TextEncoder().encode(PREIMAGE))),
);
const alternateCommitment = ccc.hashCkb(
  hexFrom(
    concat(DOMAIN, bytesFrom(OTHER_SALT), new TextEncoder().encode(PREIMAGE)),
  ),
);
const expectedArgs =
  "0x0000" +
  CODE_HASH.slice(2) +
  hexFrom(hashTypeToBytes(deploymentInfo.hashType)).slice(2) +
  SALT.slice(2) +
  COMMITMENT.slice(2);

check(
  "proof schema",
  evidence.schema === "ckb-campaign-03-salted-simple-lock-proof-v1",
);
check("network scope", evidence.network === "OffCKB local devnet");
check("deployment hash ledger", evidence.hashes.deploymentTx === DEPLOYMENT_TX);
check("deposit hash ledger", evidence.hashes.depositTx === DEPOSIT_TX);
check("unlock hash ledger", evidence.hashes.unlockTx === UNLOCK_TX);
check(
  "deployment transaction hash",
  deployment.transaction.hash === DEPLOYMENT_TX,
);
check("deposit transaction hash", deposit.transaction.hash === DEPOSIT_TX);
check("unlock transaction hash", unlock.transaction.hash === UNLOCK_TX);
check("deployment committed", deployment.tx_status.status === "committed");
check("deposit committed", deposit.tx_status.status === "committed");
check("unlock committed", unlock.tx_status.status === "committed");
check("deployment metadata hash", deploymentInfo.codeHash === CODE_HASH);
check(
  "deployment metadata transaction",
  deploymentInfo.cellDeps[0].cellDep.outPoint.txHash === DEPLOYMENT_TX,
);
check("compiled bytecode CKB hash", computedCodeHash === CODE_HASH);
check(
  "deployment bytecode content",
  evidence.liveCells.deploymentCell.cell.data.content === bytecodeHex,
);
check(
  "deployment live-cell data hash",
  evidence.liveCells.deploymentCell.cell.data.hash === CODE_HASH,
);
check(
  "deployment cell is live",
  evidence.liveCells.deploymentCell.status === "live",
);
check("salted commitment", computedCommitment === COMMITMENT);
check("salt changes commitment", alternateCommitment !== COMMITMENT);
check("salted argument bytes", depositOutput.lock.args === expectedArgs);
check(
  "salted argument length",
  (depositOutput.lock.args.length - 2) / 2 === 83,
);
check(
  "argument salt bytes",
  depositOutput.lock.args.slice(72, 104) === SALT.slice(2),
);
check(
  "argument commitment bytes",
  depositOutput.lock.args.slice(104) === COMMITMENT.slice(2),
);
check(
  "salted lock code hash",
  depositOutput.lock.code_hash ===
    systemScripts.devnet.ckb_js_vm.script.codeHash,
);
check("salted lock hash type", depositOutput.lock.hash_type === "type");
check("deposit output count", deposit.transaction.outputs.length === 2);
check("deposit output data", deposit.transaction.outputs_data[0] === "0x");
check(
  "deposit capacity",
  capacity(depositOutput) === ccc.fixedPointFrom("420"),
);
check("unlock input count", unlock.transaction.inputs.length === 1);
check(
  "unlock spends deposit",
  unlock.transaction.inputs[0].previous_output.tx_hash === DEPOSIT_TX,
);
check(
  "unlock spends deposit index zero",
  unlock.transaction.inputs[0].previous_output.index === "0x0",
);
check(
  "unlock contract dependency",
  unlock.transaction.cell_deps.some(
    (dep) => dep.out_point.tx_hash === DEPLOYMENT_TX,
  ),
);
check("unlock output count", unlock.transaction.outputs.length === 2);
check(
  "recipient capacity",
  capacity(recipientOutput) === ccc.fixedPointFrom("130"),
);
check(
  "change capacity",
  capacity(changeOutput) === ccc.fixedPointFrom("289.99999"),
);
check(
  "change preserves salted lock",
  JSON.stringify(changeOutput.lock) === JSON.stringify(depositOutput.lock),
);
check("recipient data empty", unlock.transaction.outputs_data[0] === "0x");
check("change data empty", unlock.transaction.outputs_data[1] === "0x");
check(
  "canonical preimage witness",
  unlock.transaction.witnesses[0] === expectedWitness,
);
check(
  "transaction fee",
  capacity(depositOutput) -
    capacity(recipientOutput) -
    capacity(changeOutput) ===
    1000n,
);
check(
  "spent deposit is unknown",
  evidence.liveCells.spentDepositCell.status === "unknown",
);
check(
  "spent deposit has no cell",
  evidence.liveCells.spentDepositCell.cell === null,
);
check(
  "recipient cell is live",
  evidence.liveCells.recipientCell.status === "live",
);
check(
  "recipient live capacity",
  capacity(evidence.liveCells.recipientCell.cell.output) ===
    ccc.fixedPointFrom("130"),
);
check(
  "recipient live lock",
  JSON.stringify(evidence.liveCells.recipientCell.cell.output.lock) ===
    JSON.stringify(recipientOutput.lock),
);
check("change cell is live", evidence.liveCells.changeCell.status === "live");
check(
  "change live capacity",
  capacity(evidence.liveCells.changeCell.cell.output) ===
    ccc.fixedPointFrom("289.99999"),
);
check(
  "change live lock",
  JSON.stringify(evidence.liveCells.changeCell.cell.output.lock) ===
    JSON.stringify(changeOutput.lock),
);
check(
  "raw proof excludes private key",
  !JSON.stringify(evidence).includes("PRIVATE_KEY"),
);

console.log(`VERIFICATION passed: ${checks.length} checks`);
