# Simple Lock Frontend

This production frontend is the Campaign 03 interface for the salted
`simple-lock` contract.

It derives the lock from a secret and 16-byte salt, reads live capacity from
the OffCKB RPC, and submits the witness transaction. No private key is stored
or used in the browser.

```bash
npm install
npm run typecheck
npm run build
npm run start
```

The frontend listens at `http://127.0.0.1:3000` and expects the OffCKB proxy at
`http://127.0.0.1:28114`.

The interface intentionally contains only the lock inputs, live balance,
funding command, recipient, transfer amount, witness selector, and result.
