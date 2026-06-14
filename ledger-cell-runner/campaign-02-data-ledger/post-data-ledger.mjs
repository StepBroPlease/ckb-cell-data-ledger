import { ccc, KnownScript } from "@ckb-ccc/core";
import dotenv from "dotenv";
import { mkdirSync, readFileSync, writeFileSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";

dotenv.config({ quiet: true });

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const packageRoot = join(__dirname, "..");
const proofDir = process.env.PROOF_DIR || join(packageRoot, "..", "campaign-02-proof");
mkdirSync(proofDir, { recursive: true });

const config = JSON.parse(readFileSync(join(__dirname, "config.json"), "utf8"));
const systemScripts = JSON.parse(readFileSync(join(packageRoot, "deployment", "system-scripts.json"), "utf8"));
const RPC_URL = process.env.CKB_RPC_URL || "http://127.0.0.1:28114";
const LEDGER_MEMO = process.env.LEDGER_MEMO || config.message;

function encodeLedgerMemo(memo) {
  return `0x${Array.from(new TextEncoder().encode(memo), (byte) => byte.toString(16).padStart(2, "0")).join("")}`;
}

function decodeLedgerMemo(hex) {
  const clean = hex.startsWith("0x") ? hex.slice(2) : hex;
  const bytes = clean.match(/[0-9a-fA-F]{2}/g)?.map((byte) => Number.parseInt(byte, 16)) || [];
  return new TextDecoder().decode(new Uint8Array(bytes));
}

async function rpc(method, params = []) {
  const response = await fetch(RPC_URL, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
  const payload = await response.json();
  if (payload.error) {
    throw new Error(`${method} failed: ${JSON.stringify(payload.error)}`);
  }
  return payload.result;
}

function cccDevnetScripts() {
  return {
    [KnownScript.Secp256k1Blake160]: systemScripts.devnet.secp256k1_blake160_sighash_all.script,
    [KnownScript.Secp256k1Multisig]: systemScripts.devnet.secp256k1_blake160_multisig_all.script,
    [KnownScript.NervosDao]: systemScripts.devnet.dao.script,
    [KnownScript.AnyoneCanPay]: systemScripts.devnet.anyone_can_pay.script,
    [KnownScript.OmniLock]: systemScripts.devnet.omnilock.script,
    [KnownScript.XUdt]: systemScripts.devnet.xudt.script,
  };
}

async function waitUntilCommitted(txHash) {
  for (let check = 1; check <= 40; check++) {
    const tx = await rpc("get_transaction", [txHash]);
    const status = tx?.tx_status?.status || "unknown";
    console.log(`  audit check ${check}: ${status}`);
    if (status === "committed") {
      return tx;
    }
    await new Promise((resolve) => setTimeout(resolve, 1500));
  }
  throw new Error(`Ledger tx ${txHash} did not commit before timeout`);
}

async function main() {
  if (!process.env.PRIVATE_KEY) {
    throw new Error("Missing PRIVATE_KEY in ignored .env file");
  }

  console.log("CKB Campaign 2 Data Ledger Run");
  console.log(`Repo label: ${config.repo}`);
  console.log(`Account label: ${config.account}`);
  console.log(`Tutorial: ${config.tutorialUrl}`);
  console.log(`RPC: ${RPC_URL}`);
  console.log(`Opening devnet block tip: ${await rpc("get_tip_block_number")}`);

  console.log("\nLedger phase 1 - Encode the memo line");
  console.log(`Ledger memo: ${LEDGER_MEMO}`);
  const memoHex = encodeLedgerMemo(LEDGER_MEMO);
  console.log(`Memo hex: ${memoHex}`);
  console.log(`Local decode audit: ${decodeLedgerMemo(memoHex)}`);

  console.log("\nLedger phase 2 - Post a data cell transaction");
  const client = new ccc.ClientPublicTestnet({
    url: RPC_URL,
    scripts: cccDevnetScripts(),
    fallbacks: ["http://127.0.0.1:8114"],
  });
  const signer = new ccc.SignerCkbPrivateKey(client, process.env.PRIVATE_KEY);
  const ownerLock = (await signer.getRecommendedAddressObj()).script;
  const tx = ccc.Transaction.from({
    outputs: [{ lock: ownerLock }],
    outputsData: [memoHex],
  });

  console.log(`Owner lock args: ${ownerLock.args}`);
  console.log(`Draft cell count: ${tx.outputs.length}`);
  console.log(`Draft ledger payload: ${tx.outputsData[0]}`);

  await tx.completeInputsByCapacity(signer);
  await tx.completeFeeBy(signer, 1000);

  console.log(`Funded inputs: ${tx.inputs.length}`);
  console.log(`Final outputs: ${tx.outputs.length}`);
  console.log(`Ledger cell capacity: ${tx.outputs[0].capacity?.toString()}`);

  const txHash = await signer.sendTransaction(tx);
  console.log(`Ledger tx posted: ${txHash}`);

  console.log("\nLedger phase 3 - Audit the live cell record");
  const committed = await waitUntilCommitted(txHash);
  const outPoint = { tx_hash: txHash, index: "0x0" };
  const liveCell = await rpc("get_live_cell", [outPoint, true]);
  const onChainHex = liveCell.cell.data.content;
  const decodedMemo = decodeLedgerMemo(onChainHex);

  console.log(`Committed block: ${committed.tx_status.block_number}`);
  console.log(`Ledger out point: ${txHash}:0x0`);
  console.log(`Live cell status: ${liveCell.status}`);
  console.log(`Live cell capacity: ${liveCell.cell.output.capacity}`);
  console.log(`On-chain memo hex: ${onChainHex}`);
  console.log(`Decoded ledger memo: ${decodedMemo}`);

  if (liveCell.status !== "live" || decodedMemo !== LEDGER_MEMO) {
    throw new Error("Live cell audit failed: decoded memo mismatch");
  }

  const result = {
    repo: config.repo,
    account: config.account,
    tutorial: "Store Data on Cell",
    tutorialUrl: config.tutorialUrl,
    network: "OffCKB local devnet",
    rpcUrl: RPC_URL,
    memo: LEDGER_MEMO,
    encodedHex: memoHex,
    txHash,
    outPoint: { txHash, index: "0x0" },
    txStatus: committed.tx_status.status,
    blockNumber: committed.tx_status.block_number,
    liveCellStatus: liveCell.status,
    liveCellCapacity: liveCell.cell.output.capacity,
    liveCellDataHex: onChainHex,
    liveCellDecoded: decodedMemo,
  };

  const proofPath = join(proofDir, "data-ledger-result.json");
  writeFileSync(proofPath, JSON.stringify(result, null, 2) + "\n");
  console.log(`\nSaved data ledger proof: ${proofPath}`);
  console.log("Data ledger proof complete: encoded, posted, committed, audited, decoded.");
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
