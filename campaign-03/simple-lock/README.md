# Simple Lock

This OffCKB project implements the Build a Simple Lock tutorial with a
per-cell salt and a minimal production frontend.

## Contract

The script arguments contain:

1. The 35-byte CKB JavaScript VM prefix.
2. A 16-byte salt.
3. A 32-byte CKB hash of `CKB_SIMPLE_LOCK_V1 || salt || preimage`.

The witness lock field supplies the preimage. The contract accepts only a
matching commitment and limits the preimage to 64 UTF-8 bytes.

| Exit | Meaning                    |
| ---- | -------------------------- |
| `0`  | Salted commitment accepted |
| `10` | Witness missing or empty   |
| `11` | Salted commitment mismatch |
| `12` | Script arguments malformed |
| `13` | Preimage exceeds 64 bytes  |

## Verified devnet result

| Fact          | Value                                                                |
| ------------- | -------------------------------------------------------------------- |
| Deployment    | `0x6dcd1496e338795c437764ee03fba142ebb9fbb81bd38e7a71ff23075854b35e` |
| Code hash     | `0xb635dac53a92d68c2b2dfa32851f2b99674d61f151c04ee5246c462732b141c3` |
| Deposit       | `0x521a422e7765c1707fcc91cb5d8e7711d8b4c00d790d54a3fd3a6f31f457ccaa` |
| Unlock        | `0xb5aa717049eb8c76ce76c22e199710ac9e65b61539074f288c67b203dfda530b` |
| Wrong witness | Rejected with exit code `11`                                         |
| Transfer      | `130 CKB`                                                            |
| Change        | `289.99999 CKB`                                                      |
| Fee           | `0.00001 CKB`                                                        |

## Reproduce

```bash
npm install
npm run test:mock
npm run deploy -- --yes
npm --prefix frontend install
npm run frontend:typecheck
npm run frontend:build
npm --prefix frontend run start
```

The production frontend listens at `http://127.0.0.1:3000`. Funding uses the
OffCKB CLI command shown in the frontend; unlocking is submitted by the
frontend without a private key in the browser.

## Reviewer verification

Query the running private node for current transaction and cell state:

```bash
npm run proof:live
```

The portable proof check does not contact the private devnet:

```bash
npm run verify:offline
npm run verify:integrity
```

The complete build, VM test, frontend, proof, and integrity gate is:

```bash
npm run verify:submission
```

The evidence is indexed at [../proof/README.md](../proof/README.md).
