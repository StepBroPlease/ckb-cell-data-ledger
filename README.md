# ckb-cell-data-ledger

Local implementations and reviewer-verifiable proof for Build on CKB campaigns.

## Campaign 02 - Store Data on Cell

This repo completes the official [Store Data on Cell](https://docs.nervos.org/docs/dapp/store-data-on-cell) tutorial with a distinct **data ledger** flow.

Proof folder: [campaign-02-proof](campaign-02-proof/README.md)

- Ledger tx: `0x0c5ae1e03f66b8835885ef2ae54f64044b846e25f6c46d6385846293bfb722bd`
- Out point: `0x0c5ae1e03f66b8835885ef2ae54f64044b846e25f6c46d6385846293bfb722bd:0x0`
- Live cell status: `live`
- Decoded memo: `StepBroPlease ledger memo: one CKB cell now records this data line for audit.`

The tutorial runner is in [ledger-cell-runner/campaign-02-data-ledger/post-data-ledger.mjs](ledger-cell-runner/campaign-02-data-ledger/post-data-ledger.mjs).

## Campaign 03 - Build a Simple Lock

The official Build a Simple Lock tutorial is implemented as a domain-separated
hash lock with a per-cell salt. A minimal production frontend derives the lock,
reads its live capacity, and submits rejected or valid witnesses.

- [Campaign package](campaign-03/README.md)
- [Implementation](campaign-03/simple-lock/README.md)

## Campaign 04 - Create a Digital Object (DOB)

The official "Create a DOB" tutorial is implemented using the Spore protocol to
convert an image into an immutable on-chain digital object. The dApp stores
the image fully on-chain and renders it back in the browser.

- [Campaign README](campaign-04/README.md)
- [Proof of completion](campaign-04/proof/README.md)
- [Reflection](campaign-04/reflection.md)

**Testnet Transaction Proof:**
- Tx Hash: `0x25f69df40a688bf3a5d1307a161238c50f975d0f9bb7d22918a586ee65b4c2ec`
- Block: `0x1529f2d` (Committed ✅)
- Spore ID: `0xc1687af8b27a3225dd282baef9f778a71f9ddc3bd89b5e0bfb34129c66105506`
- Network: CKB Testnet
- Content: image/png (fully on-chain)

## Campaign 05 - Create a Fungible Token

[Token Lab](token-lab/README.md) implements the official xUDT tutorial on a local
OffCKB devnet: mint `1337` units, query by issuer Lock Script Hash, and transfer
`317` units to another account while returning `1020` units of token change.

- [App and reproduction instructions](token-lab/README.md)
- [Recorded transactions and fresh browser screenshots](token-lab/evidence/README.md)

These are local devnet transactions, not public Testnet or Mainnet transactions.

## Campaign 06 - Fiber Browser Node and Payment

[Campaign 06](campaign-06/README.md) covers running a Fiber WASM node in the
browser, connecting to a public peer, and sending a payment through a Testnet
channel. Includes tutorial steps and screenshots showing a successful 1 CKB
payment with the local channel balance changing from 400 to 399 CKB.
