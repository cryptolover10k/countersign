![Countersign logo](assets/logo.png)

# Countersign

**Escrow that pays when the documents agree — and proves why it refused when they don't.**

Live on Gno.land mainnet: [gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2](https://gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2) — deploy tx `CHweMifjCgVnedJ3TzNkp00oNL9QGMlKSraGv7qdj98=` @2354998, 17 December 2026 (evidence: [docs/evidence/mainnet.md](docs/evidence/mainnet.md)). The same v2 code is also live on the Onyx testnet: [gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2](https://onyx.testnets.gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2).

## How it works

A buyer opens a deal, locks funds, and submits the SHA-256 hash of their document. The seller then submits the hash of the document they delivered through `Release`; payment is released only if it matches the buyer's hash exactly. If the hashes differ, nothing moves — and the refusal is recorded on chain with both fingerprints and the first character where they differ. That position proves the fingerprints differ and leaves a permanent, public record of why it didn't pay; it does not locate the change in the document, because changing one byte anywhere in a document scrambles the whole SHA-256 fingerprint. If no match ever comes, the buyer can refund after expiry.

![The live realm page: deal 2 shows "Refused at byte 10", deal 1 Released, deal 3 Awaiting, deal 4 Refunded](docs/evidence/refusal.png)

The screenshot above is the live realm page. The refusal, as the realm itself renders it (`/deal/2`):

```text
**Status:** Refused at byte 10

**Refused.** The documents differ at byte 10.

Buyer and seller are identical for the first 10 bytes, then diverge. No release
is possible for this pair.
```

One wording note, because precision matters here: the realm's own strings say "byte", but the number is the index of the first differing hex character in the two 64-character SHA-256 fingerprints. That position proves the fingerprints differ and leaves an auditable record; it does not locate the change in the document — changing one byte anywhere in a document scrambles the whole fingerprint. I quote the realm's exact strings when showing chain output, and say "character" in my own words. A future v3 will fix the realm strings too.

That text is the realm's `Render` output, read back from chain with:

```bash
gnokey query vm/qrender \
  -data "gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2:/deal/2" \
  -remote https://rpc.onyx.testnets.gno.land:443
```

## Live deals (Onyx testnet)

The four deals below are on the Onyx testnet. The mainnet realm was deployed on 17 December 2026 (deploy tx at the top of this README); its deployment and deals are recorded in [docs/evidence/mainnet.md](docs/evidence/mainnet.md).

| Deal | Amount | State | Proof |
|------|--------|-------|-------|
| 1 | 5 GNOT | Released — first refused (fingerprints differ from character 28), then paid | Refusal `2uWw/ARaV34cVh6Y83eutSqCbMvSOmyrIr9l2DJz3Is=` (@1793055); release `UOygsmhQUZVvBVjJb5DU3tyizqmIFVHG7km+H4lsrOE=` (@1793059) |
| 2 | 5 GNOT | Refused — fingerprints differ from character 10 (standing) | `+9Hh3nnNcxWtZ7tvHKa5KQ26+b7zfL8qyoMwiPZWH8M=` (@1793056) |
| 3 | 5 GNOT | Awaiting | Open `21lxWg3CTJeZVMfW4ALpdiMZE/W+joHKfwv2srDR66I=` (@1793050) |
| 4 | 1 GNOT | Refunded after expiry | `fvMsuZyhrRWKjUhg4h5zYAzIeSuffpEhPxXQciNCmUA=` (@1793075) |

Full evidence, including balances and how to verify, is in [docs/evidence/m4-testnet.md](docs/evidence/m4-testnet.md). The seller's balance was verified at 11,981,400 ugnot after the v2 release (10,000,000 from the v0+v1 releases, plus 5 GNOT, minus gas on the three seller-signed `Release` calls).

## How to test it

The site itself is read-only — there is no wallet button, so you cannot transact from the browser. That is deliberate: the brief's own cut rule is a working read-only viewer plus copy-paste `gnokey` commands instead of a broken write path. Here is how to verify the build, fastest first:

1. **Read the live state, no setup.** Open the [mainnet realm](https://gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2), the [Onyx testnet realm](https://onyx.testnets.gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2), or the [viewer](https://countersign.govmind.xyz/app/) — it reads mainnet by default, with an Onyx toggle for the testnet deals below. Or read one testnet deal straight from the RPC:
   ```bash
   gnokey query vm/qrender \
     -data "gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2:/deal/2" \
     -remote https://rpc.onyx.testnets.gno.land:443
   ```
   Deal 2 is refused — the fingerprints differ from character 10 — with the seller hash beside the buyer's.
2. **Run the whole flow from scratch, one command, no faucet.** `bash scripts/demo.sh` starts a local chain, deploys the realm, opens three deals, releases one, refuses one (fingerprints differing from character 28), and reads Render back. It exits 0 and prints every transaction hash.
3. **Run the tests.** `gno test ./...` in `realm/countersign` — 23 tests, all passing. `node --test app/hashcompare.test.mjs` — 7 tests.
4. **Transact yourself.** On testnet, fund a key at [faucet.gno.land](https://faucet.gno.land), then use the copy-paste `gnokey` commands in "The four methods" below (Open, Release, Refund) against the live package. The viewer generates the same commands for mainnet (`gnoland-1`) when mainnet is selected — those spend real GNOT, so check the amount before signing.

## Demo video

[Watch the 80-second demo](https://countersign.govmind.xyz/docs/evidence/demo-video.mp4) (captions: [demo-video.srt](docs/evidence/demo-video.srt); the video file is also in the repo at `docs/evidence/demo-video.mp4`, but GitHub serves it as a download, not a playable video — use the site link to watch it) — recorded from the live viewer on the Onyx testnet at 1920x1080, with burned-in captions and a quiet original ambient bed. No stills, no mockups: the deal list scrolling, the open-a-deal form hashing a document in the browser, the deal-2 comparison with the mismatch, fingerprints differing from character 10 (the longest beat), the deal-1 match and receipt, the real `gnokey` calls and their real outputs, and the refund receipt. Narration is a synthetic voice; transaction hashes are shown on screen, not read aloud. The video replays transactions that already happened on chain (deal 1's release, deal 2's refusal) through the live viewer and the real terminal outputs — no new transaction is submitted on camera, and the open-a-deal form uses a fictional document. Built from the recorded frames, narration and manifest in `docs/evidence/video-v2/` (`manifest.json` + `render_demo.py` reproduce it); the full description, including limitations, is in `docs/evidence/video-v2/delivery/Description.txt`.

## Web app — read-only viewer

The viewer lives at [`app/`](app/) (deployed with the site). It reads the live deals straight from the chain — `abci_query` / `vm/qrender` against the public RPC, no wallet, no login. It defaults to mainnet (`gnoland-1`) with an Onyx testnet toggle; on Onyx it falls back to a labelled snapshot of the real testnet deals (Dec 12, 2026) if the RPC is unreachable. The snapshot is never shown as mainnet data.

- **Deal list** — every deal with amount, status chip, and expiry countdown.
- **Deal detail** — the fingerprint comparison: both hashes in groups of 8 hex characters, the first differing group underlined, and the count in words ("first 10 of 64 hex characters match"). Deal 1 also shows its refusal history: first refused with the fingerprints differing from character 28, then released with the corrected document.
- **Open a deal** — drop a document, its SHA-256 is computed in the browser (the file never leaves the machine), pick an expiry, and the viewer gives you the `gnokey` command to open the deal.
- **Receipt** — amount, counterparty, both hashes, block height, and transaction hash, with "Settled. This deal is closed."

Signing happens in the terminal, not in the browser: there is no Adena integration, by the build brief's own cut rule — a working read-only viewer plus copy-paste `gnokey` commands beats a broken write path. The comparison logic is unit-tested independently of the realm: `node --test app/hashcompare.test.mjs` — 7 tests, all passing.

## The four methods

Package: `gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2` — the same path on mainnet (chain `gnoland-1`) and the Onyx testnet (chain `onyx-1`); the examples below use testnet. Money is 6-decimal `ugnot`; expiry is block height, never timestamps.

### `Open` — lock funds and submit the buyer's hash

```bash
gnokey maketx call KEY -pkgpath gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2 \
  -func Open -args "g1seller" -args "<64 lowercase hex>" -args "86400" \
  -send "5000000ugnot" -gas-fee 1000000ugnot -gas-wanted 5000000 \
  -broadcast -chainid onyx-1
```

Validates the hash (64 lowercase hex), the expiry (1–2,592,000 blocks), and that funds are attached. The buyer is the caller; the seller cannot be the buyer.

### `Release` — pay the seller, or record a refusal

```bash
gnokey maketx call KEY -pkgpath gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2 \
  -func Release -args "1" -args "<64 lowercase hex>" \
  -gas-fee 1000000ugnot -gas-wanted 5000000 \
  -broadcast -chainid onyx-1
```

Only the seller can release — the seller submits their hash and claims payment on a match. On an exact match it pays the seller and returns `"released"`. On a mismatch it records the seller hash and the first differing character position of the two fingerprints on the deal, emits `ReleaseRefused`, and returns `"hashes differ at byte N"` (the realm's string says "byte"; N is a hex character index — see the wording note above). The transaction succeeds, so the refusal is on chain and visible in `Render`.

Why a return value and not an error: the first version of this realm recorded the refusal and then panicked. That passed `gno test`, but on Onyx a failed transaction has its writes reverted — the refused release left the deal untouched (`Awaiting`, seller hash "not submitted"). A transaction that fails cannot record why it failed, so the refusal is now an ordinary successful transaction. The superseded deployment and the on-chain proof are documented in [docs/evidence/m4-testnet.md](docs/evidence/m4-testnet.md).

### `Refund` — return the funds after expiry

```bash
gnokey maketx call KEY -pkgpath gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2 \
  -func Refund -args "1" \
  -gas-fee 1000000ugnot -gas-wanted 5000000 \
  -broadcast -chainid onyx-1
```

Only the buyer, only after the expiry height has passed, only on a deal that is not already released or refunded.

### `Render` — read the realm, no wallet needed

```bash
gnokey query vm/qrender \
  -data "gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2:/" \
  -remote https://rpc.onyx.testnets.gno.land:443
```

`/` lists the deals, `/deal/<id>` shows one deal with both hashes, `/docs` is the method reference. Everything is public.

## Development

```bash
gno test ./...   # 23 tests: firstDiff, Open, Release, Refund, Render
gno fmt -diff .
gno lint ./...
```

Requires Gno v1.8.1. Note the brief's `std.*` APIs do not exist in v1.8.1 — the realm uses `chain/banker`, `chain/runtime`, `chain/runtime/unsafe`, and `chain.Emit` instead.

Deploying takes ~43M gas (`-gas-wanted 50000000`); the 5M in the getting-started docs fails. A fresh package takes ~2 minutes to become queryable after the deploy transaction. Packages are immutable at a path: a fix means a new path, which is why this deployment is `/v2` (v1 had the buyer submit both hashes; v2 is seller-called).

`scripts/demo.sh` reproduces the live-deal flow from scratch against a funded key.

## Limitations

- The buyer's hash is public, so `Release` proves the seller *submitted* the agreed fingerprint, not that they *hold* the document. Countersign certifies agreement on one exact document; it does not verify delivery. v3 fixes this with a hash-of-hash commitment.
- Live on mainnet and the Onyx testnet with the same v2 code. Mainnet amounts are real GNOT; nothing here is financial advice, and I would not put serious money through a hackathon realm.
- No partial or milestone release, no disputes, no arbitration, no admin.
- One currency (`ugnot`). The viewer is read-only on both networks; signing happens in your terminal.
- Gnoweb on Onyx serves the realm home page; its sub-paths (`/deal/<id>`, `/docs`) currently return "Package not found" in a browser — read those through `qrender` as shown above until that is fixed upstream.
- A refused deal can be retried by the seller with a different hash, or refunded by the buyer after expiry. There is no way to close a refused deal early.

## License

MIT. See [LICENSE](LICENSE).
