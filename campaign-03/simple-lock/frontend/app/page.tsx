"use client";

import { Check, Copy, RefreshCw, Unlock } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  LockState,
  SpendResult,
  deriveLock,
  formatCkb,
  getDeployment,
  readCapacity,
  readTip,
  spend,
  waitForCommit,
} from "./simple-lock";

const LOCK_SECRET = "cells are state, not accounts";
const WRONG_SECRET = "cells are balances, not state";
const SALT = "0x7374657062726f2d6c6f636b2d303031";
const RECIPIENT =
  "ckt1qzda0cr08m85hc8jlnfp3zer7xulejywt49kt2rr0vthywaa50xwsqvwg2cen8extgq8s5puft8vf40px3f599cytcyd8";

type Attempt = "idle" | "submitting" | "rejected" | "committed";
type WitnessChoice = "incorrect" | "matching";

function compact(value: string, head = 16, tail = 12) {
  if (value.length <= head + tail + 3) return value;
  return `${value.slice(0, head)}...${value.slice(-tail)}`;
}

function messageFrom(error: unknown) {
  const value = error instanceof Error ? error.message : String(error);
  if (value.includes("error code 11") || value.includes("ValidationFailure")) {
    return "Rejected: commitment mismatch (exit code 11)";
  }
  return value.replace(/^Error:\s*/, "").split("\n")[0];
}

export default function Home() {
  const [secret, setSecret] = useState(LOCK_SECRET);
  const [salt, setSalt] = useState(SALT);
  const [recipient, setRecipient] = useState(RECIPIENT);
  const [amount, setAmount] = useState("130");
  const [witness, setWitness] = useState(WRONG_SECRET);
  const [choice, setChoice] = useState<WitnessChoice>("incorrect");
  const [lockState, setLockState] = useState<LockState>();
  const [capacity, setCapacity] = useState(0n);
  const [tip, setTip] = useState("-");
  const [online, setOnline] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [attempt, setAttempt] = useState<Attempt>("idle");
  const [status, setStatus] = useState("Ready");
  const [copied, setCopied] = useState(false);
  const [result, setResult] = useState<SpendResult>();

  useEffect(() => {
    try {
      setLockState(deriveLock(secret, salt));
      if (choice === "matching") setWitness(secret);
    } catch (error) {
      setLockState(undefined);
      setStatus(messageFrom(error));
    }
  }, [choice, salt, secret]);

  const refresh = useCallback(async () => {
    if (!lockState) return;
    setRefreshing(true);
    try {
      const [nextCapacity, nextTip] = await Promise.all([
        readCapacity(lockState),
        readTip(),
      ]);
      setCapacity(nextCapacity);
      setTip(nextTip.toString());
      setOnline(true);
    } catch (error) {
      setOnline(false);
      setStatus(messageFrom(error));
    } finally {
      setRefreshing(false);
    }
  }, [lockState]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const command = lockState
    ? `offckb deposit --network devnet ${lockState.address} 420`
    : "Lock address unavailable";

  const canSubmit = useMemo(
    () =>
      Boolean(lockState) &&
      capacity > 0n &&
      witness.length > 0 &&
      recipient.length > 0 &&
      amount.length > 0 &&
      attempt !== "submitting",
    [amount, attempt, capacity, lockState, recipient, witness],
  );

  function chooseWitness(nextChoice: WitnessChoice) {
    setChoice(nextChoice);
    setWitness(nextChoice === "matching" ? secret : WRONG_SECRET);
    setAttempt("idle");
    setStatus("Ready");
  }

  async function copyCommand() {
    await navigator.clipboard.writeText(command);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1200);
  }

  async function submit() {
    if (!lockState) return;
    setAttempt("submitting");
    setStatus("Submitting witness");
    setResult(undefined);
    try {
      const nextResult = await spend(lockState, recipient, amount, witness);
      setResult(nextResult);
      setStatus("Waiting for commitment");
      await waitForCommit(nextResult.txHash);
      setAttempt("committed");
      setStatus("Committed");
      await refresh();
    } catch (error) {
      setAttempt("rejected");
      setStatus(messageFrom(error));
      await refresh();
    }
  }

  return (
    <main className="page">
      <header className="header">
        <div>
          <span className="eyebrow">BUILD ON CKB 03</span>
          <h1>Simple Lock</h1>
        </div>
        <div className="network">
          <span className={online ? "dot online" : "dot"} />
          OffCKB devnet <code>{tip}</code>
        </div>
      </header>

      <section className="section">
        <div className="sectionTitle">
          <span>1</span>
          <h2>Lock</h2>
        </div>
        <label htmlFor="secret">Secret</label>
        <input
          id="secret"
          value={secret}
          onChange={(event) => setSecret(event.target.value)}
        />
        <label htmlFor="salt">Salt</label>
        <input
          id="salt"
          className="mono"
          value={salt}
          onChange={(event) => setSalt(event.target.value)}
        />
        <dl className="facts">
          <div>
            <dt>Commitment</dt>
            <dd title={lockState?.commitment}>
              {compact(lockState?.commitment ?? "-")}
            </dd>
          </div>
          <div>
            <dt>Code hash</dt>
            <dd title={getDeployment()?.codeHash}>
              {compact(getDeployment()?.codeHash ?? "-")}
            </dd>
          </div>
        </dl>
      </section>

      <section className="section balanceSection">
        <div className="sectionTitle">
          <span>2</span>
          <h2>Balance</h2>
          <button
            className="iconButton"
            type="button"
            onClick={() => void refresh()}
            disabled={!lockState || refreshing}
            title="Refresh balance"
            aria-label="Refresh balance"
          >
            <RefreshCw size={17} className={refreshing ? "spin" : ""} />
          </button>
        </div>
        <div className="balance" data-testid="capacity">
          <strong>{formatCkb(capacity)}</strong>
          <span>CKB</span>
        </div>
        <div className="address">
          <span>Lock address</span>
          <code>{lockState?.address ?? "-"}</code>
        </div>
        <div className="command">
          <code>{command}</code>
          <button
            className="iconButton"
            type="button"
            onClick={() => void copyCommand()}
            disabled={!lockState}
            title="Copy deposit command"
            aria-label="Copy deposit command"
          >
            {copied ? <Check size={17} /> : <Copy size={17} />}
          </button>
        </div>
      </section>

      <section className="section">
        <div className="sectionTitle">
          <span>3</span>
          <h2>Spend</h2>
        </div>
        <label htmlFor="recipient">Recipient</label>
        <textarea
          id="recipient"
          value={recipient}
          onChange={(event) => setRecipient(event.target.value)}
          rows={3}
        />
        <label htmlFor="amount">Amount</label>
        <div className="amountInput">
          <input
            id="amount"
            type="number"
            step="0.00001"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
          />
          <span>CKB</span>
        </div>
        <div className="segmented" aria-label="Witness selection">
          <button
            type="button"
            className={choice === "incorrect" ? "active" : ""}
            onClick={() => chooseWitness("incorrect")}
          >
            Incorrect
          </button>
          <button
            type="button"
            className={choice === "matching" ? "active" : ""}
            onClick={() => chooseWitness("matching")}
          >
            Matching
          </button>
        </div>
        <label htmlFor="witness">Witness</label>
        <input
          id="witness"
          value={witness}
          onChange={(event) => {
            setWitness(event.target.value);
            setAttempt("idle");
          }}
        />
        <button
          className="submit"
          type="button"
          onClick={() => void submit()}
          disabled={!canSubmit}
        >
          <Unlock size={18} />
          Submit unlock
        </button>
      </section>

      <section className={`result ${attempt}`} data-testid="result">
        <div>
          <span>Transaction status</span>
          <strong>{status}</strong>
        </div>
        {result ? (
          <dl>
            <div>
              <dt>Input</dt>
              <dd>{formatCkb(result.input)} CKB</dd>
            </div>
            <div>
              <dt>Sent</dt>
              <dd>{formatCkb(result.sent)} CKB</dd>
            </div>
            <div>
              <dt>Change</dt>
              <dd>{formatCkb(result.change)} CKB</dd>
            </div>
            <div>
              <dt>Fee</dt>
              <dd>{formatCkb(result.fee)} CKB</dd>
            </div>
          </dl>
        ) : null}
        <code>{result?.txHash ?? "No submitted transaction"}</code>
      </section>
    </main>
  );
}
