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
            href="https://sepolia-explorer.giwa.io/address/0xF7D5534228cc43D3B5c51C9a6447606bcD7b5723"
            target="_blank"
            rel="noreferrer"
          >
            0xF7D5534…b5723
          </a>
          <br />
          FlashGuess:{" "}
          <a
            href="https://sepolia-explorer.giwa.io/address/0x0f484c4B8A7A0303219D0388a6eeB044fC294810"
            target="_blank"
            rel="noreferrer"
          >
            0x0f484c4…294810
          </a>
        </p>
      </div>
    </div>
  );
}
