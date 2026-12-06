# Giwa Quest Hub

Onboarding dapp for the GIWA ecosystem: users complete small on-chain quests and earn **soulbound badges**. The flagship quest is **Flash Guess**, a commit–reveal mini-game that leverages GIWA Sepolia's sub-second blocktime (and Flashblocks pre-confirmations) for a near-realtime game loop.

**Chain:** GIWA Sepolia (chain ID `91342`)
**RPC:** `https://sepolia-rpc.giwa.io` (flashblocks: `https://sepolia-rpc-flashblocks.giwa.io`)
**Explorer:** `https://sepolia-explorer.giwa.io`

## Contracts (deployed)

| Contract | Address | Purpose |
|---|---|---|
| QuestBadge | [`0xd174db92d555c6483db830be3fb25304402cad05`](https://sepolia-explorer.giwa.io/address/0xd174db92d555c6483db830be3fb25304402cad05) | Minimal soulbound ERC-721 badge |
| FlashGuess | [`0x8656b28c3b2fae4f4bbb8f83fd927e560fb454dd`](https://sepolia-explorer.giwa.io/address/0x8656b28c3b2fae4f4bbb8f83fd927e560fb454dd) | Commit–reveal guessing game |

See `DEPLOYMENT.md` for transaction hashes and gas accounting.

## Architecture

```
┌──────────────┐        ┌───────────────────┐        ┌──────────────┐
│   Frontend   │── tx ─▶│   FlashGuess      │──mint─▶│  QuestBadge  │
│ (Next.js +   │        │ commit-reveal     │        │  (SBT,       │
│  wagmi/viem) │◀─read──│ rounds 1..N       │        │  non-transf.)│
└──────────────┘        └───────────────────┘        └──────────────┘
        │                        │
        └──── GIWA Sepolia (91342) + Flashblocks RPC ────┘
```

### QuestBadge.sol
- Minimal ERC-721 (OpenZeppelin) with every transfer/approval function overridden to `revert Soulbound()` — badges can never move.
- Quest types: `WELCOME` (0, self-mintable), `FLASH_GUESS_WIN` (1), `EXPLORER` (2).
- One badge per `(holder, questType)` — duplicate mints revert.
- Mint authorization: deployer/owner, plus an `authorized` allowlist (the FlashGuess contract is authorized to grant `FLASH_GUESS_WIN` at 3 wins).
- Fully on-chain metadata: `tokenURI` returns a base64 `data:` JSON with the quest name — no external IPFS dependency.

### FlashGuess.sol
- Operator (`openRound`) commits `keccak256(abi.encode(secret, salt))` for a secret number 1–100.
- Players submit a guess via a transaction (with GIWA flashblocks the pre-confirmation is instant; the full round is ~2 tx).
- `revealRound` (allowed from the next block) verifies the commit, counts winners, and increments win counters.
- On the 3rd win the contract mints the `FLASH_GUESS_WIN` badge through the authorized QuestBadge.
- Owner = deployer wallet; no upgradeability, no funds at risk (pure testnet demo).

## Build & test

```bash
forge install
forge test
```

27 unit tests pass (mint gating, duplicate-mint revert, soulbound transfer/approval reverts, on-chain tokenURI, guess range validation, double-guess revert, reveal-too-early / commit-mismatch reverts, and the full 3-wins → badge path).

## Deploy

```bash
cast wallet import giwa-deployer --private-key $PK
forge script script/Deploy.s.sol \
  --keystore ~/.foundry/keystores/giwa-deployer \
  --rpc-url https://sepolia-rpc.giwa.io \
  --chain 91342 --broadcast
```

## Frontend (stub)

`frontend/` contains a minimal Next.js scaffold stub with the GIWA Sepolia chain config; the contracts are the priority for this release.

## Honest limitations
- GIWA mainnet is not live — everything here is testnet-only.
- The game operator is a trusted deployer key (single operator commit/reveal). A V2 could decentralize secret generation (e.g. blockhash-based or oracle commit).
- Explorer source verification currently blocked upstream (see DEPLOYMENT.md).
