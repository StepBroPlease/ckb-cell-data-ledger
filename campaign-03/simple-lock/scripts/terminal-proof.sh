#!/usr/bin/env bash

set -euo pipefail

project_dir="$(cd "$(dirname "$0")/.." && pwd)"
cd "$project_dir"
mode="${1:-}"

if [[ -t 1 ]]; then
  clear
fi
case "$mode" in
  environment)
    set -x
    offckb --version
    curl --silent --show-error \
      --header "content-type: application/json" \
      --data '{"id":1,"jsonrpc":"2.0","method":"get_tip_header","params":[]}' \
      http://127.0.0.1:28114 |
      jq '.result | {number, hash, epoch, timestamp}'
    curl --silent --show-error \
      --header "content-type: application/json" \
      --data '{"id":1,"jsonrpc":"2.0","method":"get_blockchain_info","params":[]}' \
      http://127.0.0.1:28114 |
      jq '.result | {chain, median_time, is_initial_block_download}'
    ;;
  build)
    set -x
    npm run build
    sha256sum dist/simple-lock.bc
    stat --printf='bytecode_bytes=%s\n' dist/simple-lock.bc
    ;;
  tests)
    set -x
    npm run test:only -- --silent --verbose
    ;;
  ledger)
    set -x
    node scripts/live-proof.mjs
    ;;
  audit)
    set -x
    node scripts/verify-proof.mjs | tail -15
    ;;
  *)
    printf 'usage: %s environment|build|tests|ledger|audit\n' "$0" >&2
    exit 2
    ;;
esac
set +x
if [[ -t 0 ]]; then
  read -r
fi
