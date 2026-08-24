# Campaign 04 - Create a Digital Object (DOB)

## Overview

This campaign implements the official "Create a DOB" tutorial, building a dApp that uses the Spore protocol to convert user-provided content into an immutable on-chain digital object on CKB.

## Implementation

The project follows the Nervos CKB "Create a DOB" tutorial:

1. **On-chain Image Storage**: Images are fully encoded in CKB cells using the Spore protocol
2. **Browser Rendering**: DOB content is decoded directly from blockchain cell data
3. **Testnet Deployment**: Successfully deployed on CKB Testnet (Aggron)

## Transaction Proof (Testnet)

- **Tx Hash:** `0x25f69df40a688bf3a5d1307a161238c50f975d0f9bb7d22918a586ee65b4c2ec`
- **Block:** `0x1529f2d`
- **Status:** Committed ✅
- **Spore ID:** `0xc1687af8b27a3225dd282baef9f778a71f9ddc3bd89b5e0bfb34129c66105506`
- **Network:** CKB Testnet
- **Content:** image/png (fully on-chain)

## Transaction Proof (Devnet)

- **Tx Hash:** `0x517593814954a39defe0576145e3796c310e993e6b8f568fe2089c22e669ed54`
- **Spore ID:** `0x62fcdf4ffed21046714cc564dfb04154ca6871f2d946f48b85a81ff28bcb1b66`
- **Network:** CKB Devnet

## Project Structure

```
campaign-04/
├── create-dob/           # Full dApp implementation
│   ├── index.html        # Main HTML entry point
│   ├── index.tsx         # React frontend
│   ├── lib.ts            # Core DOB creation logic
│   ├── helper.ts         # Wallet and signing utilities
│   ├── spore-config.ts   # Network configuration
│   ├── ccc-client.ts     # CKB client setup
│   └── package.json      # Dependencies
├── proof/                # Proof of completion
│   └── README.md         # Proof documentation
└── README.md             # This file
```

## Quick Start

### Prerequisites
- Node.js 18+
- OffCKB CLI (`npm install -g offckb`)

### Run Locally
```bash
cd create-dob
npm install
offckb node          # Start local devnet
npm run dev          # Start the dApp
```

## How It Works

1. **Create DOB**: Uses `createSpore()` from `@spore-sdk/core` to build a transaction that outputs a Spore Cell containing the image data
2. **Sign & Send**: The transaction is signed with Secp256k1-Blake160 default lock and sent to the network
3. **Render**: The DOB data is fetched from the blockchain, unpacked using `unpackToRawSporeData()`, and rendered as an image in the browser
