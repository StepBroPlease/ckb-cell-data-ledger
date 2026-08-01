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
