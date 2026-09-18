import React, { useState } from "react";
import { createRoot } from "react-dom/client";
import { argsForIssuer, findCoins, makeAccount, mintCoins, moveCoins, readFunds, toCkb } from "./engine.ts";

const page = document.getElementById("app");
if (!page) throw new Error("App mount is missing");

const css = `
  :root { font-family: Inter, ui-sans-serif, system-ui, sans-serif; color: #e8eefc; background: #101827; }
  body { margin: 0; min-width: 320px; }
  main { max-width: 980px; margin: 0 auto; padding: 42px 24px 70px; }
  header { display: flex; justify-content: space-between; gap: 20px; align-items: end; margin-bottom: 28px; }
  h1 { margin: 0; font-size: clamp(2rem, 5vw, 3.3rem); letter-spacing: -0.04em; }
  h2 { margin: 0 0 10px; font-size: 1.15rem; }
  p { color: #a9b8d6; line-height: 1.5; }
  .tag { color: #7be0c4; font-size: .8rem; letter-spacing: .12em; text-transform: uppercase; }
  .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 16px; }
  section { background: #182338; border: 1px solid #2b3b5b; border-radius: 16px; padding: 20px; box-shadow: 0 12px 30px #090e18aa; }
  label { display: block; margin: 12px 0 6px; color: #bfcae0; font-size: .88rem; }
  input { box-sizing: border-box; width: 100%; color: #edf3ff; background: #0e1626; border: 1px solid #40547b; border-radius: 8px; padding: 10px; }
  button { margin-top: 14px; border: 0; border-radius: 8px; padding: 10px 14px; background: #7be0c4; color: #09221e; font-weight: 700; cursor: pointer; }
  button:disabled { opacity: .45; cursor: default; }
  pre { white-space: pre-wrap; overflow-wrap: anywhere; font-size: .76rem; color: #8be9d0; }
  .status { border-left: 3px solid #7be0c4; padding-left: 12px; overflow-wrap: anywhere; }
  .coin { border-top: 1px solid #40547b; margin-top: 16px; padding-top: 12px; }
  .coin strong { font-size: 1.5rem; color: #7be0c4; }
  .coin small { display: block; color: #a9b8d6; margin-top: 10px; }
`;

function TokenLab() {
  const [secret, setSecret] = useState("");
  const [units, setUnits] = useState("1337");
  const [issuerHash, setIssuerHash] = useState("");
  const [tokenArgs, setTokenArgs] = useState("");
  const [destination, setDestination] = useState("");
  const [moveUnits, setMoveUnits] = useState("317");
  const [message, setMessage] = useState("Ready for a local OffCKB run.");
  const [busy, setBusy] = useState(false);
  const [cells, setCells] = useState<Awaited<ReturnType<typeof findCoins>>>([]);

  const mint = async () => {
    setBusy(true);
    setMessage("Minting and waiting for a local block…");
    try {
      const result = await mintCoins(secret, units);
      const hash = result.issuer.script.hash();
      setIssuerHash(hash);
      setTokenArgs(result.issuerArgs);
      setMessage(`Committed mint of ${units} units · ${result.hash}`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : String(error));
    } finally { setBusy(false); }
  };

  const query = async () => {
    setBusy(true);
    try {
      const result = await findCoins(issuerHash);
      setCells(result);
      setMessage(`Found ${result.length} token cell(s) for issuer hash.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : String(error));
    } finally { setBusy(false); }
  };

  const transfer = async () => {
    setBusy(true);
    setMessage("Transferring and waiting for a local block…");
    try {
      const result = await moveCoins(secret, tokenArgs, moveUnits, destination);
      setMessage(`Committed transfer of ${moveUnits} units · ${result.hash} · change ${result.change}`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : String(error));
    } finally { setBusy(false); }
  };

  const inspect = async () => {
    setBusy(true);
    try {
      const wallet = await makeAccount(secret);
      const funds = await readFunds(wallet.address);
      setIssuerHash(wallet.script.hash());
      setTokenArgs(argsForIssuer(wallet.script.hash()));
      setMessage(`Issuer wallet has ${toCkb(funds)} CKB.`);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : String(error));
    } finally { setBusy(false); }
  };

  return (
    <>
      <style>{css}</style>
      <header>
        <div><div className="tag">Build on CKB · Campaign 05</div><h1>Token Lab</h1></div>
        <div className="tag">OffCKB / xUDT</div>
      </header>
      <p className="status">{message}</p>
      <section style={{ marginBottom: 16 }}>
        <h2>Wallet check</h2>
        <p>Use a test-only OffCKB key. The browser talks to the local node at <code>127.0.0.1:28114</code>.</p>
        <label htmlFor="secret">Issuer private key</label>
        <input id="secret" type="password" value={secret} onChange={(event) => setSecret(event.target.value)} placeholder="0x… (64 hex characters)" />
        <button disabled={busy || !secret} onClick={inspect}>Read wallet</button>
      </section>
      <div className="grid">
        <section>
          <h2>01 · Mint a custom xUDT</h2>
          <p>The issuer Lock Script Hash becomes the token identity.</p>
          <label htmlFor="units">Units to mint</label>
          <input id="units" value={units} onChange={(event) => setUnits(event.target.value)} />
          <button disabled={busy || !secret || !units} onClick={mint}>Mint units</button>
        </section>
        <section>
          <h2>02 · Query by issuer hash</h2>
          <p>Find every live cell carrying this xUDT type.</p>
          <label htmlFor="issuer">Issuer Lock Script Hash</label>
          <input id="issuer" value={issuerHash} onChange={(event) => setIssuerHash(event.target.value)} placeholder="0x…" />
          <button disabled={busy || !issuerHash} onClick={query}>Find token cells</button>
          {cells.map((cell) => <div className="coin" key={`${cell.outPoint.txHash}:${cell.outPoint.index}`}>
            <strong>{cell.units} units</strong>
            <small>Holder Lock Script args</small><pre>{cell.lock.args}</pre>
            <small>Live cell outpoint</small><pre>{cell.outPoint.txHash}:{cell.outPoint.index.toString()}</pre>
          </div>)}
        </section>
        <section>
          <h2>03 · Replace the Lock Script</h2>
          <p>Send units to another account while preserving the same xUDT Type Script.</p>
          <label htmlFor="args">xUDT args</label>
          <input id="args" value={tokenArgs} onChange={(event) => setTokenArgs(event.target.value)} placeholder="issuer hash + 00000000" />
          <label htmlFor="move">Units to send</label>
          <input id="move" value={moveUnits} onChange={(event) => setMoveUnits(event.target.value)} />
          <label htmlFor="destination">Recipient address</label>
          <input id="destination" value={destination} onChange={(event) => setDestination(event.target.value)} placeholder="ckt1…" />
          <button disabled={busy || !secret || !tokenArgs || !destination || !moveUnits} onClick={transfer}>Transfer units</button>
        </section>
      </div>
      <p style={{ marginTop: 22, fontSize: ".86rem" }}>This demo is intentionally local. Transaction hashes are valid on the OffCKB chain only.</p>
    </>
  );
}

createRoot(page).render(<TokenLab />);
