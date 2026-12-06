"use client";

import { useEffect, useState } from "react";
import { keccak256, stringToHex } from "viem";
import { FLASH_GUESS_ADDRESS, QUEST_BADGE_ADDRESS } from "@/lib/chains";

type Activity = {
  kind: "win" | "mint";
  who: string;
  detail: string;
  block: number;
};

function short(addr: string) {
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
}

const QUEST_NAMES = ["WELCOME", "FLASH_GUESS_WIN", "EXPLORER"];

type RpcLog = { topics: string[]; blockNumber: string; transactionHash: string };

const WIN_TOPIC = keccak256(stringToHex("WinRecorded(address,uint256)"));
const MINT_TOPIC = keccak256(stringToHex("BadgeMinted(address,uint8,uint256)"));

async function rpcCall<T>(method: string, params: unknown[]): Promise<T> {
  const res = await fetch("https://sepolia-rpc.giwa.io", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
  });
  const json = (await res.json()) as { result?: T; error?: { message: string } };
  if (json.error) throw new Error(json.error.message);
  return json.result as T;
}

async function getLogs(address: string, topic: string, fromBlock: string): Promise<RpcLog[]> {
  return rpcCall<RpcLog[]>("eth_getLogs", [
    { address, topics: [topic], fromBlock, toBlock: "latest" },
  ]);
}

export default function RecentActivity() {
  const [items, setItems] = useState<Activity[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const head = await rpcCall<string>("eth_blockNumber", []);
        const headNum = parseInt(head, 16);
        const from = "0x" + Math.max(0, headNum - 50_000).toString(16);

        const [winLogs, mintLogs] = await Promise.all([
          getLogs(FLASH_GUESS_ADDRESS, WIN_TOPIC, from),
          getLogs(QUEST_BADGE_ADDRESS, MINT_TOPIC, from),
        ]);
        if (cancelled) return;

        const acts: Activity[] = [];
        for (const log of winLogs) {
          acts.push({
            kind: "win",
            who: "0x" + log.topics[1].slice(26),
            detail: `won FlashGuess round — ${BigInt(log.topics[2]).toString()} career win(s)`,
            block: parseInt(log.blockNumber, 16),
          });
        }
        for (const log of mintLogs) {
          const q = parseInt(log.topics[2], 16);
          acts.push({
            kind: "mint",
            who: "0x" + log.topics[1].slice(26),
            detail: `minted the ${QUEST_NAMES[q] ?? "?"} badge`,
            block: parseInt(log.blockNumber, 16),
          });
        }
        acts.sort((a, b) => b.block - a.block);
        if (!cancelled) setItems(acts.slice(0, 10));
      } catch {
        if (!cancelled) setError("Failed to load recent activity.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) return <p className="muted">Loading recent activity…</p>;
  if (error) return <p className="muted">{error}</p>;

  return (
    <div className="card">
      <h2>🔥 Recent activity</h2>
      {items.length === 0 && (
        <p className="muted">No activity yet — mint a badge or win a round to appear here.</p>
      )}
      <ul className="activity-list">
        {items.map((a, i) => (
          <li key={`${a.block}-${i}`}>
            <span>{a.kind === "win" ? "⚡" : "🏅"}</span>{" "}
            <a
              href={`https://sepolia-explorer.giwa.io/address/${a.who}`}
              target="_blank"
              rel="noreferrer"
            >
              {short(a.who)}
            </a>{" "}
            <span className="muted">{a.detail}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
