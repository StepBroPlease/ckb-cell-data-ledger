import { ccc, Script } from "@ckb-ccc/core";
import { labClient } from "./net.ts";

export type WalletView = {
  script: Script;
  address: string;
};

export async function makeAccount(secret: string): Promise<WalletView> {
  const signer = new ccc.SignerCkbPrivateKey(labClient, secret);
  const address = await signer.getAddressObjSecp256k1();
  return { script: address.script, address: address.toString() };
}

export async function readFunds(addressText: string): Promise<bigint> {
  const address = await ccc.Address.fromString(addressText, labClient);
  return labClient.getBalance([address.script]);
}

export function toCkb(shannon: bigint): string {
  return ccc.fixedPointToString(shannon);
}

export function argsForIssuer(lockHash: string): string {
  if (!/^0x[0-9a-fA-F]{64}$/.test(lockHash)) throw new Error("Enter a 32-byte issuer Lock Script Hash.");
  return `${lockHash}00000000`;
}

function parseUnits(units: string): bigint {
  if (!/^[0-9]+$/.test(units)) throw new Error("Units must be a positive whole number.");
  const count = BigInt(units);
  if (count <= 0n || count >= 1n << 128n) throw new Error("Units must fit in an unsigned 128-bit amount.");
  return count;
}

async function xudtType(args: string): Promise<Script> {
  return Script.fromKnownScript(labClient, ccc.KnownScript.XUdt, args);
}

export async function mintCoins(secret: string, units: string) {
  const count = parseUnits(units);
  const signer = new ccc.SignerCkbPrivateKey(labClient, secret);
  const issuer = await signer.getAddressObjSecp256k1();
  const issuerArgs = argsForIssuer(issuer.script.hash());
  const type = await xudtType(issuerArgs);
  const tx = ccc.Transaction.from({
    outputs: [{ lock: issuer.script, type }],
    outputsData: [ccc.numLeToBytes(count, 16)],
  });

  await tx.addCellDepsOfKnownScripts(labClient, ccc.KnownScript.XUdt);
  await tx.completeInputsByCapacity(signer);
  await tx.completeFeeBy(signer, 1000);
  const hash = await signer.sendTransaction(tx);
  await waitFor(hash);
  return { hash, issuer, issuerArgs, output: tx.outputs[0] };
}

export type TokenCell = {
  outPoint: ccc.OutPoint;
  units: string;
  lock: Script;
  type: Script | undefined;
};

export async function findCoins(issuerLockHash: string): Promise<TokenCell[]> {
  const type = await xudtType(argsForIssuer(issuerLockHash));
  const found: TokenCell[] = [];
  for await (const cell of labClient.findCellsByType(type, true)) {
    found.push({
      outPoint: cell.outPoint,
      units: ccc.numLeFromBytes(cell.outputData).toString(),
      lock: cell.cellOutput.lock,
      type: cell.cellOutput.type,
    });
  }
  return found;
}

export async function moveCoins(
  secret: string,
  issuerArgs: string,
  units: string,
  destination: string,
) {
  const count = parseUnits(units);
  if (!/^0x[0-9a-fA-F]{64}00000000$/.test(issuerArgs)) throw new Error("This lab uses issuer hash followed by the zero xUDT flags.");
  const signer = new ccc.SignerCkbPrivateKey(labClient, secret);
  const sender = await signer.getAddressObjSecp256k1();
  const recipient = await ccc.Address.fromString(destination, labClient);
  if (recipient.script.eq(sender.script)) throw new Error("Choose a different recipient account.");
  const type = await xudtType(issuerArgs);
  const tx = ccc.Transaction.from({
    outputs: [{ lock: recipient.script, type }],
    outputsData: [ccc.numLeToBytes(count, 16)],
  });

  await tx.completeInputsByUdt(signer, type);
  const change = (await tx.getInputsUdtBalance(labClient, type)) - tx.getOutputsUdtBalance(type);
  if (change < 0n) throw new Error("The wallet does not hold enough tokens.");
  if (change > ccc.Zero) {
    tx.addOutput({ lock: sender.script, type }, ccc.numLeToBytes(change, 16));
  }
  await tx.addCellDepsOfKnownScripts(labClient, ccc.KnownScript.XUdt);
  await tx.completeInputsByCapacity(signer);
  await tx.completeFeeBy(signer, 1000);
  const hash = await signer.sendTransaction(tx);
  await waitFor(hash);
  return { hash, change, recipient: recipient.script, tx };
}

export async function waitFor(hash: string): Promise<void> {
  await labClient.waitTransaction(hash, 0, 120_000, 1000);
}

export function jsonSafe(value: unknown): unknown {
  return JSON.parse(JSON.stringify(value, (_, item) => (typeof item === "bigint" ? item.toString() : item)));
}
