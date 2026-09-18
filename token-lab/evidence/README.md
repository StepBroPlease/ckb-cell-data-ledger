# Token Lab evidence

This is the Campaign 05 local proof for `ckb-cell-data-ledger`, recorded on September 17, 2026. The transactions are committed to OffCKB at `http://127.0.0.1:28114`.

| Quest step | Recorded result |
| --- | --- |
| Run the dApp | `http://localhost:1241/page.html`, titled **Token Lab · xUDT on OffCKB** |
| Mint a custom xUDT | `1337` units, tx `0x3a0b21227ee0cfe4a443b9d69b2873697d545ec45e3003f4e05b82018c80ce48` |
| Query by issuer Lock Script Hash | `0xa995334206180c5a79225e5178370e4465af7e88a2ca7a8d07d9253324304871` |
| Transfer to another account | `317` units, tx `0xa9730aceed6199de022789e3809ac87bf6d4966994c68affc7de40771c7f2ddc` |
| Token change | `1020` units returned to the issuer |

The xUDT Type Script args are the query hash followed by `00000000`:

```text
0xa995334206180c5a79225e5178370e4465af7e88a2ca7a8d07d925332430487100000000
```

The transferred cell's Lock Script args are `0x0df9552f53d51a378aba267bc858dada447e8400` (OffCKB account 5). The change cell's Lock Script args remain `0x9665e6bc1966ec2bfcca4f11782d2b906f38438f` (account 4). Both cells preserve the same xUDT Type Script. The original minted cell is consumed by the transfer; its state before spending is saved in the query evidence.

## Screenshots

These are fresh captures of this running Token Lab browser, with its own issuer and token balances:

- [Wallet and running app](shots/lab-ready.png)
- [Live token holders after transfer](shots/lab-holders.png)

The browser check read the issuer's wallet and queried its token hash after the recorded proof run. It displayed the actual live `317` and `1020` unit cells. The issue and transfer were executed through the shared app engine by `mint-check.mjs`; these screenshots are not claimed as clicks on the mint or transfer buttons.

## Inspect the records

- [receipt.json](receipt.json): generated summary, query cells, full committed transaction RPC responses, and live output-cell responses.
- [ledger-run.log](ledger-run.log): mint, query, transfer, and verification transcript.
- [browser-check.json](browser-check.json): browser URL, interactions, expected live balances, and screenshot paths.
- [ideas.md](ideas.md): factual prompts only, not a completed reflection.

Validation passed: `npm run lint`, `npm run build`, committed issue and transfer checks, total token conservation, unchanged xUDT Type Script, recipient Lock Script replacement, and both final output cells read back as live. Public explorers cannot resolve these local hashes, and deleting the devnet would remove the inspectable chain state.

The participant still needs to write their own reflection and handle any campaign submission, membership, or upload requirements. No GitHub push or submission was performed.
