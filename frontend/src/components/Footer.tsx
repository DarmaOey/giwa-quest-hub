import Image from "next/image";
import Link from "next/link";

const EXPLORER = "https://sepolia-explorer.giwa.io";
const QUEST_BADGE = "0xF7D5534228cc43D3B5c51C9a6447606bcD7b5723";
const FLASH_GUESS = "0x0f484c4B8A7A0303219D0388a6eeB044fC294810";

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
