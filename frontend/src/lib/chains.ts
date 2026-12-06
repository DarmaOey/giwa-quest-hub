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

export const QUEST_BADGE_ADDRESS = "0xA164d4ea6b45305dE2817c53E88Fa2A6B3cb1F70" as const;
export const FLASH_GUESS_ADDRESS = "0x2BFDe743ef69fA79df673eE36BF29171710b0ce6" as const;
