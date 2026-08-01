# Reflection Notes

These are factual prompts from the implementation, not a finished campaign
reflection. The participant should write the final response from their own
experience.

- A rejected transaction did not partly update the cell. The original 420 CKB
  input remained live after the wrong witness failed.
- In the tutorial's basic hash lock, the preimage is a bearer proof. Revealing
  it on-chain makes it public.
- Reusing one unsalted commitment across cells means one revealed preimage can
  unlock every cell with that commitment.
- This version commits to a fixed domain, a 16-byte per-cell salt, and the
  preimage. Reusing the same text with a different salt produces a different
  lock commitment.
- A public salt does not prevent front-running and does not bind the unlock to
  a recipient. A stronger design can include the intended output or combine
  the hash condition with a signature or timeout path.
- The most useful debugging distinction was between VM tests, which isolate
  exit-code behavior, and devnet execution, which proves the full cell
  lifecycle and transaction construction.
