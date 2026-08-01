import * as bindings from "@ckb-js-std/bindings";
import { HighLevel, bytesEq, hashCkb, log } from "@ckb-js-std/core";

const ERROR_WITNESS_MISSING = 10;
const ERROR_COMMITMENT_MISMATCH = 11;
const ERROR_ARGS_MALFORMED = 12;
const ERROR_PREIMAGE_TOO_LARGE = 13;

const CKB_JS_VM_PREFIX_BYTES = 35;
const SALT_BYTES = 16;
const HASH_BYTES = 32;
const MAX_PREIMAGE_BYTES = 64;
const DOMAIN = new Uint8Array([
  67, 75, 66, 95, 83, 73, 77, 80, 76, 69, 95, 76, 79, 67, 75, 95, 86, 49,
]);

function main(): number {
  log.setLevel(log.LogLevel.Debug);

  const args = new Uint8Array(HighLevel.loadScript().args);
  const expectedLength = CKB_JS_VM_PREFIX_BYTES + SALT_BYTES + HASH_BYTES;
  if (args.length !== expectedLength) {
    log.error(
      `Expected ${expectedLength} argument bytes, received ${args.length}`,
    );
    return ERROR_ARGS_MALFORMED;
  }

  const salt = args.slice(
    CKB_JS_VM_PREFIX_BYTES,
    CKB_JS_VM_PREFIX_BYTES + SALT_BYTES,
  );
  const expectedCommitment = args.slice(CKB_JS_VM_PREFIX_BYTES + SALT_BYTES);

  let preimage: ArrayBuffer | undefined;
  try {
    preimage = HighLevel.loadWitnessArgs(0, bindings.SOURCE_GROUP_INPUT).lock;
  } catch (_error) {
    log.error("The first group-input witness is missing");
    return ERROR_WITNESS_MISSING;
  }

  if (!preimage || preimage.byteLength === 0) {
    log.error("The witness lock field must contain a preimage");
    return ERROR_WITNESS_MISSING;
  }
  if (preimage.byteLength > MAX_PREIMAGE_BYTES) {
    log.error(`Preimage exceeds ${MAX_PREIMAGE_BYTES} bytes`);
    return ERROR_PREIMAGE_TOO_LARGE;
  }

  const payload = new Uint8Array(
    DOMAIN.byteLength + salt.byteLength + preimage.byteLength,
  );
  payload.set(DOMAIN, 0);
  payload.set(salt, DOMAIN.byteLength);
  payload.set(new Uint8Array(preimage), DOMAIN.byteLength + salt.byteLength);

  if (!bytesEq(hashCkb(payload.buffer), expectedCommitment.buffer)) {
    log.error("The salted witness commitment does not match");
    return ERROR_COMMITMENT_MISMATCH;
  }

  log.debug("Salted witness accepted");
  return 0;
}

bindings.exit(main());
