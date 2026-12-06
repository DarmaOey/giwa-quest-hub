"use client";

import { createConfig, http, WagmiProvider } from "wagmi";
import { injected } from "wagmi/connectors";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { giwaSepolia } from "@/lib/chains";
import { useState, type ReactNode } from "react";

// `injected({ shimDisconnect: true })` keeps the connector listed even before a
// provider is detected. This is required for mobile dApp browsers (Rabby, OKX,
// Bitget, Trust…) that inject an EIP-1193 provider late or expose multiple
// wallets via EIP-6963 announceProvider — wagmi discovers those at runtime, so
// each injected wallet shows up as its own connector.
export const wagmiConfig = createConfig({
  chains: [giwaSepolia],
  connectors: [injected({ shimDisconnect: true })],
  transports: {
    [giwaSepolia.id]: http("https://sepolia-rpc.giwa.io"),
  },
});

export function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: { queries: { retry: 1 } } }),
  );
  return (
    <WagmiProvider config={wagmiConfig}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </WagmiProvider>
  );
}
