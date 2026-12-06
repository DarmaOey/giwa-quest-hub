import Link from "next/link";

export const metadata = {
  title: "About — Giwa Quest Hub",
  description: "What soulbound tokens are, how to play, and how to stay safe.",
};

export default function About() {
  return (
    <div>
      <h1>About Giwa Quest Hub</h1>
      <p className="muted">
        Giwa Quest Hub is a small playground on GIWA Sepolia (chain 91342), an
        optimistic rollup testnet with sub-second confirmations via flashblocks.
      </p>

      <div className="card">
        <h2>What are SBTs (soulbound tokens)?</h2>
        <p className="muted">
          Soulbound tokens are NFTs that are permanently bound to the address
          that earned them. They can&apos;t be transferred or sold — the contract
          rejects every transfer and approval. That makes them proof of
          participation rather than a tradeable asset. Badges here are minted
          for completing quests: connecting (WELCOME), winning FlashGuess three
          times (FLASH_GUESS_WIN), or exploring (EXPLORER).
        </p>
      </div>

      <div className="card">
        <h2>How to play</h2>
        <ol className="bridge-steps">
          <li>Bridge Sepolia ETH to GIWA Sepolia via the{" "}
            <Link href="/bridge">official bridge</Link>.</li>
          <li>Connect your wallet in the header (Rabby, OKX, Bitget,
            MetaMask and other EIP-6963 wallets are supported).</li>
          <li>Mint the WELCOME badge on the Quests page.</li>
          <li>Play FlashGuess: guess the secret number 1-100 each round.
            Three wins mint the FLASH_GUESS_WIN badge automatically.</li>
          <li>Watch the leaderboard — top winners are recorded on-chain.</li>
        </ol>
      </div>

      <div className="card">
        <h2>Safety</h2>
        <p className="muted">
          We never touch your funds. This app only asks for two kinds of
          signatures: badge mints (free, except gas) and game guesses (gas
          only). Bridging happens exclusively via the official Superbridge UI
          at sepolia-bridge.giwa.io — never via a third-party site. Testnet
          badges have no value.
        </p>
      </div>

      <div className="card">
        <h2>Contracts</h2>
        <p className="muted">
          QuestBadge:{" "}
          <a
            href="https://sepolia-explorer.giwa.io/address/0xA164d4ea6b45305dE2817c53E88Fa2A6B3cb1F70"
            target="_blank"
            rel="noreferrer"
          >
            0xA164d4ea…b1F70
          </a>
          <br />
          FlashGuess:{" "}
          <a
            href="https://sepolia-explorer.giwa.io/address/0x2BFDe743ef69fA79df673eE36BF29171710b0ce6"
            target="_blank"
            rel="noreferrer"
          >
            0x2BFDe743…0ce6
          </a>
        </p>
      </div>
    </div>
  );
}
