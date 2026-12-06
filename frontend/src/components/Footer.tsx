import Image from "next/image";
import Link from "next/link";

const EXPLORER = "https://sepolia-explorer.giwa.io";
const QUEST_BADGE = "0xA164d4ea6b45305dE2817c53E88Fa2A6B3cb1F70";
const FLASH_GUESS = "0x2BFDe743ef69fA79df673eE36BF29171710b0ce6";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-brand">
        <Image src="/giwa-logo-white.png" alt="GIWA" width={120} height={35} />
        <p className="muted">
          Quest Hub on GIWA Sepolia (chain 91342) — an optimistic rollup with
          sub-second flashblock pre-confirmations. Testnet.
        </p>
      </div>
      <div className="footer-col">
        <h3>Explore</h3>
        <a href={`${EXPLORER}/address/${QUEST_BADGE}`} target="_blank" rel="noreferrer">
          QuestBadge contract
        </a>
        <a href={`${EXPLORER}/address/${FLASH_GUESS}`} target="_blank" rel="noreferrer">
          FlashGuess contract
        </a>
        <a href={EXPLORER} target="_blank" rel="noreferrer">
          GIWA Sepolia Explorer
        </a>
      </div>
      <div className="footer-col">
        <h3>Hub</h3>
        <Link href="/quests">Quests</Link>
        <Link href="/game">FlashGuess</Link>
        <Link href="/badges">Badge Gallery</Link>
      </div>
      <p className="muted footer-note">
        Built on GIWA · Not affiliated with Upbit · Testnet badges are soulbound and have no value.
      </p>
    </footer>
  );
}
