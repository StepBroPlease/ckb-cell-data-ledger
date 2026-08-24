# Campaign 04 - Create a DOB (Digital Object)

## Proof of Completion

### 1. On-Chain Digital Object Deployed via Spore-SDK (Testnet)

**Transaction Hash:** `0x25f69df40a688bf3a5d1307a161238c50f975d0f9bb7d22918a586ee65b4c2ec`
**Block Number:** `0x1529f2d`
**Status:** Committed ✅

**Spore ID:** `0xc1687af8b27a3225dd282baef9f778a71f9ddc3bd89b5e0bfb34129c66105506`
**Network:** CKB Testnet (Aggron)
**Content Type:** image/png (fully on-chain)

The DOB was created using the `@spore-sdk/core` library with the `createSpore` function, encoding an image file directly into a CKB cell on the testnet blockchain.

### 2. Image Rendered in Browser from On-Chain Data

The dApp (`../create-dob/index.tsx`) reads an image from the user's computer, creates a Spore Cell with the image data encoded on-chain, and renders the decoded image in the browser after retrieving it from the blockchain using `unpackToRawSporeData()`.

### 3. Faucet Claim (Testnet Funding)

**Faucet Claim TX:** `0xa63aef58548d3983dab8f3c1e22cad2ce99e07df282a05b4dd18c499a2c83e95`
**Amount:** 100,000 CKB
**Status:** Committed ✅

### 4. Technical Implementation

**Stack Used:**
- `@spore-sdk/core` v0.2.0-beta.3 - Spore protocol SDK
- `@ckb-ccc/core` v1.5.3 - CCC client library
- `@ckb-lumos/lumos` - CKB JavaScript SDK
- OffCKB v0.4.6 - Development environment
- React 18 + Parcel bundler - Frontend

**How it Works:**
1. The dApp reads an image file from the user's computer
2. Creates a Spore Cell with the image data encoded on-chain
3. Signs and sends the transaction using Secp256k1-Blake160 default lock
4. Retrieves the cell data and decodes the image for browser rendering

### 5. dApp Source Code

| File | Description |
|------|-------------|
| `../create-dob/index.html` | Main HTML entry point |
| `../create-dob/index.tsx` | React frontend with DOB creation and rendering |
| `../create-dob/lib.ts` | Core DOB creation logic using Spore SDK |
| `../create-dob/helper.ts` | Wallet and signing utilities |
| `../create-dob/spore-config.ts` | Network configuration |
| `../create-dob/ccc-client.ts` | CKB client setup |
