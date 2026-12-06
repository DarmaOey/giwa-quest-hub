"use client";

import { useAccount, useReadContract } from "wagmi";
import { questBadgeAbi } from "@/lib/abis";
import { QUEST_BADGE_ADDRESS } from "@/lib/chains";
import { useState, useEffect } from "react";

type BadgeMeta = {
  tokenId: bigint;
  quest: string;
  name: string;
  description: string;
  attributes: { trait_type: string; value: string }[];
};

const QUEST_NAMES = ["WELCOME", "FLASH_GUESS_WIN", "EXPLORER"] as const;
const QUEST_EMOJI: Record<string, string> = {
  WELCOME: "👋",
  FLASH_GUESS_WIN: "⚡",
  EXPLORER: "🧭",
};

export default function Badges() {
  const { address } = useAccount();
  const [badges, setBadges] = useState<BadgeMeta[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const balance = useReadContract({
    address: QUEST_BADGE_ADDRESS,
    abi: questBadgeAbi,
    functionName: "balanceOf",
    args: address ? [address] : undefined,
    query: { enabled: !!address },
  });

  useEffect(() => {
    if (!address || typeof balance.data !== "bigint") return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    (async () => {
      try {
        const metas: BadgeMeta[] = [];
        for (let i = 1n; i <= balance.data; i++) {
          const uri = await fetchTokenUri(i);
          if (cancelled) return;
          if (!uri) continue;
          const b64 = uri.replace(/^data:application\/json;base64,/, "");
          const json = JSON.parse(atob(b64)) as {
            name: string;
            description: string;
            attributes?: { trait_type: string; value: string }[];
          };
          const quest =
            (json.attributes?.find((a) => a.trait_type === "quest")?.value as string) ??
            QUEST_NAMES.find((q) => json.name.includes(q)) ??
            "?";
          metas.push({
            tokenId: i,
            quest,
            name: json.name,
            description: json.description,
            attributes: json.attributes ?? [],
          });
        }
        if (!cancelled) setBadges(metas);
      } catch (e) {
        if (!cancelled) setError(e instanceof Error ? e.message : "Failed to load badges");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [address, balance.data]);

  return (
    <div>
      <h1>🏅 Badge Gallery</h1>
      <p className="muted">
        {address
          ? "Your soulbound badges — decoded straight from on-chain tokenURI."
          : "Connect a wallet to view your badges."}
      </p>

      {loading && <p className="muted">Loading badges…</p>}
      {error && <p className="error-text">{error}</p>}

      {address && !loading && !error && badges.length === 0 && (
        <p className="muted">No badges yet. Complete a quest to earn your first one.</p>
      )}

      {badges.map((b) => (
        <div className="card badge-card" key={b.tokenId.toString()}>
          <span className="badge-emoji">{QUEST_EMOJI[b.quest] ?? "🏅"}</span>
          <h2>{b.name}</h2>
          <p className="muted">{b.description}</p>
          {b.attributes.map((a) => (
            <span className="muted" key={a.trait_type}>
              {a.trait_type}: <strong>{a.value}</strong>
            </span>
          ))}
          <span className="muted">Token #{b.tokenId.toString()} · soulbound, non-transferable</span>
        </div>
      ))}
    </div>
  );
}

async function fetchTokenUri(tokenId: bigint): Promise<string | null> {
  const res = await fetch("https://sepolia-rpc.giwa.io", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      jsonrpc: "2.0",
      id: 1,
      method: "eth_call",
      params: [
        {
          to: QUEST_BADGE_ADDRESS,
          data: encodeTokenUriCall(tokenId),
        },
        "latest",
      ],
    }),
  });
  const json = (await res.json()) as { result?: string; error?: { message: string } };
  if (json.error || !json.result || json.result === "0x") return null;
  return decodeStringReturn(json.result);
}

// eth_call selector for tokenURI(uint256): keccak("tokenURI(uint256)")[0:4] = 0xc87b56dd
function encodeTokenUriCall(tokenId: bigint): `0x${string}` {
  const sel = "0xc87b56dd";
  const word = tokenId.toString(16).padStart(64, "0");
  return `${sel}${word}` as `0x${string}`;
}

// decode ABI dynamic string return value
function decodeStringReturn(hex: string): string {
  const data = hex.slice(2);
  const offset = parseInt(data.slice(0, 64), 16);
  const len = parseInt(data.slice(offset * 2, offset * 2 + 64), 16);
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = parseInt(data.slice((offset + 32 + i) * 2, (offset + 32 + i) * 2 + 2), 16);
  }
  return new TextDecoder().decode(bytes);
}
