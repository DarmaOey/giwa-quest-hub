import Link from "next/link";

const OFFICIAL_BRIDGE = "https://sepolia-bridge.giwa.io/";

export const metadata = {
  title: "Bridge — Giwa Quest Hub",
  description: "Bridge testnet ETH to GIWA Sepolia via the official bridge UI.",
};

export default function Bridge() {
  return (
    <div>
      <h1>🌉 Bridge to GIWA Sepolia</h1>
      <p className="muted">
        GIWA Sepolia (chain 91342) is an optimistic rollup testnet. To pay for
        transactions on GIWA Sepolia, you need testnet ETH bridged over from
        Ethereum Sepolia.
      </p>

      <div className="card">
        <h2>How to bridge</h2>
        <ol className="bridge-steps">
          <li>Get Sepolia ETH from any Sepolia faucet.</li>
          <li>Open the official GIWA bridge (link below).</li>
          <li>Connect your wallet and deposit Sepolia ETH.</li>
          <li>Switch your wallet to GIWA Sepolia when prompted — the app
            offers the network automatically once connected here.</li>
        </ol>
        <p className="muted">
          Deposits usually arrive within minutes. Withdrawals follow the rollup
          challenge period, as with any optimistic rollup.
        </p>
      </div>

      <a
        className="btn bridge-btn"
        href={OFFICIAL_BRIDGE}
        target="_blank"
        rel="noreferrer"
      >
        Open the official bridge ↗
      </a>

      <div className="card">
        <h2>⚠️ Safety note</h2>
        <p className="muted">
          We never implement a custom bridge and this app never touches your
          funds. Bridge only via the official bridge UI above. This is testnet —
          badges are soulbound and have no value.
        </p>
      </div>

      <p className="muted">
        Not sure if you&apos;re on the right network? See the{" "}
        <Link href="/about">About page</Link>.
      </p>
    </div>
  );
}
