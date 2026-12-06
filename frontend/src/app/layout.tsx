import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Providers } from "@/components/Providers";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Giwa Quest Hub",
  description: "Quests, FlashGuess game and soulbound badges on GIWA Sepolia",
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
              Giwa<span>Quest Hub</span>
            </Link>
            <nav>
              <Link href="/quests">Quests</Link>
              <Link href="/game">FlashGuess</Link>
              <Link href="/badges">Badges</Link>
            </nav>
          </header>
          <main>{children}</main>
        </Providers>
      </body>
    </html>
  );
}
