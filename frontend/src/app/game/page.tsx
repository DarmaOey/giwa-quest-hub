"use client";

import { useAccount, useReadContract, useWriteContract } from "wagmi";
import { flashGuessAbi, questBadgeAbi } from "@/lib/abis";
import { FLASH_GUESS_ADDRESS, QUEST_BADGE_ADDRESS } from "@/lib/chains";
import { confirmViaFlashblocks } from "@/lib/flashblocks";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

type Status =
  | { kind: "idle" }
  | { kind: "sent"; hash: `0x${string}`; at: number }
  | { kind: "confirmed"; flashblock: boolean; ms: number; won?: boolean }
  | { kind: "failed"; message: string };

export default function Game() {
  const { address, isConnected } = useAccount();
  const qc = useQueryClient();
  const [guessInput, setGuessInput] = useState("");
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const { writeContractAsync, isPending } = useWriteContract();

  const roundId = useReadContract({
    address: FLASH_GUESS_ADDRESS,
    abi: flashGuessAbi,
    functionName: "currentRoundId",
    query: { refetchInterval: 5_000 },
  });

  const rid = typeof roundId.data === "bigint" ? roundId.data : undefined;

  const round = useReadContract({
    address: FLASH_GUESS_ADDRESS,
    abi: flashGuessAbi,
    functionName: "rounds",
    args: rid ? [rid] : undefined,
    query: { enabled: !!rid, refetchInterval: 5_000 },
  });

  const revealed = round.data ? round.data[3] : false;
  const secret = round.data ? round.data[2] : undefined;

  const myGuess = useReadContract({
    address: FLASH_GUESS_ADDRESS,
    abi: flashGuessAbi,
    functionName: "guesses",
    args: rid && address ? [rid, address] : undefined,
    query: { enabled: !!rid && !!address, refetchInterval: 5_000 },
  });

  const iWon = useReadContract({
    address: FLASH_GUESS_ADDRESS,
    abi: flashGuessAbi,
    functionName: "isWinner",
    args: rid && address ? [rid, address] : undefined,
    query: { enabled: !!rid && !!address && !!revealed, refetchInterval: 5_000 },
  });

  const wins = useReadContract({
    address: FLASH_GUESS_ADDRESS,
    abi: flashGuessAbi,
    functionName: "wins",
    args: address ? [address] : undefined,
    query: { enabled: !!address, refetchInterval: 10_000 },
  });

  const winCount = typeof wins.data === "bigint" ? Number(wins.data) : 0;
  const hasBadge = useReadContract({
    address: QUEST_BADGE_ADDRESS,
    abi: questBadgeAbi,
    functionName: "hasBadge",
    args: address ? [address, 1] : undefined,
    query: { enabled: !!address },
  });
  const showBadgeNotice = winCount >= 3 && !hasBadge.data;

  const submitGuess = async () => {
    if (!rid || !address) return;
    const n = parseInt(guessInput, 10);
    if (!Number.isFinite(n) || n < 1 || n > 100) {
      setStatus({ kind: "failed", message: "Enter a number between 1 and 100." });
      return;
    }
    setStatus({ kind: "idle" });
    try {
      const hash = await writeContractAsync({
        address: FLASH_GUESS_ADDRESS,
        abi: flashGuessAbi,
        functionName: "guess",
        args: [rid, BigInt(n)],
      });
      setStatus({ kind: "sent", hash, at: Date.now() });
      const res = await confirmViaFlashblocks(hash);
      if (res.confirmed) {
        setStatus({
          kind: "confirmed",
          flashblock: res.flashblock,
          ms: res.elapsedMs ?? 0,
        });
        qc.invalidateQueries();
        setGuessInput("");
      } else {
        setStatus({ kind: "failed", message: "Transaction failed or timed out." });
      }
    } catch (e) {
      setStatus({ kind: "failed", message: e instanceof Error ? e.message : "Tx failed" });
    }
  };

  return (
    <div>
      <h1>⚡ FlashGuess</h1>
      <p className="muted">
        Guess the secret number (1-100). Your tx pre-confirms in under a second
        via GIWA flashblocks.
      </p>

      <div className="card">
        <h2>Round #{rid?.toString() ?? "—"}</h2>
        <p className="muted">
          {revealed
            ? `Revealed! Secret was ${secret?.toString()}.`
            : rid && !revealed
              ? "Open — submit your guess."
              : "Loading…"}
        </p>
        {myGuess.data && BigInt(myGuess.data) !== 0n && (
          <p className="muted">Your guess: {myGuess.data.toString()}</p>
        )}
        {revealed && iWon.data && <p className="flash-ok">🎉 You won this round!</p>}
      </div>

      {isConnected && rid && !revealed && BigInt(myGuess.data ?? 0n) === 0n && (
        <div className="card">
          <h2>Your guess</h2>
          <div className="input-row">
            <input
              inputMode="numeric"
              type="number"
              min={1}
              max={100}
              placeholder="1-100"
              value={guessInput}
              onChange={(e) => setGuessInput(e.target.value)}
            />
            <button className="btn" disabled={isPending} onClick={submitGuess}>
              {isPending ? "Signing…" : "Guess"}
            </button>
          </div>
        </div>
      )}

      {status.kind === "sent" && (
        <div className="card">
          <p className="flash-pending">
            ⏳ Tx sent ({status.hash.slice(0, 10)}…) — watching flashblocks for
            pre-confirmation…
          </p>
        </div>
      )}

      {status.kind === "confirmed" && (
        <div className="card">
          {status.flashblock ? (
            <p className="flash-ok">
              ⚡ Confirmed in &lt;1s via flashblock ({status.ms} ms)
            </p>
          ) : (
            <p>✅ Confirmed in {(status.ms / 1000).toFixed(1)}s (regular block)</p>
          )}
        </div>
      )}

      {status.kind === "failed" && (
        <div className="card">
          <p className="error-text">{status.message}</p>
        </div>
      )}

      {isConnected && (
        <div className="card">
          <h2>Your record</h2>
          <p>
            Wins: <strong>{winCount}</strong> / 3 needed for the badge
          </p>
          <div className="progressbar">
            <div style={{ width: `${Math.min(winCount, 3) * 33.3}%` }} />
          </div>
          {showBadgeNotice && (
            <p className="flash-ok">🏆 3 wins! FLASH_GUESS_WIN badge minted to you — check the gallery.</p>
          )}
        </div>
      )}

      {!isConnected && <p className="muted">Connect a wallet to play.</p>}
    </div>
  );
}
