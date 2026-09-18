# Token Lab — Campaign 05

This package implements [Create a Fungible Token](https://docs.nervos.org/docs/dapp/create-token) for `ckb-cell-data-ledger`. It uses the tutorial's xUDT rules with a compact token dashboard and a shared transaction engine for the browser and the proof runner.

The recorded OffCKB run minted **1337** token units, queried them by issuer Lock Script Hash, then transferred **317** units to another account. The issuer received **1020** units of token change. The units are integers; no display decimals, name, or symbol metadata are stored in this basic xUDT.

All transactions are on the local OffCKB devnet. They do not appear in public Testnet or Mainnet explorers. No public-network endpoint is configured.

## Run the app

Use Node.js 22.18 or newer for the proof runner's native TypeScript support and OffCKB 0.4.6. In one terminal:

```bash
offckb node
```

From this folder in another terminal:

```bash
npm ci
npm run lint
npm run build
npm run serve
```

Open <http://localhost:1241/page.html>. Run `offckb accounts` for local test accounts. The recorded run used account **4** as issuer and account **5** as recipient.

1. Enter the issuer's test key and choose **Read wallet**.
2. Leave the mint amount at `1337` and choose **Mint units**. The app waits for commitment.
3. Choose **Find token cells**. The input is the issuer's 32-byte Lock Script Hash; the engine appends the zero extension flags.
4. Enter the other account's address and choose **Transfer units** with `317` units.
5. Query again to inspect the recipient and change cells.

The issuer key stays in the page's memory and is not stored by the app. Use only OffCKB's publicly known development accounts here.

## Reproduce the proof

Set `LAB_KEY` to a local issuer private key and `LAB_TO` to another local account's address:

```bash
LAB_KEY=0x... LAB_TO=ckt1... npm run prove
```

Optional `LAB_MINT` and `LAB_SEND` values override the default `1337` and `317` units. A rerun mints more of the same token if the issuer already has a balance; the checks account for that starting balance. Running the proof updates its generated receipt and log. Do not reset a devnet whose saved transactions you still need to inspect.

The runner executes the same `mintCoins`, `findCoins`, and `moveCoins` functions as the browser. It waits for committed transactions, checks token conservation and recipient ownership, then uses raw `get_transaction` and `get_live_cell` RPC calls to save the resulting chain state.

## Files

| File | Purpose |
| --- | --- |
| `page.html` / `board.tsx` | Browser entry and Token Lab interface |
| `engine.ts` | Amount validation, minting, issuer-hash lookup, and transfer |
| `net.ts` | Explicit local RPC endpoint and OffCKB system-script references |
| `mint-check.mjs` | Executable proof using the app's transaction engine |
| [evidence/README.md](evidence/README.md) | Proof index, exact hashes, and screenshots |
| [evidence/ideas.md](evidence/ideas.md) | Notes for the participant to write their own reflection |

The CCC signer checks AnyoneCanPay addresses when selecting inputs and checks DAO capacity during fee completion. `net.ts` therefore includes those system-script references alongside secp256k1 and xUDT, even though this run spends ordinary secp256k1 funding cells.

Sources: [official token tutorial](https://docs.nervos.org/docs/dapp/create-token), [official OffCKB quick start](https://docs.nervos.org/docs/getting-started/quick-start), and [upstream example](https://github.com/nervosnetwork/docs.nervos.org/tree/develop/examples/dApp/xudt). This is an adapted implementation; the standard CKB/CCC API names and script fields retain their required names.
