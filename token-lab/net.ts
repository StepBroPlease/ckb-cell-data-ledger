import { ccc, KnownScript } from "@ckb-ccc/core";
import type { CellDepInfoLike, Script } from "@ckb-ccc/core";

type ScriptInfo = Pick<Script, "codeHash" | "hashType"> & {
  cellDeps: CellDepInfoLike[];
};

const scriptBook: Record<string, ScriptInfo> = {
  [KnownScript.Secp256k1Blake160]: {
    codeHash: "0x9bd7e06f3ecf4be0f2fcd2188b23f1b9fcc88e5d4b65a8637b17723bbda3cce8",
    hashType: "type",
    cellDeps: [{ cellDep: { outPoint: {
      txHash: "0x4d804f1495612631da202fe9902fa9899118554b08138cfe5dfb50e1ede76293", index: 0,
    }, depType: "depGroup" } }],
  },
  [KnownScript.XUdt]: {
    codeHash: "0x1a1e4fef34f5982906f745b048fe7b1089647e82346074e0f32c2ece26cf6b1e",
    hashType: "type",
    cellDeps: [{ cellDep: { outPoint: {
      txHash: "0x1bb87da347a776a927ab6593e1e10304ca195f8e24279f039008d5e3115b1bf7", index: 6,
    }, depType: "code" } }],
  },
  // The CCC signer also searches for its AnyoneCanPay address when selecting inputs.
  [KnownScript.AnyoneCanPay]: {
    codeHash: "0xe09352af0066f3162287763ce4ddba9af6bfaeab198dc7ab37f8c71c9e68bb5b",
    hashType: "type",
    cellDeps: [{ cellDep: { outPoint: {
      txHash: "0x1bb87da347a776a927ab6593e1e10304ca195f8e24279f039008d5e3115b1bf7", index: 8,
    }, depType: "code" } }],
  },
  // Fee completion checks every input for DAO capacity, even ordinary funding cells.
  [KnownScript.NervosDao]: {
    codeHash: "0x82d76d1b75fe2fd9a27dfbaa65a039221a380d76c926f378d3f81cf3e7e13f2e",
    hashType: "type",
    cellDeps: [{ cellDep: { outPoint: {
      txHash: "0x1bb87da347a776a927ab6593e1e10304ca195f8e24279f039008d5e3115b1bf7", index: 2,
    }, depType: "code" } }],
  },
};

/** CCC client pointed at the local OffCKB proxy used by this campaign. */
export const labClient = new ccc.ClientPublicTestnet({
  url: "http://127.0.0.1:28114",
  scripts: scriptBook,
  fallbacks: [],
});
