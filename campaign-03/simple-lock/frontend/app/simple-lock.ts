import {
  ccc,
  bytesFrom,
  hashCkb,
  hashTypeToBytes,
  hexFrom,
} from "@ckb-ccc/core";
import deploymentScripts from "../../deployment/scripts.json";
import systemScripts from "../../deployment/system-scripts.json";
import { cccClient } from "./ccc-client";

type Deployment = {
  codeHash: string;
  hashType: "data" | "type" | "data1" | "data2";
  cellDeps: Array<{ cellDep: ccc.CellDepLike }>;
};

export type LockState = {
  address: string;
  lock: ccc.Script;
  commitment: string;
  salt: string;
};

export type SpendResult = {
  txHash: string;
  input: bigint;
  sent: bigint;
  change: bigint;
  fee: bigint;
};

const deployment = (deploymentScripts.devnet as Record<string, Deployment>)[
  "simple-lock.bc"
];
const ckbJsVm = systemScripts.devnet.ckb_js_vm;
const DOMAIN = new TextEncoder().encode("CKB_SIMPLE_LOCK_V1");
const FEE = 1000n;

function textBytes(value: string) {
  return new TextEncoder().encode(value);
}

function concat(...values: Uint8Array[]) {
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

function normalizeSalt(value: string) {
  const salt = value.startsWith("0x") ? value : `0x${value}`;
  if (!/^0x[0-9a-fA-F]{32}$/.test(salt)) {
    throw new Error("Salt must be exactly 16 bytes of hexadecimal data");
  }
  return salt.toLowerCase();
}

export function formatCkb(value: bigint) {
  return ccc.fixedPointToString(value);
}

export function parseCkb(value: string) {
  return ccc.fixedPointFrom(value);
}

export function getDeployment() {
  return deployment;
}

export function deriveLock(secret: string, saltValue: string): LockState {
  if (!deployment) throw new Error("simple-lock.bc is not deployed");
  if (!secret) throw new Error("Enter the lock secret");
  if (textBytes(secret).byteLength > 64) {
    throw new Error("Secret must not exceed 64 UTF-8 bytes");
  }

  const salt = normalizeSalt(saltValue);
  const commitment = hashCkb(
    hexFrom(concat(DOMAIN, bytesFrom(salt), textBytes(secret))),
  );
  const args =
    "0x0000" +
    deployment.codeHash.slice(2) +
    hexFrom(hashTypeToBytes(deployment.hashType)).slice(2) +
    salt.slice(2) +
    commitment.slice(2);
  const lock = ccc.Script.from({
    codeHash: ckbJsVm.script.codeHash,
    hashType: ckbJsVm.script.hashType,
    args,
  });

  return {
    address: ccc.Address.fromScript(lock, cccClient).toString(),
    lock,
    commitment,
    salt,
  };
}

export async function readCapacity(state: LockState) {
  return cccClient.getBalance([state.lock]);
}

export async function readTip() {
  return cccClient.getTip();
}

export async function spend(
  state: LockState,
  recipientAddress: string,
  amount: string,
  witness: string,
): Promise<SpendResult> {
  if (!witness) throw new Error("Enter the witness secret");
  if (textBytes(witness).byteLength > 64) {
    throw new Error("Witness must not exceed 64 UTF-8 bytes");
  }

  const recipient = await ccc.Address.fromString(recipientAddress, cccClient);
  const sent = parseCkb(amount);
  const recipientMinimum = ccc.fixedPointFrom(
    ccc.CellOutput.from({ capacity: sent, lock: recipient.script })
      .occupiedSize,
  );
  if (sent < recipientMinimum) {
    throw new Error(
      `Recipient output requires ${formatCkb(recipientMinimum)} CKB`,
    );
  }

  const changeMinimum = ccc.fixedPointFrom(
    ccc.CellOutput.from({ capacity: 0n, lock: state.lock }).occupiedSize,
  );
  const signer = new ccc.SignerCkbScriptReadonly(cccClient, state.lock);
  const transaction = ccc.Transaction.from({
    outputs: [{ lock: recipient.script, capacity: sent }],
    outputsData: [],
  });

  await transaction.addCellDeps(deployment.cellDeps[0].cellDep);
  await transaction.addCellDeps(ckbJsVm.script.cellDeps[0].cellDep);
  await transaction.completeInputsByCapacity(signer, changeMinimum + FEE);

  const input = await transaction.getInputsCapacity(cccClient);
  const change = input - sent - FEE;
  if (change < changeMinimum) {
    throw new Error(`Locked change requires ${formatCkb(changeMinimum)} CKB`);
  }
  transaction.addOutput({ lock: state.lock, capacity: change });
  transaction.setWitnessArgsAt(
    0,
    new ccc.WitnessArgs(hexFrom(textBytes(witness))),
  );

  const txHash = await cccClient.sendTransaction(transaction);
  return { txHash, input, sent, change, fee: FEE };
}

export async function waitForCommit(txHash: string, timeout = 120000) {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    const result = await cccClient.getTransaction(txHash);
    if (result?.status === "committed") return result;
    if (result?.status === "rejected") {
      throw new Error(result.reason ?? "Transaction rejected");
    }
    await new Promise((resolve) => setTimeout(resolve, 1200));
  }
  throw new Error(`Timed out waiting for ${txHash}`);
}
