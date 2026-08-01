# Campaign 03 Proof

This directory proves the complete Build a Simple Lock lifecycle on an OffCKB
local devnet.

## Requirement map

| Requirement                  | Evidence                                               |
| ---------------------------- | ------------------------------------------------------ |
| OffCKB running               | CLI version, RPC tip, direct terminal screenshot       |
| Custom lock built            | Source, bytecode checksum, six VM outcomes             |
| Custom lock deployed         | Deployment metadata and committed RPC transaction      |
| Required frontend            | Production build and direct desktop/mobile screenshots |
| Tokens transferred into lock | Committed 420 CKB deposit and funded UI state          |
| Wrong preimage rejected      | Frontend exit code 11 with 420 CKB still live          |
| Correct preimage unlocks     | Committed transaction, spent deposit, live outputs     |
| Portable review              | Raw RPC snapshot, 49 checks, SHA-256 manifest          |

## Transaction ledger

### Deployment

- Transaction: `0x6dcd1496e338795c437764ee03fba142ebb9fbb81bd38e7a71ff23075854b35e`
- Status: `committed`
- Code hash: `0xb635dac53a92d68c2b2dfa32851f2b99674d61f151c04ee5246c462732b141c3`
- Bytecode SHA-256: `b793445aaac30f80e8a9cd85d9fb23f128548e3f12c8d5c27cd67aa0bc7535eb`

### Deposit

- Transaction: `0x521a422e7765c1707fcc91cb5d8e7711d8b4c00d790d54a3fd3a6f31f457ccaa`
- Capacity: `420 CKB`
- Final state: spent

### Frontend attempts

The frontend submitted `cells are balances, not state` first. The node rejected
the transaction with contract exit code `11`; all 420 CKB remained live.

The matching witness `cells are state, not accounts` then committed:

- Transaction: `0xb5aa717049eb8c76ce76c22e199710ac9e65b61539074f288c67b203dfda530b`
- Recipient: `130 CKB`, live
- Salted-lock change: `289.99999 CKB`, live
- Fee: `0.00001 CKB`

## Screenshots

1. `screenshots/01-node-rpc.png` - direct light-terminal OffCKB and RPC query
2. `screenshots/02-bytecode-build-record.png` - plain build and checksum record
3. `screenshots/03-vm-six-cases-record.png` - named six-case VM record
4. `screenshots/04-live-rpc-ledger.png` - live transaction and cell-state JSON
5. `screenshots/05-frontend-funded.png` - production frontend with 420 CKB
6. `screenshots/06-wrong-witness-rejected.png` - visible exit code 11
7. `screenshots/07-correct-unlock.png` - committed frontend transaction
8. `screenshots/08-mobile-final.png` - responsive committed state
9. `screenshots/09-proof-audit-record.png` - offline 49-check audit record

Screenshot `01` is a direct GNOME Terminal capture. Screenshots `02` through
`04` and `09` are browser-native renderings of the exact plain-text command
records listed below. The frontend images are direct browser captures.

## Raw evidence

- `rpc-evidence.json` - complete transaction and live-cell RPC responses
- `campaign-03-result.json` - concise machine-readable result
- `logs/01-node-rpc-direct.log` - direct OffCKB and RPC output
- `logs/02-bytecode-build-direct.log` - actual build, checksum, and byte count
- `logs/03-vm-six-cases.log` - six named CKB VM cases
- `logs/04-live-rpc-ledger.log` - fresh live-node transaction and cell query
- `logs/05-proof-audit.log` - offline 49-check verifier output
- `SHA256SUMS` - integrity manifest

## Reviewer commands

```bash
cd campaign-03/simple-lock
npm run verify:offline
npm run verify:integrity
```

The offline verifier performs 49 checks without contacting the private node.
