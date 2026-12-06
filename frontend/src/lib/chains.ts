import { defineChain } from "viem";

export const giwaSepolia = defineChain({
  id: 91342,
  name: "GIWA Sepolia",
  nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: {
    default: { http: ["https://sepolia-rpc.giwa.io"] },
    flashblocks: { http: ["https://sepolia-rpc-flashblocks.giwa.io"] },
  },
  blockExplorers: {
    default: { name: "GIWA Sepolia Explorer", url: "https://sepolia-explorer.giwa.io" },
  },
  testnet: true,
});

export const QUEST_BADGE_ADDRESS = "0xF7D5534228cc43D3B5c51C9a6447606bcD7b5723" as const;
export const FLASH_GUESS_ADDRESS = "0x0f484c4B8A7A0303219D0388a6eeB044fC294810" as const;
