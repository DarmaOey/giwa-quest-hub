"use client";

import { useInjected } from "./Providers";

export default function ConnectWallet() {
  const { address, connectInjected, isPending, hasConnector } = useInjected();
  if (address) {
    return (
      <span className="addr">
        {address.slice(0, 6)}…{address.slice(-4)}
      </span>
    );
  }
  return (
    <button className="btn" onClick={connectInjected} disabled={isPending || !hasConnector}>
      {hasConnector ? (isPending ? "Connecting…" : "Connect Wallet") : "No wallet found"}
    </button>
  );
}
