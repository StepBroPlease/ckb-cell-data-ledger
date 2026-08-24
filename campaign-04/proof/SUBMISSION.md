# Campaign 04 — Create a DOB: Submission Proof

## GitHub Repo

All source code, proof, and reflection: https://github.com/StepBroPlease/ckb-cell-data-ledger/tree/main/campaign-04

## Step 1: OffCKB Setup

Installed OffCKB v0.4.6 globally and started the local devnet node with `offckb node`. This spins up a local CKB node with pre-funded accounts for development.

## Step 2: DOB Creation on Devnet

Ran the Create a DOB dApp on devnet. Used `createSpore()` from `@spore-sdk/core` to encode an image (PNG) directly into a CKB cell as a Spore.

- Devnet Tx Hash: `0x517593814954a39defe0576145e3796c310e993e6b8f568fe2089c22e669ed54`
- Spore ID: `0x62fcdf4ffed21046714cc564dfb04154ca6871f2d946f48b85a81ff28bcb1b66`

## Step 3: Image Rendered from On-Chain Data

After the DOB was mined on-chain, fetched the cell data and decoded it back into the original image using `unpackToRawSporeData()`. The rendered image matches the original upload byte-for-byte.

## Step 4: Testnet Deployment

Claimed 100,000 CKB from the Nervos faucet and deployed the DOB on CKB Testnet (Aggron).

- Testnet Tx Hash: `0x25f69df40a688bf3a5d1307a161238c50f975d0f9bb7d22918a586ee65b4c2ec`
- Block: `0x1529f2d` (Committed)
- Spore ID: `0xc1687af8b27a3225dd282baef9f778a71f9ddc3bd89b5e0bfb34129c66105506`
- Network: CKB Testnet
- Content: image/png (fully on-chain)

## Step 5: dApp Source Code

The full dApp is at `campaign-04/create-dob/` in the repo. Key files: `index.tsx` (React frontend), `lib.ts` (Spore SDK creation logic), `helper.ts` (wallet/signing), `spore-config.ts` (network config).

## Step 6: Reflection

Full reflection at https://github.com/StepBroPlease/ckb-cell-data-ledger/blob/main/campaign-04/reflection.md

Key takeaways: DOBs store the entire image on-chain (not just a token ID like ERC-721), CKB's cell model pays for storage capacity rather than gas, and the Spore protocol makes it easy to create immutable digital objects without custom smart contracts. Use cases include digital certificates, cultural preservation, and decentralized identity.
