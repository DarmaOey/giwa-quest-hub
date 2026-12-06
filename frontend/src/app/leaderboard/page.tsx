"use client";

import { useReadContract } from "wagmi";
import { flashGuessAbi } from "@/lib/abis";
import { FLASH_GUESS_ADDRESS } from "@/lib/chains";
import { useEffect, useState } from "react";

type Entry = { address: string; wins: number };

function short(addr: string) {
  return `${addr.slice(0, 6)}…${addr.slice(-4)}`;
}

export default function Leaderboard() {
  const lb = useReadContract({
    address: FLASH_GUESS_ADDRESS,
    abi: flashGuessAbi,
    functionName: "getLeaderboard",
    query: { refetchInterval: 15_000 },
  });

  const [entries, setEntries] = useState<Entry[]>([]);

  useEffect(() => {
    const data = lb.data as [string[], bigint[]] | undefined;
    if (!data) return;
    const [addrs, counts] = data;
    const list = addrs
      .map((a, i) => ({ address: a, wins: Number(counts[i] ?? 0n) }))
      .sort((a, b) => b.wins - a.wins)
      .slice(0, 10);
    setEntries(list);
  }, [lb.data]);

  const explorer = "https://sepolia-explorer.giwa.io";

  return (
    <div>
      <h1>🏆 Leaderboard</h1>
      <p className="muted">Top FlashGuess winners on GIWA Sepolia — most wins first.</p>

      {lb.isLoading && <p className="muted">Loading leaderboard…</p>}
      {lb.isError && <p className="error-text">Failed to load leaderboard.</p>}
      {!lb.isLoading && entries.length === 0 && (
        <p className="muted">No winners yet — be the first! Play FlashGuess to claim the top spot.</p>
      )}

      {entries.length > 0 && (
        <div className="card">
          <ol className="lb-list">
            {entries.map((e, i) => (
              <li key={e.address} className="lb-row">
                <span className="lb-rank">{i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : `#${i + 1}`}</span>
                <a
                  className="lb-addr"
                  href={`${explorer}/address/${e.address}`}
                  target="_blank"
                  rel="noreferrer"
                >
                  {short(e.address)}
                </a>
                <span className="lb-wins">
                  {e.wins} win{e.wins === 1 ? "" : "s"}
                </span>
              </li>
            ))}
          </ol>
        </div>
      )}

      <p className="muted">
        Wins are recorded on-chain every time a FlashGuess round is revealed with your
        exact guess. Three wins mint the FLASH_GUESS_WIN soulbound badge.
      </p>
    </div>
  );
}
