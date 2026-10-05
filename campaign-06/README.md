# Campaign 06 — Fiber Browser Node and Payment

Run a Fiber WASM node in the browser, connect to a public peer, and send an
off-chain CKB payment through a Testnet channel. Both tutorials use the same
browser profile to preserve the node identity.

## Connect a browser node

1. Open [Connect to Fiber with a WASM Node](https://www.fiber.world/docs/build/connect-wasm-node).
2. Select **Start WASM node** and wait for the node to start.
3. Select **Connect public peer** and wait for one connected peer.

The screenshot shows the running node, public key, connected peer, and
`node_started` and `peer_connected` events.

![Connected Fiber browser node](proof/screenshots/quest-1-connected.png)

## Open a channel and send a payment

1. Open [Open a Fiber Channel and Send a Payment](https://www.fiber.world/docs/build/open-channel-payment)
   in the same browser profile.
2. Select **Prepare browser node** to restore the identity and connect.
3. Fund the displayed `ckt1` address using the [CKB Testnet Faucet](https://faucet.nervos.org/).
4. Wait for the balance to appear, then open a **499 CKB** channel.
5. Wait for **Channel ready**, then send **1 CKB**.

Use Testnet CKB only. No local installation is required for the hosted demos.

| Result | Value |
| --- | --- |
| Channel state | `CHANNEL_READY` |
| Payment status | `Success` |
| Amount sent | 1 CKB |
| Local channel balance | 400 CKB → 399 CKB |

The 499 CKB contribution includes a 99 CKB reserve, leaving 400 CKB available
in the channel. Opening the channel requires an on-chain transaction; the
subsequent payment updates the channel balances off-chain.

![Successful Fiber payment and receipt](proof/screenshots/quest-2-payment-success.png)

[View the channel-funding transaction on CKB Testnet Explorer](https://pudge.explorer.nervos.org/transaction/0xa0ff7ff816d276ee636d2565d42195daa8ac650d9da6c88d286e54a330cd973a)
