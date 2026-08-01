import {
  Transaction,
  WitnessArgs,
  bytesFrom,
  hashCkb,
  hashTypeToBytes,
  hexFrom,
} from "@ckb-ccc/core";
import { readFileSync } from "fs";
import {
  DEFAULT_SCRIPT_ALWAYS_SUCCESS,
  DEFAULT_SCRIPT_CKB_JS_VM,
  Resource,
  Verifier,
} from "ckb-testtool";

const DOMAIN = new TextEncoder().encode("CKB_SIMPLE_LOCK_V1");
const VALID_SALT = "0x7374657062726f2d6c6f636b2d303031";
const OTHER_SALT = "0x7374657062726f2d6c6f636b2d303032";
const VALID_PREIMAGE = "cells are state, not accounts";
const WRONG_PREIMAGE = "cells are balances, not state";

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

function commitment(salt: string, preimage: string) {
  return hashCkb(hexFrom(concat(DOMAIN, bytesFrom(salt), textBytes(preimage))));
}

function buildTransaction(options?: {
  witness?: string;
  argsSalt?: string;
  commitmentSalt?: string;
  malformedArgs?: boolean;
}) {
  const resource = Resource.default();
  const tx = Transaction.default();

  const ckbJsVm = resource.deployCell(
    hexFrom(readFileSync(DEFAULT_SCRIPT_CKB_JS_VM)),
    tx,
    false,
  );
  const alwaysSuccess = resource.deployCell(
    hexFrom(readFileSync(DEFAULT_SCRIPT_ALWAYS_SUCCESS)),
    tx,
    false,
  );
  const contract = resource.deployCell(
    hexFrom(readFileSync("dist/simple-lock.bc")),
    tx,
    false,
  );

  const argsSalt = options?.argsSalt ?? VALID_SALT;
  const hashSalt = options?.commitmentSalt ?? argsSalt;
  const customArgs = options?.malformedArgs
    ? argsSalt.slice(2)
    : argsSalt.slice(2) + commitment(hashSalt, VALID_PREIMAGE).slice(2);

  ckbJsVm.args = hexFrom(
    "0x0000" +
      contract.codeHash.slice(2) +
      hexFrom(hashTypeToBytes(contract.hashType)).slice(2) +
      customArgs,
  );

  const input = resource.mockCell(ckbJsVm, undefined, "0x");
  tx.inputs.push(Resource.createCellInput(input));
  tx.outputs.push(Resource.createCellOutput(alwaysSuccess));
  tx.outputsData.push(hexFrom("0x"));

  if (options?.witness !== undefined) {
    tx.witnesses.push(
      hexFrom(new WitnessArgs(hexFrom(textBytes(options.witness))).toBytes()),
    );
  }

  return { resource, tx };
}

async function expectExitCode(verifier: Verifier, expectedCode: number) {
  const results = await verifier.verify();
  for (const result of results) result.reportSummary();
  expect(
    results.some((result) => result.scriptErrorCode === expectedCode),
  ).toBe(true);
}

describe("simple-lock contract", () => {
  test("accepts the matching preimage and salt", async () => {
    const { resource, tx } = buildTransaction({ witness: VALID_PREIMAGE });
    await expectExitCode(Verifier.from(resource, tx), 0);
  });

  test("rejects a different preimage with exit code 11", async () => {
    const { resource, tx } = buildTransaction({ witness: WRONG_PREIMAGE });
    await expectExitCode(Verifier.from(resource, tx), 11);
  });

  test("rejects the same preimage under another salt", async () => {
    const { resource, tx } = buildTransaction({
      witness: VALID_PREIMAGE,
      argsSalt: OTHER_SALT,
      commitmentSalt: VALID_SALT,
    });
    await expectExitCode(Verifier.from(resource, tx), 11);
  });

  test("rejects an empty witness with exit code 10", async () => {
    const { resource, tx } = buildTransaction({ witness: "" });
    await expectExitCode(Verifier.from(resource, tx), 10);
  });

  test("rejects malformed arguments with exit code 12", async () => {
    const { resource, tx } = buildTransaction({
      witness: VALID_PREIMAGE,
      malformedArgs: true,
    });
    await expectExitCode(Verifier.from(resource, tx), 12);
  });

  test("rejects oversized preimages with exit code 13", async () => {
    const { resource, tx } = buildTransaction({ witness: "x".repeat(65) });
    await expectExitCode(Verifier.from(resource, tx), 13);
  });
});
