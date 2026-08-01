# Screenshot Provenance

The replacement proof uses two deliberately different capture methods.

- `01-node-rpc.png` is a direct X11 capture of a light GNOME Terminal window.
  The visible `offckb`, `curl`, and `jq` commands ran against the active node.
- `02`, `03`, `04`, and `09` are browser-native screenshots of the exact raw
  logs in `../logs/`; no report frame or terminal-window simulation is added.
- `05` through `08` are direct captures of the production frontend.
- `06` records the node rejecting the wrong witness with exit code `11`.
- `07` records the actual committed unlock transaction.

The source commands are reproducible through
`../../simple-lock/scripts/terminal-proof.sh`. Transaction claims are checked
against [`../rpc-evidence.json`](../rpc-evidence.json) by the offline verifier.
