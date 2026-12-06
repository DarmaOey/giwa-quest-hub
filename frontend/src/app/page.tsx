import Link from "next/link";

export default function Home() {
  return (
    <div>
      <h1>Giwa Quest Hub</h1>
      <p className="muted">
        Complete quests on GIWA Sepolia (chain 91342). Sub-second confirmations
        via flashblocks.
      </p>
      <div className="card">
        <h2>Quests</h2>
        <p className="muted">Mint the WELCOME badge and track your progress.</p>
        <Link href="/quests">Go to quests →</Link>
      </div>
      <div className="card">
        <h2>FlashGuess</h2>
        <p className="muted">
          Guess the secret number 1-100. Wins confirm in under a second with
          flashblocks. 3 wins mint a soulbound badge.
        </p>
        <Link href="/game">Play FlashGuess →</Link>
      </div>
      <div className="card">
        <h2>Badge Gallery</h2>
        <p className="muted">
          Your soulbound badges, decoded straight from on-chain tokenURI.
        </p>
        <Link href="/badges">View badges →</Link>
      </div>
    </div>
  );
}
