# Build on CKB Campaign 03

This package completes the official
[Build a Simple Lock](https://docs.nervos.org/docs/dapp/simple-lock) tutorial on
an OffCKB private devnet.

The custom `simple-lock` hashes a fixed domain, a 16-byte salt, and the witness
preimage. The salt prevents one revealed secret from automatically opening
other cells that were created with the same text but a different salt.

## Verified result

- OffCKB CLI: `0.4.6`
- RPC: `http://127.0.0.1:28114`
- Code hash: `0xb635dac53a92d68c2b2dfa32851f2b99674d61f151c04ee5246c462732b141c3`
- Deployment: `0x6dcd1496e338795c437764ee03fba142ebb9fbb81bd38e7a71ff23075854b35e`
- 420 CKB deposit: `0x521a422e7765c1707fcc91cb5d8e7711d8b4c00d790d54a3fd3a6f31f457ccaa`
- Frontend unlock: `0xb5aa717049eb8c76ce76c22e199710ac9e65b61539074f288c67b203dfda530b`
- Wrong witness: rejected with exit code `11`
- Unlock: `130 CKB` recipient, `289.99999 CKB` change, `0.00001 CKB` fee
- Portable verification: `49` checks

## Package

- [Implementation and reviewer commands](simple-lock/README.md)
- [Proof index](proof/README.md)
- [Machine-readable result](proof/campaign-03-result.json)

These hashes belong to a private local chain and will not appear on public CKB
explorers. The raw RPC responses and verifier are included for portable review.
