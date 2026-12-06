import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Providers } from "@/components/Providers";
import ConnectWallet from "@/components/ConnectWallet";
import Footer from "@/components/Footer";
import Link from "next/link";
import Image from "next/image";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? "https://giwa-sbt.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Giwa Quest Hub — Quests, FlashGuess & Soulbound Badges on GIWA",
  description:
    "Complete quests, play the FlashGuess game with sub-second flashblock confirmations, and collect soulbound badges on GIWA Sepolia (chain 91342).",
  openGraph: {
    title: "Giwa Quest Hub",
    description:
      "Quests, FlashGuess and soulbound badges on GIWA Sepolia — sub-second confirmations via flashblocks.",
    url: SITE_URL,
    siteName: "Giwa Quest Hub",
    images: [{ url: "/giwa-logo-white.png", width: 2480, height: 720, alt: "GIWA" }],
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Giwa Quest Hub",
    description:
      "Quests, FlashGuess and soulbound badges on GIWA Sepolia — sub-second confirmations via flashblocks.",
    images: ["/giwa-logo-white.png"],
  },
  icons: {
    icon: [{ url: "/giwa-icon.svg", type: "image/svg+xml" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b0d12",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <header className="topbar">
            <Link href="/" className="brand">
              <Image src="/giwa-icon.svg" alt="GIWA" width={22} height={22} />
              Giwa<span>Quest Hub</span>
            </Link>
            <nav>
              <Link href="/quests">Quests</Link>
              <Link href="/game">FlashGuess</Link>
              <Link href="/badges">Badges</Link>
              <Link href="/leaderboard">Leaderboard</Link>
              <Link href="/bridge">Bridge</Link>
              <Link href="/about">About</Link>
            </nav>
            <ConnectWallet />
          </header>
          <main>{children}</main>
          <Footer />
        </Providers>
      </body>
    </html>
  );
}
