"use client";

import { createConfig, http, useConnect, useAccount, WagmiProvider } from "wagmi";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { giwaSepolia } from "@/lib/chains";
import { useState, type ReactNode } from "react";

export const wagmiConfig = createConfig({
  chains: [giwaSepolia],
  connectors: [], // injected connector discovered at runtime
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

export function useInjected() {
  const { connect, connectors, isPending } = useConnect();
  const { address } = useAccount();
  const injected = connectors.find((c) => c.id === "injected" || c.type === "injected");
  return {
    address,
    connectInjected: () => injected && connect({ connector: injected }),
    isPending,
    hasConnector: !!injected,
  };
}
