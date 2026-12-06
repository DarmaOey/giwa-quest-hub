"use client";

import { useAccount, useConnect, useSwitchChain } from "wagmi";
import { giwaSepolia } from "@/lib/chains";
import { useState } from "react";

// wallet_addEthereumChain params for GIWA Sepolia (EIP-3085), used when the
// wallet does not know chain 91342 yet.
const CHAIN_PARAMS = {
  chainId: `0x${giwaSepolia.id.toString(16)}`,
  chainName: giwaSepolia.name,
  nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: [giwaSepolia.rpcUrls.default.http[0]],
  blockExplorerUrls: [giwaSepolia.blockExplorers.default.url],
};

type Eip1193 = { request: (args: unknown) => Promise<unknown> };

function getEip1193(): Eip1193 | undefined {
  const w = window as unknown as { ethereum?: Eip1193 };
  return w.ethereum;
}

export default function ConnectWallet() {
  const { address, chainId, isConnected } = useAccount();
  const { connect, connectors, isPending } = useConnect();
  const { switchChain } = useSwitchChain();
  const [busy, setBusy] = useState(false);

  const switchOrAdd = async () => {
    if (busy) return;
    setBusy(true);
    try {
      switchChain({ chainId: giwaSepolia.id });
    } catch {
      // fall through to wallet_addEthereumChain
    }
    // wagmi's switchChain only updates state asynchronously and throws 4902
    // (unrecognized chain) into its error stream, so the add-chain path is
    // attempted directly when the wallet exposes an EIP-1193 provider.
    if (chainId !== giwaSepolia.id) {
      const provider = getEip1193();
      if (provider) {
        try {
          await provider.request({ method: "wallet_addEthereumChain", params: [CHAIN_PARAMS] });
          switchChain({ chainId: giwaSepolia.id });
        } catch {
          // user rejected the add-chain prompt — keep the button visible
        }
      }
    }
    setBusy(false);
  };

  if (isConnected && address) {
    const wrongChain = chainId !== giwaSepolia.id;
    return (
      <span className="wallet-connected">
        {wrongChain && (
          <button className="btn small warn" disabled={busy} onClick={switchOrAdd}>
            {busy ? "Adding GIWA…" : "Wrong network — switch"}
          </button>
        )}
        <span className="addr" title={address}>
          {address.slice(0, 6)}…{address.slice(-4)}
        </span>
      </span>
    );
  }

  const listable = connectors.filter(
    (c) => typeof (c as { hasProvider?: boolean }).hasProvider === "boolean"
      ? (c as unknown as { hasProvider: boolean }).hasProvider
      : true, // connectors without the feature flag (shimmed injected) stay connectable
  );
  if (listable.length === 0) {
    return <span className="no-wallet">No wallet found — open in a dApp browser</span>;
  }

  return (
    <span className="wallet-buttons">
      {listable.map((c) => (
        <button
          className="btn small"
          key={c.uid}
          disabled={isPending}
          onClick={() => connect({ connector: c })}
        >
          {isPending ? "Connecting…" : c.name.length > 14 ? "Connect Wallet" : c.name}
        </button>
      ))}
    </span>
  );
}
