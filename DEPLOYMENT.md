# Giwa Quest Hub — Deployment Record

**Chain:** GIWA Sepolia — chain ID `91342`
**RPC:** `https://sepolia-rpc.giwa.io` · Flashblocks RPC: `https://sepolia-rpc-flashblocks.giwa.io`
**Explorer:** `https://sepolia-explorer.giwa.io`
**Deployer / owner:** `0x66c27f2EF4461267E429FFa8904B128eb31AD4A2`
**Deployed:** 2026-12-06 (Foundry `forge script`, Solc 0.8.36, optimizer default)

## v2 redeploy (2026-12-06) — CURRENT

Redeployed with on-chain SVG badge art in `tokenURI` (per-quest GIWA motifs:
stacked curved bars / lightning bolt / compass, dark #0b0d12 theme) and the
FlashGuess leaderboard (top-10 by wins, `getLeaderboard()`) plus the now fully
indexed `WinRecorded(address indexed player, uint256 indexed totalWins)` event.

| Contract | Address | Explorer |
|---|---|---|
| QuestBadge v2 (SBT) | `0xA164d4ea6b45305dE2817c53E88Fa2A6B3cb1F70` | https://sepolia-explorer.giwa.io/address/0xA164d4ea6b45305dE2817c53E88Fa2A6B3cb1F70 |
| FlashGuess v2 | `0x2BFDe743ef69fA79df673eE36BF29171710b0ce6` | https://sepolia-explorer.giwa.io/address/0x2BFDe743ef69fA79df673eE36BF29171710b0ce6 |
| QuestBadge v2.1 (premium Giwa SVG art, **current**) | `0xF7D5534228cc43D3B5c51C9a6447606bcD7b5723` | https://sepolia-explorer.giwa.io/address/0xF7D5534228cc43D3B5c51C9a6447606bcD7b5723 |
| FlashGuess v2.1 (**current**) | `0x0f484c4B8A7A0303219D0388a6eeB044fC294810` | https://sepolia-explorer.giwa.io/address/0x0f484c4B8A7A0303219D0388a6eeB044fC294810 |

v2 transactions:

| # | Action | Tx hash |
|---|---|---|
| 1 | Deploy QuestBadge v2 | `0x9f869854aee186fc25deb5a1e88ba8cc36e996dc8edf26dcd0859bd3319db443` |
| 2 | Deploy FlashGuess v2 | `0x6729b91a84470735b236adf9b75c026a5c303d00372975cb3e3c2ca1ddd0dcd7` |
| 3 | setAuthorized(FlashGuess v2, true) | `0xbb923958912b20f2c7bb56c1fe186f38e919e1e23819d1755036b2cbf02fce62` |
| 4 | Deploy QuestBadge v2.1 | `0xd6a56926337cbee9833f0cc245f160e44949318919683c3fe3d4a69e6bc704cf` |
| 5 | Deploy FlashGuess v2.1 | `0x8f9a7737db1dcf9c5131accf0d87dd93be601564162b91f917e95556f6165f1c` |
| 6 | setAuthorized(FlashGuess v2.1, true) | `0xfbe69e4561c2e1cdd4f8c52295b616cc701cf470957f83f11df5dcb7ed5bf169` |
| 7 | Mint WELCOME badge (v2.1 smoke test) | `0x2a7281c3d28bcde076aca7bffa031d2a20728b7d3865b8786fa03c8f5c677eba` |
| 4 | mint WELCOME badge (deployer) | `0x4ad83b17713d06b30e0b7ff1ecdf61b1fa1c79b41967dfed9561a26b0856f6cb` |

Smoke test: WELCOME token #1 minted by the deployer; `tokenURI(1)` decoded
off-chain — JSON contains `"image":"data:image/svg+xml;base64,..."`, SVG
decodes to a 320×320 `<svg>` with the `#0b0d12` background and the two stacked
GIWA-like curved bars.

The frontend (`frontend/src/lib/chains.ts`) points at the v2 addresses. The
old v1 addresses below remain on-chain but are no longer wired to the app;
badges minted on v1 stay there and are not migrated.

## Contract addresses (v1 — superseded)


| Contract | Address | Explorer |
|---|---|---|
| QuestBadge (SBT) | `0xd174db92d555c6483db830be3fb25304402cad05` | https://sepolia-explorer.giwa.io/address/0xd174db92d555c6483db830be3fb25304402cad05 |
| FlashGuess | `0x8656b28c3b2fae4f4bbb8f83fd927e560fb454dd` | https://sepolia-explorer.giwa.io/address/0x8656b28c3b2fae4f4bbb8f83fd927e560fb454dd |

Post-deploy wiring: `QuestBadge.setAuthorized(FlashGuess, true)` — the game contract can mint `FLASH_GUESS_WIN` badges at 3 wins.

## Transactions

| # | Action | Tx hash |
|---|---|---|
| 1 | Deploy QuestBadge | `0x79f2ae47fd222f4a8955d4afd63fbd19971c981be85fffb6c8efd35064c7ecd3` |
| 2 | Deploy FlashGuess | `0x213fff45bf223816d2da4fe69f0bb9db9b0cca3a090506e8f99bd93fb9fdcc23` |
| 3 | setAuthorized(FlashGuess, true) | `0xc7b540de07eb70f5657bf06ea28ed20e978e003fa73df953c1dd7b6ad8422d9d` |
| 4 | mint WELCOME badge (deployer) | `0xc7a743f51fe65a91529b6cc62535a3dd6d4d967087d5d6d0fb7e142b0dd341ca` |
| 5 | Round 1 openRound (secret 77 commit) | `0x0e11b8077b58d3f57145e17db6a59cd9c39043cb3d0285c7445438b0ea60e747` |
| 6 | Round 1 guess(77) | `0x280a4aa8da00ef5f86bed9dddd2f834e822cbb347b0834dbc9c67c3656074903` |
| 7 | Round 1 revealRound → win #1 | `0x580ae478bea3add5288cc0edb82851331c6fb71bf8f14c9a92dafc08e8a92571` |
| 8 | Round 2 openRound | `0xedbd313877ca2f3858c0dfe79bbf6b002cc9a6e085dd3963d9f8dd747fb9c0db` |
| 9 | Round 2 guess(77) | `0xe8beb5369c520fabc97fb571e800d2c5bcebcd7b6e52ad8b8443dc5da388fdf3` |
| 10 | Round 2 revealRound → win #2 | `0xd0fcba37e582457d3ef3deed40c4a5a48c99013962e27006bfd9bfa000bbea8a` |
| 11 | Round 3 openRound | (see broadcast log, round 3) |
| 12 | Round 3 guess(77) | `0x0d7a29b3a909c3a09f51eeaa4a3367c0206aa524882f3c8faf5b927b29bb9d39` |
| 13 | Round 3 revealRound → win #3 → **badge minted** | `0x5e13a5880e7c55d8a8fcc280d7c94c71b23c435daa8b1cf4a6bcd3c4dee0b025` |

## Gas accounting

- Wallet balance before: `0.05 ETH` (50000000000000000 wei)
- Wallet balance after all deployments + smoke tests: `0.049995116700538855 ETH`
- **Total spent: ~0.0000049 ETH** — far under the 0.05 ETH budget. Per-tx gas prices on GIWA Sepolia are ~0.000001 gwei-scale (base fee 0x12c wei); each interaction cost fractions of a cent equivalent.

## On-chain smoke test results (verified via `cast call`)

- `QuestBadge.name()` → "Giwa Quest Badge" ✓
- `QuestBadge.hasBadge(deployer, WELCOME)` → true; `balanceOf` → 1 ✓
- `tokenURI(1)` → on-chain base64 JSON `{"name":"Giwa Quest Badge: WELCOME", ...}` ✓
- `tokenURI(2)` → `{"name":"Giwa Quest Badge: FLASH_GUESS_WIN", ...}` ✓
- `FlashGuess.isWinner(1, deployer)` → true ✓
- `FlashGuess.wins(deployer)` → 3 ✓
- `QuestBadge.hasBadge(deployer, FLASH_GUESS_WIN)` → true (minted automatically by FlashGuess at 3rd win) ✓
- `balanceOf(deployer)` → 2 badges (WELCOME + FLASH_GUESS_WIN) ✓
- Soulbound check (local unit tests + override reverts): `transferFrom`, `safeTransferFrom`, `approve`, `setApprovalForAll` all revert with `Soulbound()` ✓

## Source verification status

`forge verify-contract` against the Blockscout verifier URL (`https://sepolia-explorer.giwa.io/api`) is **currently blocked by Cloudflare** ("Sorry, you have been blocked") on the explorer's API endpoint — both during `forge script --verify` and standalone `forge verify-contract`. This is an upstream/explorer-side block, not a compilation or submission-format error. The full source is in this repo; verification can be retried later or done manually via the explorer UI. Per task instructions this was attempted once per path and not looped.

## Reproduce / re-run

```bash
forge install
forge test
forge script script/Deploy.s.sol \
  --keystore ~/.foundry/keystores/giwa-deployer \
  --rpc-url https://sepolia-rpc.giwa.io \
  --chain 91342 --broadcast
```

## v2.1 — premium badge SVG art redeploy (2026-12-06)

QuestBadge art upgraded in-contract: official Giwa wing mark (from public/giwa-icon.svg), gradient defs, glow filter, per-quest motifs (welcome waves / gold flash bolt / explorer compass), label plate + "GIWA SEPOLIA - 91342" caption baked into the base64 tokenURI SVG.

- QuestBadge: 0xF7D5534228cc43D3B5c51C9a6447606bcD7b5723
- FlashGuess: 0x0f484c4B8A7A0303219D0388a6eeB044fC294810 (authorized=true verified on-chain)
- On-chain smoke test: WELCOME badge minted to operator (tx 0x2a7281c3d28bcde076aca7bffa031d2a20728b7d3865b8786fa03c8f5c677eba, tokenId 1); tokenURI fetched live via cast, decoded SVG contains Giwa wing paths + glow filter.
- Tests: forge test — 33 passed, 0 failed.
- Frontend addresses updated (chains.ts, Footer.tsx, about page); build clean; deployed to https://giwa-sbt.vercel.app via CLI.
- Badge SVG preview: badge_preview_v21.svg (glow filter stripped for static preview only — on-chain URI retains it).

## v2.1 — Premium on-chain badge art (6 Dec 2026)

- QuestBadge upgraded with official Giwa wing mark, gradients + glow, per-quest motifs (welcome waves / gold bolt / compass), label plate and `GIWA SEPOLIA - 91342` caption in the base64 SVG `tokenURI`.
- Frontend live at https://giwa-sbt.vercel.app with the v2.1 addresses.
- On-chain smoke test: WELCOME badge minted to deployer, token 1, tx `0x2a7281c3d28bcde076aca7bffa031d2a20728b7d3865b8786fa03c8f5c677eba`; tokenURI(1) decoded on RPC — SVG contains the official Giwa wing paths + glow filter.
