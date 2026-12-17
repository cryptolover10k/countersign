# Countersign — escrow that can prove why it refused to pay

Mainnet deployment link: https://gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2
Mainnet realm or package path: gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2
Mainnet deploy tx: CHweMifjCgVnedJ3TzNkp00oNL9QGMlKSraGv7qdj98= (height 2354998, 17 December 2026)
Testnet (Onyx) realm: https://onyx.testnets.gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2

**Live:** [countersign.govmind.xyz](https://countersign.govmind.xyz) · **Mainnet realm:** [gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2](https://gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2) · **Testnet realm:** [gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2](https://onyx.testnets.gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2) · **Source:** [github.com/cryptolover10k/countersign](https://github.com/cryptolover10k/countersign) · **Demo video:** [Countersign — Escrow That Can Prove Why It Refused to Pay](https://countersign.govmind.xyz/docs/evidence/demo-video.mp4)

## The problem

Escrow is supposed to protect both sides of a deal. But when the documents disagree, most escrow just doesn't pay, and nobody can prove why. The buyer says the work wasn't delivered as agreed; the seller says it was. There is no record of what was compared, what differed, or by how much — so the dispute is a shouting match, not an audit.

## How it works

Countersign is a Gno.land realm, live on mainnet and the Onyx testnet with the same v2 code. A buyer opens a deal, locks GNOT, and submits the SHA-256 hash of their document. The seller then submits the hash of the document they delivered through `Release`; payment releases only when it matches the buyer's hash exactly.

If the hashes differ, the refusal is **recorded on chain**: the seller's hash and the first differing character position of the two fingerprints are stored in the deal's state, and the deal stays open for a corrected hash. That position proves the fingerprints differ and leaves a permanent, public record of why it didn't pay; it does not locate the change in the document, because changing one byte anywhere in a document scrambles the whole SHA-256 fingerprint. (The realm's own strings say "byte"; the number is a hex character index. I quote the realm exactly and say "character" in my own words.) If no match ever comes, the buyer can refund after expiry — expiry is a block height, never a timestamp.

Four methods, nothing else: `Open`, `Release`, `Refund`, `Render`. `Render` is public Markdown, so anyone can read any deal without a wallet or a client.

One honest design note: the first version made a refused `Release` panic after writing the refusal to state. I proved on chain that a failed transaction reverts those writes — the refusal vanished. So `Release` now **returns** the refusal (`"hashes differ at byte N"`) instead of erroring, and the refusal persists. The failed attempt is documented in the evidence file.

## Live proof

The mainnet deployment above is real (deploy tx at the top). Every deal claim below is a real transaction on the Onyx testnet (chain `onyx-1`); mainnet deployment and deal evidence is in [docs/evidence/mainnet.md](https://github.com/cryptolover10k/countersign/blob/main/docs/evidence/mainnet.md):

| Deal | Amount | State | Proof |
|---|---|---|---|
| 1 | 5 GNOT | Released — first refused (fingerprints differ from character 28), then released with the matching hash | Open `uOXKW6EAUFmyz8Gt+4lJO2Zpgi81A1l4FwxmkOia9v0=` @1793047 · Refusal `2uWw/ARaV34cVh6Y83eutSqCbMvSOmyrIr9l2DJz3Is=` @1793055 · Release `UOygsmhQUZVvBVjJb5DU3tyizqmIFVHG7km+H4lsrOE=` @1793059 |
| 2 | 5 GNOT | Refused — fingerprints differ from character 10, standing refused | Open `HZ8deQy+JPDNcdHQ7O9y/ZcY8QVYOTM5wtpHK2bmJnA=` @1793049 · Refusal `+9Hh3nnNcxWtZ7tvHKa5KQ26+b7zfL8qyoMwiPZWH8M=` @1793056 |
| 3 | 5 GNOT | Awaiting | Open `21lxWg3CTJeZVMfW4ALpdiMZE/W+joHKfwv2srDR66I=` @1793050 |
| 4 | 1 GNOT | Refunded after expiry | Open `y1au/uBhR6zT0v3G/GJjokd1LlpTuYqpVjZ9RYd6LSo=` @1793052 · Refund `fvMsuZyhrRWKjUhg4h5zYAzIeSuffpEhPxXQciNCmUA=` @1793075 |

Seller received 15 GNOT in total (5 from the v0 prototype + 5 from v1 + 5 from v2). Full evidence — hashes, balances, verify commands — in [docs/evidence/m4-testnet.md](https://github.com/cryptolover10k/countersign/blob/main/docs/evidence/m4-testnet.md).

![Refusal recorded on chain](https://raw.githubusercontent.com/cryptolover10k/countersign/main/docs/evidence/refusal.png)

## Key features

- **Refusals you can audit.** A refused release stores the seller hash and the first differing character position of the two fingerprints on chain, and `Render` shows it. No silent failure.
- **Hash comparison a human can read.** The web viewer compares the two 64-character hashes in groups of 8 hex characters, underlines the first differing group, and says how much matched ("first 10 of 64 hex characters match").
- **Refund after expiry, by block height.** No clocks, no oracles — expiry is `ChainHeight`.
- **Read-only viewer, no wallet.** The site at [countersign.govmind.xyz/app](https://countersign.govmind.xyz/app/) reads live chain state — mainnet by default, with an Onyx testnet toggle — and gives copy-paste `gnokey` commands for every action. It never holds keys or funds.
- **Reproducible from scratch.** `bash scripts/demo.sh` runs the whole flow on a local chain — deploy, open, release, refuse, refund — and prints every transaction hash.

## Tech stack

- **Gno v1.8.1** realm (Gno.land mainnet, chain `gnoland-1`, and Onyx testnet, chain `onyx-1`, same v2 code and path); four methods plus a `firstDiff` helper; 23/23 Gno tests passing.
- **Web viewer:** vanilla JavaScript (ES modules, no dependencies), reading the mainnet and Onyx RPCs directly (`abci_query` `vm/qrender`); HashCompare logic unit-tested (7/7).
- **Site:** static, hosted on Vercel at countersign.govmind.xyz.
- **Demo video:** 80 seconds, recorded from the live app, captions burned in, original ambient music.

## Limitations, stated plainly

- The buyer's hash is public, so `Release` proves the seller *submitted* the agreed fingerprint, not that they *hold* the document. Countersign certifies agreement on one exact document; it does not verify delivery. v3 fixes this with a hash-of-hash commitment.
- In v2 the seller submits their own document hash through `Release` and claims payment on a match; the buyer opens the deal and refunds after expiry if nothing is delivered.
- The realm's gnoweb sub-paths (deal pages and /docs) return 404 in a browser on Onyx; deal detail is read via `qrender` or the viewer.
- Live on mainnet and the Onyx testnet. Mainnet amounts are real GNOT; I would not put serious money through a hackathon realm.
