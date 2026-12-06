import Link from "next/link";
import Image from "next/image";
import RecentActivity from "@/components/RecentActivity";

export default function Home() {
  return (
    <div>
      <section className="hero">
        <Image
          src="/giwa-logo-white.png"
          alt="GIWA"
          width={280}
          height={81}
          priority
          className="hero-logo"
        />
        <h1>Quest Hub</h1>
        <p className="muted">
          Complete quests, win FlashGuess rounds with sub-second flashblock
          pre-confirmations, and collect soulbound badges — all on GIWA Sepolia
          (chain 91342).
        </p>
        <div className="hero-ctas">
          <Link href="/quests" className="btn hero-btn">
            Start quests
          </Link>
          <Link href="/game" className="btn secondary hero-btn">
            Play FlashGuess
          </Link>
        </div>
      </section>

      <div className="card">
        <h2>🏅 Quests</h2>
        <p className="muted">
          Mint the WELCOME badge and track your progress on-chain. Badges are
          soulbound — they stay with your address forever.
        </p>
        <Link href="/quests">Go to quests →</Link>
      </div>
      <div className="card">
        <h2>⚡ FlashGuess</h2>
        <p className="muted">
          Guess the secret number 1-100. Wins confirm in under a second with
          flashblocks. 3 wins mint a soulbound badge automatically.
        </p>
        <Link href="/game">Play FlashGuess →</Link>
      </div>
      <div className="card">
        <h2>🎖️ Badge Gallery</h2>
        <p className="muted">
          Your soulbound badges, decoded straight from on-chain tokenURI.
        </p>
        <Link href="/badges">View badges →</Link>
      </div>
      <RecentActivity />

      <div className="card">
        <h2>🏆 Leaderboard</h2>
        <p className="muted">Top FlashGuess winners, recorded on-chain.</p>
        <Link href="/leaderboard">View leaderboard →</Link>
      </div>
      <div className="card">
        <h2>🌉 Bridge</h2>
        <p className="muted">
          Need testnet ETH on GIWA Sepolia? Bridge via the official UI.
        </p>
        <Link href="/bridge">How to bridge →</Link>
      </div>
    </div>
  );
}
