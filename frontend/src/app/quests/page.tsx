"use client";

import { useAccount, useReadContract, useWriteContract } from "wagmi";
import { questBadgeAbi } from "@/lib/abis";
import { QUEST_BADGE_ADDRESS } from "@/lib/chains";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

export default function Quests() {
  const { address } = useAccount();
  const qc = useQueryClient();

  const shared = { refetchInterval: 10_000 } as const;
  const welcome = useReadContract({
    address: QUEST_BADGE_ADDRESS,
    abi: questBadgeAbi,
    functionName: "hasBadge",
    args: address ? [address, 0] : undefined,
    query: { enabled: !!address, ...shared },
  });
  const flashWin = useReadContract({
    address: QUEST_BADGE_ADDRESS,
    abi: questBadgeAbi,
    functionName: "hasBadge",
    args: address ? [address, 1] : undefined,
    query: { enabled: !!address, ...shared },
  });
  const explorer = useReadContract({
    address: QUEST_BADGE_ADDRESS,
    abi: questBadgeAbi,
    functionName: "hasBadge",
    args: address ? [address, 2] : undefined,
    query: { enabled: !!address, ...shared },
  });
  const { data: welcomeCount } = useReadContract({
    address: QUEST_BADGE_ADDRESS,
    abi: questBadgeAbi,
    functionName: "mintedByQuest",
    args: [0],
  });

  return (
    <div>
      <h1>Quests</h1>
      <p className="muted">
        {address
          ? `Your quest progress on GIWA Sepolia.${typeof welcomeCount === "bigint" && welcomeCount > 0n ? ` ${welcomeCount} WELCOME badges minted so far.` : ""}`
          : "Connect a wallet to see your progress."}
      </p>

      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h2>👋 WELCOME</h2>
            <p className="muted">Self-mint your first soulbound badge.</p>
          </div>
          <span className={`badge-status ${welcome.data ? "owned" : "locked"}`}>
            {welcome.data ? "OWNED" : "LOCKED"}
          </span>
        </div>
        {address && !welcome.data && <MintWelcome address={address} onDone={() => qc.invalidateQueries()} />}
        {!address && <p className="muted">Connect a wallet to mint.</p>}
      </div>

      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h2>⚡ FLASH_GUESS_WIN</h2>
            <p className="muted">Win FlashGuess 3 times → minted automatically by the game.</p>
          </div>
          <span className={`badge-status ${flashWin.data ? "owned" : "locked"}`}>
            {flashWin.data ? "OWNED" : "LOCKED"}
          </span>
        </div>
      </div>

      <div className="card">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div>
            <h2>🧭 EXPLORER</h2>
            <p className="muted">Granted for exploring GIWA — watch this space.</p>
          </div>
          <span className={`badge-status ${explorer.data ? "owned" : "locked"}`}>
            {explorer.data ? "OWNED" : "LOCKED"}
          </span>
        </div>
        <div className="progressbar">
          <div style={{ width: explorer.data ? "100%" : "0%" }} />
        </div>
        <p className="muted">{explorer.data ? "Complete!" : "Progress tracked on-chain."}</p>
      </div>
    </div>
  );
}

function MintWelcome({ address, onDone }: { address: `0x${string}`; onDone: () => void }) {
  const { writeContractAsync, isPending, error } = useWriteContract();
  const [state, setState] = useState<"idle" | "mining" | "done">("idle");

  const mint = async () => {
    setState("mining");
    try {
      await writeContractAsync({
        address: QUEST_BADGE_ADDRESS,
        abi: questBadgeAbi,
        functionName: "mint",
        args: [address, 0],
      });
      setState("done");
      onDone();
    } catch {
      setState("idle");
    }
  };

  if (state === "done") return <p className="flash-ok">Minted! Badge is yours forever (soulbound).</p>;
  return (
    <div>
      <button className="btn" disabled={isPending || state === "mining"} onClick={mint}>
        {state === "mining" ? "Minting…" : "Mint WELCOME badge"}
      </button>
      {error && <p className="error-text">{error.message}</p>}
    </div>
  );
}
