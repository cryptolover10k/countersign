# Countersign — escrow that can prove why it refused to pay

**Live:** [countersign.govmind.xyz](https://countersign.govmind.xyz) · **Realm:** [gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2](https://onyx.testnets.gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2) · **Source:** [github.com/cryptolover10k/countersign](https://github.com/cryptolover10k/countersign) · **Demo video:** [Countersign — Escrow That Can Prove Why It Refused to Pay](https://youtu.be/WR6eVrMbeI0)

## The problem

Escrow is supposed to protect both sides of a deal. But when the documents disagree, most escrow just doesn't pay, and nobody can prove why. The buyer says the work wasn't delivered as agreed; the seller says it was. There is no record of what was compared, what differed, or by how much — so the dispute is a shouting match, not an audit.

## How it works

Countersign is a Gno.land realm on the Onyx testnet. A buyer opens a deal, locks GNOT, and submits the SHA-256 hash of their document. The seller then submits the hash of the document they delivered through `Release`; payment releases only when it is byte-identical to the buyer's hash.

If the hashes differ, the refusal is **recorded on chain**: the seller's hash and the first differing byte are stored in the deal's state, and the deal stays open for a corrected hash. If no match ever comes, the buyer can refund after expiry — expiry is a block height, never a timestamp.

Four methods, nothing else: `Open`, `Release`, `Refund`, `Render`. `Render` is public Markdown, so anyone can read any deal without a wallet or a client.

One honest design note: the first version made a refused `Release` panic after writing the refusal to state. We proved on chain that a failed transaction reverts those writes — the refusal vanished. So `Release` now **returns** the refusal (`"hashes differ at byte N"`) instead of erroring, and the refusal persists. The failed attempt is documented in the evidence file.

## Live proof

Every claim below is a real transaction on Onyx testnet (chain `onyx-1`):

| Deal | Amount | State | Proof |
|---|---|---|---|
| 1 | 5 GNOT | Released — first refused at byte 28, then released with the matching hash | Open `uOXKW6EAUFmyz8Gt+4lJO2Zpgi81A1l4FwxmkOia9v0=` @1793047 · Refusal `2uWw/ARaV34cVh6Y83eutSqCbMvSOmyrIr9l2DJz3Is=` @1793055 · Release `UOygsmhQUZVvBVjJb5DU3tyizqmIFVHG7km+H4lsrOE=` @1793059 |
| 2 | 5 GNOT | Refused at byte 10, standing refused | Open `HZ8deQy+JPDNcdHQ7O9y/ZcY8QVYOTM5wtpHK2bmJnA=` @1793049 · Refusal `+9Hh3nnNcxWtZ7tvHKa5KQ26+b7zfL8qyoMwiPZWH8M=` @1793056 |
| 3 | 5 GNOT | Awaiting | Open `21lxWg3CTJeZVMfW4ALpdiMZE/W+joHKfwv2srDR66I=` @1793050 |
| 4 | 1 GNOT | Refunded after expiry | Open `y1au/uBhR6zT0v3G/GJjokd1LlpTuYqpVjZ9RYd6LSo=` @1793052 · Refund `fvMsuZyhrRWKjUhg4h5zYAzIeSuffpEhPxXQciNCmUA=` @1793075 |

Seller received 15 GNOT in total (5 from the v0 prototype + 5 from v1 + 5 from v2). Full evidence — hashes, balances, verify commands — in [docs/evidence/m4-testnet.md](https://github.com/cryptolover10k/countersign/blob/main/docs/evidence/m4-testnet.md).

![Refusal recorded on chain](https://raw.githubusercontent.com/cryptolover10k/countersign/main/docs/evidence/refusal.png)

## Key features

- **Refusals you can audit.** A refused release stores the seller hash and the first differing byte on chain, and `Render` shows it. No silent failure.
- **Hash comparison a human can read.** The web viewer compares the two 64-character hashes in 4-byte groups, underlines the first differing group, and says how many bytes matched ("10 of 64 bytes identical").
- **Refund after expiry, by block height.** No clocks, no oracles — expiry is `ChainHeight`.
- **Read-only viewer, no wallet.** The site at [countersign.govmind.xyz/app](https://countersign.govmind.xyz/app/) reads live chain state and gives copy-paste `gnokey` commands for every action. It never holds keys or funds.
- **Reproducible from scratch.** `bash scripts/demo.sh` runs the whole flow on a local chain — deploy, open, release, refuse, refund — and prints every transaction hash.

## Tech stack

- **Gno v1.8.1** realm (Gno.land, Onyx testnet, chain `onyx-1`); four methods plus a `firstDiff` helper; 23/23 Gno tests passing.
- **Web viewer:** vanilla JavaScript (ES modules, no dependencies), reading the Onyx RPC directly (`abci_query` `vm/qrender`); HashCompare logic unit-tested (7/7).
- **Site:** static, hosted on Vercel at countersign.govmind.xyz.
- **Demo video:** 80 seconds, recorded from the live app, captions burned in, original ambient music.

## Limitations, stated plainly

- In v2 the seller submits their own document hash through `Release` and claims payment on a match; the buyer opens the deal and refunds after expiry if nothing is delivered.
- The realm's gnoweb sub-paths (deal pages and /docs) return 404 in a browser; deal detail is read via `qrender` or the viewer.
- Testnet only. Amounts are GNOT on Onyx; no mainnet funds exist.
