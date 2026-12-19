![Countersign logo](assets/logo.png)

# Countersign

[![hackathon](https://img.shields.io/badge/Gnome%20Tavern-Hackathon-5b4a8a)](#for-the-judges)
[![mainnet](https://img.shields.io/badge/-LIVE%20ON%20MAINNET-1f7a4d)](#on-mainnet-now)
[![tests](https://img.shields.io/badge/gno%20tests-23%20passing-1f7a4d)](#run-it-yourself)
[![viewer tests](https://img.shields.io/badge/viewer%20tests-7%20passing-1f7a4d)](#web-app--read-only-viewer)
[![license](https://img.shields.io/badge/license-MIT-141413)](LICENSE)

**Escrow that pays when the documents agree — and proves why it refused when they don't.**

Live on Gno.land mainnet: [gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2](https://gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2) — deploy tx `CHweMifjCgVnedJ3TzNkp00oNL9QGMlKSraGv7qdj98=` @2354998, 17 December 2026 (evidence: [docs/evidence/mainnet.md](docs/evidence/mainnet.md)). The same v2 code is also live on the Onyx testnet: [gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2](https://onyx.testnets.gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2).

A buyer locks GNOT against the SHA-256 fingerprint of a document. The seller submits their own fingerprint
through `Release` and is paid only on an exact match. On a mismatch, nothing moves — and the refusal itself is
recorded on chain, with both fingerprints and the first character where they differ. Most escrow can tell you it
didn't pay. Countersign leaves a permanent public record of why.

> **In plain English.** You agree to pay for a document — a report, a design, a dataset. You lock the money in
> Countersign against the document's fingerprint. The seller delivers and submits the fingerprint of what they
> delivered. If the two fingerprints are identical, the seller is paid in the same transaction. If they differ,
> the money stays locked, and anyone can read both fingerprints and the exact character where they start to
> differ, forever. If no match ever comes, you take your money back after expiry. No admin, no arbitrator, no
> trusted third party holding the funds.

**[Demo video](https://countersign.govmind.xyz/docs/evidence/demo-video.mp4)** · **[Site](https://countersign.govmind.xyz)** · **[Viewer](https://countersign.govmind.xyz/app/)** · **[DoraHacks build](https://dorahacks.io/build/54382)** · **[Mainnet realm](https://gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2)** · [Mainnet evidence](docs/evidence/mainnet.md) · [Testnet evidence](docs/evidence/m4-testnet.md)

### What only Countersign does

- **The refusal is a first-class on-chain record, not an error message.** A refused `Release` is a successful
  transaction that stores the seller's fingerprint and the first differing character position on the deal, emits
  `ReleaseRefused`, and renders publicly. I proved on chain that the obvious design — record the refusal, then
  panic — cannot work: a failed transaction has its writes reverted, so it cannot record why it failed
  ([finding 1](#what-the-evidence-shows)).
- **The seller claims payment by submitting their own fingerprint.** `Release` is seller-called. The seller has
  agency in the deal; the buyer cannot sit on a correct delivery, and the seller cannot be paid for a document
  whose fingerprint differs from the one agreed.
- **Four methods, nothing else.** `Open`, `Release`, `Refund`, `Render`. No admin, no pause, no disputes, no
  arbitration, no partial release, no second currency. The whole trust surface is one realm you can read in one
  sitting.
- **Expiry is block height, never timestamps.** A refund unlocks at a height anyone can verify, not a clock
  someone can argue about.
- **The same code runs on mainnet and testnet, and every number in this README re-reads from chain** with the
  commands in the evidence files — no keys needed.

### What the evidence shows

Each finding links to its data and to the check that re-reads it.

1. **A transaction that fails cannot record why it failed.** My first version (v0) recorded the refusal and then
   panicked. It passed `gno test`, but on Onyx the refused release (tx
   `xkrATjkopdMrQbKhefBJIdZC0cUNh3ILKdu9WkwrAsE=` @1752007) left the deal untouched — `Awaiting`, seller hash
   "not submitted" — because the chain reverts a failed transaction's writes. So the refusal is now an ordinary
   successful transaction that returns `"hashes differ at byte N"`. [docs/evidence/m4-testnet.md](docs/evidence/m4-testnet.md)
2. **Refused, then released, on mainnet.** Deal 1 (0.1 GNOT): opened @2355988, refused with the fingerprints
   differing from character 28 @2355993, then released on the correct fingerprint @2355999 — 0.1 GNOT paid to
   the seller in the same transaction that matched. [docs/evidence/mainnet.md](docs/evidence/mainnet.md)
3. **A standing refusal is permanent and public.** Mainnet deal 2 was refused at character 10 @2356010 and left
   standing; Onyx deal 2 has stood refused at character 10 since @1793056. Both fingerprints sit on chain for
   anyone to compare, with no expiry on the record itself.
4. **Refund works by height alone.** Onyx deal 4 (1 GNOT, expiry height 1793072) was refunded to the buyer
   @1793075, after expiry, by the buyer alone. No timestamp was consulted anywhere in the realm.
5. **All four deal states exist live.** Released, refused, awaiting and refunded are all readable on the Onyx
   realm right now, and released + refused on mainnet. The screenshot below is the live Onyx realm page, not a
   mockup.
6. **Mainnet deployment was simulated before it was broadcast, and the simulation was accurate to 20 gas.**
   Simulated 42,738,787; actual 42,738,767. Fee paid: 0.05 GNOT, no storage deposit taken. The package passed
   GPAS automatic checks and enabled at 2026-12-17T21:21:04Z. Stated plainly: I was not selected in either
   organizer GNOT batch, so I bought the mainnet GNOT myself. [docs/evidence/mainnet.md](docs/evidence/mainnet.md)
7. **The seller's balance reconciles to the ugnot.** After the Onyx v2 flow the seller held 11,981,400 ugnot:
   10,000,000 from the v0+v1 releases, plus the 5 GNOT v2 release, minus gas on the three seller-signed
   `Release` calls. [docs/evidence/m4-testnet.md](docs/evidence/m4-testnet.md)

### Every Gno.land feature it uses

| Gno.land feature | What Countersign does with it | Where |
|---|---|---|
| **Realm** (`gno.land/r/...`) | The whole escrow is one realm holding deal state and the locked `ugnot`; packages are immutable at a path, which is why fixes ship as `/v1`, `/v2` | [`realm/countersign/`](realm/countersign/) |
| **`Render`** | The realm renders its own public pages as Markdown: `/` lists deals, `/deal/<id>` shows both fingerprints and the refusal, `/docs` is the method reference. No frontend is trusted to tell the story | [`render.gno`](realm/countersign/render.gno) |
| **Banker** (`chain/banker`) | Pays the seller on a match and refunds the buyer after expiry, out of the realm's own balance | [`countersign.gno`](realm/countersign/countersign.gno) |
| **Attached coins** (`chain/runtime/unsafe` `OriginSend`) | `Open` takes the escrow amount from the coins attached to the call; no amount argument to lie about | `Open` in [`countersign.gno`](realm/countersign/countersign.gno) |
| **Block height** (`chain/runtime` `ChainHeight`) | Expiry and refund eligibility are heights, never timestamps | `Open`, `Refund` |
| **Events** (`chain.Emit`) | `DealOpened`, `ReleaseRefused`, `DealReleased`, `DealRefunded` — the refusal is an event, not just state | `countersign.gno` |
| **Caller checks** (`cur.Previous()`) | Only the seller can `Release`, only the buyer can `Refund`, only user calls can move money | `countersign.gno` |
| **`gno test`** | 23 realm tests: `firstDiff`, `Open` validation, wrong-caller releases, refusal persistence read back after a refused release, double release, refund before/after expiry, `Render` for every state | [`countersign_test.gno`](realm/countersign/countersign_test.gno) |
| **GPAS publication** | Mainnet package passed automatic checks and enabled 2026-12-17T21:21:04Z; until enabling, `qrender` returns "package not found" — the publication gate, not a failed deploy | [docs/evidence/mainnet.md](docs/evidence/mainnet.md) |
| **`vm/qrender` queries** | Anyone reads live state from public RPC with no wallet and no keys; the viewer is built on exactly this | [Check it yourself](#check-it-yourself-in-90-seconds) |

One build note: the brief's `std.*` APIs do not exist in Gno v1.8.1. The realm uses `chain/banker`,
`chain/runtime`, `chain/runtime/unsafe`, and `chain.Emit` instead.

### Measured

| What | Measured |
|---|---|
| Mainnet deploy | Gas used **42,738,767** (simulated 42,738,787 first); fee **0.05 GNOT**; no storage deposit |
| Mainnet proof deals | **2 deals, 5 transactions**, 0.1 GNOT each: refused at character 28 then released; refused at character 10 standing |
| Onyx testnet deals | **4 deals** covering released, refused, awaiting, refunded; 5/5/5/1 GNOT |
| Realm tests | **23 of 23** passing (`gno test`) |
| Viewer comparison tests | **7 of 7** passing (`node --test app/hashcompare.test.mjs`) |
| Methods | **4** (`Open`, `Release`, `Refund`, `Render`) — no fifth method |
| Seller balance after Onyx v2 flow | **11,981,400 ugnot**, reconciled to the ugnot in the evidence |
| Fresh package to queryable | **~2 minutes** on Onyx; on mainnet, GPAS enabling is the gate |

### Check it yourself in 90 seconds

No wallet, no keys, nothing to install beyond `gnokey` for step 2:

1. Open the **[viewer](https://countersign.govmind.xyz/app/)** — it reads mainnet by default. Deal 2 shows the
   standing refusal with both fingerprints; deal 1 shows refused-then-released. Toggle to Onyx for the four
   testnet deals.
2. Read the realm straight from mainnet RPC:

   ```bash
   gnokey query vm/qrender \
     -data "gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2:/deal/2" \
     -remote https://rpc.gno.land:443
   ```

   Deal 2 is refused — the fingerprints differ from character 10 — with the seller hash beside the buyer's.
3. Open the **[mainnet realm page](https://gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2)**
   and compare it with [docs/evidence/mainnet.md](docs/evidence/mainnet.md): every tx hash and height in this
   README is listed there with the command that re-reads it.

### For the judges

| Judged on | Where to see it |
|---|---|
| **Technical quality (40%)** | Four-method realm with refusal-as-successful-transaction design, proven necessary on chain ([finding 1](#what-the-evidence-shows)); seller-called `Release`; block-height expiry; 23/23 realm tests including refusal persistence read back after a refused release; identical code live on mainnet and Onyx; deploy simulated before broadcast, accurate to 20 gas |
| **User appeal (20%)** | [Viewer](https://countersign.govmind.xyz/app/) reading mainnet by default with an Onyx toggle: deal list, fingerprint comparison in groups of 8 hex characters with the first differing group underlined, in-browser document hashing (the file never leaves the machine), receipts with tx hashes. Signing is copy-paste `gnokey` commands the viewer generates — no broken wallet path |
| **Creativity (20%)** | Escrow whose refusal is the product: a permanent, public, character-level record of why payment didn't happen, rendered by the realm itself through `Render`. The mismatch is evidence, not an error |
| **Documentation / demo (20%)** | This README; [mainnet](docs/evidence/mainnet.md) and [testnet](docs/evidence/m4-testnet.md) evidence with every tx hash, height and verify command; [80-second demo video](https://countersign.govmind.xyz/docs/evidence/demo-video.mp4) recorded from the live viewer and real terminal outputs; limitations stated plainly below, including the ones I found myself |

## How it works

A buyer opens a deal, locks funds, and submits the SHA-256 hash of their document. The seller then submits the
hash of the document they delivered through `Release`; payment is released only if it matches the buyer's hash
exactly. If the hashes differ, nothing moves — and the refusal is recorded on chain with both fingerprints and
the first character where they differ. That position proves the fingerprints differ and leaves a permanent,
public record of why it didn't pay; it does not locate the change in the document, because changing one byte
anywhere in a document scrambles the whole SHA-256 fingerprint. If no match ever comes, the buyer can refund
after expiry. A refused deal can be retried by the seller with a different hash.

![The live realm page: deal 2 shows "Refused at byte 10", deal 1 Released, deal 3 Awaiting, deal 4 Refunded](docs/evidence/refusal.png)

The screenshot above is the live Onyx realm page. The refusal, as the realm itself renders it (`/deal/2`):

```text
**Status:** Refused at byte 10

**Refused.** The documents differ at byte 10.

Buyer and seller are identical for the first 10 bytes, then diverge. No release
is possible for this pair.
```

One wording note, because precision matters here: the realm's own strings say "byte", but the number is the
index of the first differing hex character in the two 64-character SHA-256 fingerprints. That position proves
the fingerprints differ and leaves an auditable record; it does not locate the change in the document — changing
one byte anywhere in a document scrambles the whole fingerprint. I quote the realm's exact strings when showing
chain output, and say "character" in my own words. The deployed code is immutable, so a future v3 will fix the
realm strings too.

## On mainnet now

Deployed 17 December 2026, identical v2 code, same package path as Onyx; only the chain differs. Deploy tx
`CHweMifjCgVnedJ3TzNkp00oNL9QGMlKSraGv7qdj98=` @2354998, gas used 42,738,767, fee 0.05 GNOT, GPAS passed and
enabled 2026-12-17T21:21:04Z. Two 0.1 GNOT proof deals followed the same night:

| Deal | Amount | State | Proof |
|------|--------|-------|-------|
| 1 | 0.1 GNOT | Released — first refused (fingerprints differ from character 28), then paid | Refusal `10vrulVItVmZuXxYey6eFGp7wzy8XVOr+QcxY4g3djs=` (@2355993); release `8UEdRc60iZrUnDM/DCHYA4gRSDLza7v1VsCGbmfPpsA=` (@2355999) |
| 2 | 0.1 GNOT | Refused — fingerprints differ from character 10 (standing) | `l4SRC5j4Jdnhs7ZgwBnwKsclSSsbhwZKpzieBiCx6Tc=` (@2356010) |

Full evidence — fingerprints, balances, funding note, verify commands — is in
[docs/evidence/mainnet.md](docs/evidence/mainnet.md).

## On the Onyx testnet

The four deals below are on the Onyx testnet (`onyx-1`), same package path, deploy tx
`m4QMoWUDYNvRtlt3cQ3GNsoTWUA/pYH9RscoiP8DIyY=` @1793008, gas used 42,732,093:

| Deal | Amount | State | Proof |
|------|--------|-------|-------|
| 1 | 5 GNOT | Released — first refused (fingerprints differ from character 28), then paid | Refusal `2uWw/ARaV34cVh6Y83eutSqCbMvSOmyrIr9l2DJz3Is=` (@1793055); release `UOygsmhQUZVvBVjJb5DU3tyizqmIFVHG7km+H4lsrOE=` (@1793059) |
| 2 | 5 GNOT | Refused — fingerprints differ from character 10 (standing) | `+9Hh3nnNcxWtZ7tvHKa5KQ26+b7zfL8qyoMwiPZWH8M=` (@1793056) |
| 3 | 5 GNOT | Awaiting | Open `21lxWg3CTJeZVMfW4ALpdiMZE/W+joHKfwv2srDR66I=` (@1793050) |
| 4 | 1 GNOT | Refunded after expiry | `fvMsuZyhrRWKjUhg4h5zYAzIeSuffpEhPxXQciNCmUA=` (@1793075) |

Full evidence, including the superseded v0/v1 deployments and the panic-revert proof, is in
[docs/evidence/m4-testnet.md](docs/evidence/m4-testnet.md).

## The four methods

Package: `gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2` — the same path on mainnet (chain
`gnoland-1`) and the Onyx testnet (chain `onyx-1`); the examples below use testnet. Money is 6-decimal `ugnot`;
expiry is block height, never timestamps.

### `Open` — lock funds and submit the buyer's hash

```bash
gnokey maketx call KEY -pkgpath gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2 \
  -func Open -args "g1seller" -args "<64 lowercase hex>" -args "86400" \
  -send "5000000ugnot" -gas-fee 1000000ugnot -gas-wanted 5000000 \
  -broadcast -chainid onyx-1
```

Validates the hash (64 lowercase hex), the expiry (1–2,592,000 blocks), and that funds are attached. The buyer
is the caller; the seller cannot be the buyer.

### `Release` — pay the seller, or record a refusal

```bash
gnokey maketx call KEY -pkgpath gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2 \
  -func Release -args "1" -args "<64 lowercase hex>" \
  -gas-fee 1000000ugnot -gas-wanted 5000000 \
  -broadcast -chainid onyx-1
```

Only the seller can release — the seller submits their hash and claims payment on a match. On an exact match it
pays the seller and returns `"released"`. On a mismatch it records the seller hash and the first differing
character position of the two fingerprints on the deal, emits `ReleaseRefused`, and returns
`"hashes differ at byte N"` (the realm's string says "byte"; N is a hex character index — see the wording note
above). The transaction succeeds, so the refusal is on chain and visible in `Render`.

Why a return value and not an error: see [finding 1](#what-the-evidence-shows). A transaction that fails cannot
record why it failed.

### `Refund` — return the funds after expiry

```bash
gnokey maketx call KEY -pkgpath gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2 \
  -func Refund -args "1" \
  -gas-fee 1000000ugnot -gas-wanted 5000000 \
  -broadcast -chainid onyx-1
```

Only the buyer, only after the expiry height has passed, only on a deal that is not already released or
refunded.

### `Render` — read the realm, no wallet needed

```bash
gnokey query vm/qrender \
  -data "gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2:/" \
  -remote https://rpc.onyx.testnets.gno.land:443
```

`/` lists the deals, `/deal/<id>` shows one deal with both hashes, `/docs` is the method reference. Everything
is public.

## Web app — read-only viewer

The viewer lives at [`app/`](app/) (deployed with the site at
[countersign.govmind.xyz/app/](https://countersign.govmind.xyz/app/)). It reads the live deals straight from the
chain — `abci_query` / `vm/qrender` against the public RPC, no wallet, no login. It defaults to mainnet
(`gnoland-1`) with an Onyx testnet toggle; on Onyx it falls back to a labelled snapshot of the real testnet
deals (Dec 12, 2026) if the RPC is unreachable. The snapshot is never shown as mainnet data.

- **Deal list** — every deal with amount, status chip, and expiry countdown.
- **Deal detail** — the fingerprint comparison: both hashes in groups of 8 hex characters, the first differing
  group underlined, and the count in words ("first 10 of 64 hex characters match"). Deal 1 also shows its
  refusal history: first refused with the fingerprints differing from character 28, then released with the
  corrected document.
- **Open a deal** — drop a document, its SHA-256 is computed in the browser (the file never leaves the
  machine), pick an expiry, and the viewer gives you the `gnokey` command to open the deal.
- **Receipt** — amount, counterparty, both hashes, block height, and transaction hash, with "Settled. This
  deal is closed."

Signing happens in the terminal, not in the browser: there is no Adena integration, by the build brief's own
cut rule — a working read-only viewer plus copy-paste `gnokey` commands beats a broken write path. The
comparison logic is unit-tested independently of the realm: `node --test app/hashcompare.test.mjs` — 7 tests,
all passing.

## Demo video

[Watch the 80-second demo](https://countersign.govmind.xyz/docs/evidence/demo-video.mp4) (captions:
[demo-video.srt](docs/evidence/demo-video.srt); the video file is also in the repo at
`docs/evidence/demo-video.mp4`, but GitHub serves it as a download, not a playable video — use the site link to
watch it) — recorded from the live viewer on the Onyx testnet at 1920x1080, with burned-in captions and a quiet
original ambient bed. No stills, no mockups: the deal list scrolling, the open-a-deal form hashing a document
in the browser, the deal-2 comparison with the mismatch, fingerprints differing from character 10 (the longest
beat), the deal-1 match and receipt, the real `gnokey` calls and their real outputs, and the refund receipt.
Narration is a synthetic voice; transaction hashes are shown on screen, not read aloud. The video replays
transactions that already happened on chain (deal 1's release, deal 2's refusal) through the live viewer and the
real terminal outputs — no new transaction is submitted on camera, and the open-a-deal form uses a fictional
document. Built from the recorded frames, narration and manifest in `docs/evidence/video-v2/`
(`manifest.json` + `render_demo.py` reproduce it); the full description, including limitations, is in
`docs/evidence/video-v2/delivery/Description.txt`. Two honest notes: the burned-in captions still say "byte"
where my own wording now says "character", and the YouTube copy is the earlier v1-flow video — the site mp4
above is the current one.

## Run it yourself

Fastest first:

1. **Read the live state, no setup.** [90-second check](#check-it-yourself-in-90-seconds) above.
2. **Run the whole flow from scratch, one command, no faucet.** `bash scripts/demo.sh` starts a local chain,
   deploys the realm, opens three deals, releases one, refuses one (fingerprints differing from character 28),
   and reads Render back. It exits 0 and prints every transaction hash.
3. **Run the tests.**

   ```bash
   cd realm/countersign && gno test ./...   # 23 tests: firstDiff, Open, Release, Refund, Render
   node --test app/hashcompare.test.mjs     # 7 tests
   ```

   Requires Gno v1.8.1.
4. **Transact yourself.** On testnet, fund a key at [faucet.gno.land](https://faucet.gno.land), then use the
   copy-paste `gnokey` commands in "The four methods" above against the live package. The viewer generates the
   same commands for mainnet (`gnoland-1`) when mainnet is selected — those spend real GNOT, so check the
   amount before signing.

Deploying takes ~43M gas (`-gas-wanted 50000000`); the 5M in the getting-started docs fails. A fresh package
takes ~2 minutes to become queryable after the deploy transaction on testnet; on mainnet the GPAS enabling time
is the gate. Packages are immutable at a path: a fix means a new path, which is why this deployment is `/v2`
(v1 had the buyer submit both hashes; v2 is seller-called).

## Limitations, stated plainly

- **The buyer's hash is public, so `Release` proves the seller *submitted* the agreed fingerprint, not that
  they *hold* the document.** A seller could copy the buyer's public hash and claim payment without delivering.
  Countersign certifies agreement on one exact document; it does not verify delivery. v3 fixes this with a
  hash-of-hash commitment (the buyer commits to the hash of the fingerprint; the seller reveals the fingerprint
  itself).
- **The differing position is a hex character index (0–63) of the two fingerprints, not a document byte.** It
  proves the fingerprints differ and gives an auditable record; it does not locate the change in the document.
  The realm's own strings still say "byte" — deployed code is immutable, so that wording fix is also v3. The
  demo video's burned-in captions say "byte" too.
- **No browser wallet.** There is no Adena integration; the viewer is read-only on both networks and signing
  happens in your terminal with copy-paste `gnokey` commands. That costs user appeal and I know it; it was the
  brief's cut rule, and Adena support is post-hackathon work.
- **Gnoweb sub-paths 404.** Gnoweb serves the realm home page on both networks; `/deal/<id>` and `/docs` return
  "Package not found" in a browser (checked on mainnet 17 December 2026, and on Onyx). Read those through
  `qrender` or the viewer until that is fixed upstream.
- **A refused deal's stored status is named `Matched`** in the code (with a differing position recorded) — a
  misleading name I will rename to `Refused` in v3. The rendered pages say "Refused", which is what users see.
- Live on mainnet and the Onyx testnet with the same v2 code. Mainnet amounts are real GNOT; nothing here is
  financial advice, and I would not put serious money through a hackathon realm.
- No partial or milestone release, no disputes, no arbitration, no admin. One currency (`ugnot`).
- A refused deal can be retried by the seller with a different hash, or refunded by the buyer after expiry.
  There is no way to close a refused deal early.

## Repository

| Path | What |
|---|---|
| [`realm/countersign/`](realm/countersign/) | The realm: `countersign.gno` (Open/Release/Refund), `render.gno`, `countersign_test.gno` (23 tests), `gnomod.toml` |
| [`app/`](app/) | Read-only viewer (vanilla JS, no dependencies): `app.js`, `hashcompare.js` + tests |
| [`index.html`](index.html) | Landing page, deployed with the viewer at countersign.govmind.xyz |
| [`docs/evidence/mainnet.md`](docs/evidence/mainnet.md) | Mainnet deploy + deals, every tx hash and verify command |
| [`docs/evidence/m4-testnet.md`](docs/evidence/m4-testnet.md) | Onyx v0/v1/v2 deployments, deals, balances, panic-revert proof |
| [`docs/evidence/`](docs/evidence/) | Demo video + captions, refusal screenshot, video sources |
| [`scripts/`](scripts/) | `demo.sh` (full flow on a local chain), `deploy.sh` |
| [`docs/submission-description.md`](docs/submission-description.md) | The DoraHacks build description, canonical text |

## License

MIT. See [LICENSE](LICENSE). Built by Christian John (team GovMind) for the Gnome Tavern hackathon.
