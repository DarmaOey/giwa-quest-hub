// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * Minimal Next.js app-router stub for the Giwa Quest Hub frontend.
 * Contracts are the priority for v1; this scaffold documents the chain config
 * so a wagmi/viem frontend can be wired up in v2.
 *
 * Setup (when building the real UI):
 *   npx create-next-app@latest frontend --ts --app
 *   npm i wagmi viem @rainbow-me/rainbowkit @tanstack/react-query
 * Then copy GIWA_SEPOLIA below into src/lib/chains.ts.
 */

export const GIWA_SEPOLIA = {
  id: 91342,
  name: "GIWA Sepolia",
  network: "giwa-sepolia",
  nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
  rpcUrls: {
    default: { http: ["https://sepolia-rpc.giwa.io"] },
    flashblocks: { http: ["https://sepolia-rpc-flashblocks.giwa.io"] },
  },
  blockExplorers: {
    default: { name: "GIWA Sepolia Explorer", url: "https://sepolia-explorer.giwa.io" },
  },
  testnet: true,
} as const;

export const QUEST_HUB = {
  questBadge: "0xd174db92d555c6483db830be3fb25304402cad05",
  flashGuess: "0x8656b28c3b2fae4f4bbb8f83fd927e560fb454dd",
} as const;

// Pages planned: Connect → Quest list → Flash Guess game → Badge gallery.
