# Countersign — DoraHacks submission pack (SUBMITTED 2026-12-11; v2 resubmission in progress 2026-12-12)

Prepared for the Gnome Tavern Hackathon (DoraHacks). Deadline: **Dec 18, 2026,
01:00 UTC**. Submit at https://dorahacks.io/hackathon/gnome-tavern/detail

## SUBMITTED (2026-12-11 ~07:10 WAT)

Francis confirmed in chat: "Submitted already." The DoraHacks form was
completed on 2026-12-10/11 with the wallet field left blank (he does not hold
the countersign-deployer key, so no address he controls existed yet) and the
YouTube video link https://youtu.be/WR6eVrMbeI0 in the video field. Build page
URL VERIFIED 2026-12-11 ~07:15 WAT (guest browser check, read-only):
https://dorahacks.io/build/53954 — title "Countersign", tagline matches the
206-char description, tags Crypto / Web3, Payments, DeFi, Gno.land, links to
github.com/cryptolover10k/countersign, countersign.govmind.xyz,
youtu.be/WR6eVrMbeI0 and the v1 realm path, with the Live proof deals
(5 GNOT released after refusal at byte 28, 5 GNOT refused at byte 10,
1 GNOT refunded after expiry). It is the escrow entry, not the Berry
Creative "Countersign" signing tool (the Builds search returns both).
Team page shows sole member DoraHacks user "stratton" (Owner); the page
itself does not display the name "Francis". Upvoters 0, bookmarks 0 at
check time. Judging Dec 18–21, winners announced Dec 21.
Remaining, only if he wins: create his own Adena wallet (adena.app) and give
DoraHacks that address for the prize payout.

## MAINNET RULE CHANGE — BATCH 1 MISSED (2026-12-12 ~00:20 WAT)

Gno.land X Article 2026-12-11 17:28 UTC, "Gnome Tavern Hackathon: Mainnet
Deployment Now Required" (x.com/_gnoland/status/2131425976332730521): builds
must now be deployed on Gno.land mainnet to be eligible for judging and
prizes. Deadline unchanged: Dec 18, 2026, 01:00 UTC. Initial internal
scoring is done; the first GNOT batch was sent to the address that deployed
each build on testnet (one payment per address) to fund mainnet deployment.
Receiving GNOT = passed initial screening, moved to core team review.
VERIFIED 2026-12-12: the Countersign testnet deployer address
g1md3dajjctt74kwahhnl6l475g328jws4zdexup has ZERO balance on mainnet
(gnoland-1, bank/balances query, read twice; method validated by the Onyx
seller control returning exactly "10000000ugnot"). So Countersign did NOT
make batch 1. The post names no projects — the GNOT payment is the signal.
Second and FINAL batch: sent by Wed Dec 16, 2026, 13:00 UTC to builds that
pass GPAS and initial screening by Wed Dec 16, 2026, 01:00 UTC; no more
batches after that. If a build gets GNOT: deploy on mainnet from the SAME
testnet key (RPC https://rpc.gno.land/, chain gnoland-1), then edit the
DoraHacks BUIDL Details to add the mainnet deployment link + realm path at
the top, save before Dec 18, 01:00 UTC. If no GNOT: the build "didn't score
high enough"; the article's advice is to submit an improved version as a NEW
build (newest replaces the earlier one, only the newest is judged). KEY
CONSTRAINT for Countersign: any batch-2 GNOT lands on the deployer address,
whose key lives ONLY on Muse's VM — Francis does not hold it. Mainnet
deployment from that key would have to be done by Muse (keybase
~/.config/gno), with Francis's approval; the prize-payout wallet is a
separate matter (his own Adena wallet, still needed if he wins).

## BATCH 2 PLAN (Francis: "Yes, go for batch 2", 2026-12-12 ~00:23 WAT)

Cutoff: pass GPAS + initial screening by Wed Dec 16, 2026, 01:00 UTC
(02:00 WAT); GNOT sent by Dec 16, 13:00 UTC (14:00 WAT). Mainnet deploy +
DoraHacks Details edit by Dec 18, 01:00 UTC.
1. v2 realm: `Release` called by the SELLER (not the buyer) — the seller
   submits their document hash and claims payment on a match; a mismatch
   still records seller hash + first differing byte and returns
   "hashes differ at byte N". Fixes the biggest documented limitation
   (buyer submitted both hashes) and matches the brief's original
   three-wallet narrative. Still four methods only. New tests (23/23 must
   pass), redeploy at a NEW path (/v2) — packages are immutable.
2. New v2 deals on Onyx proving the new flow (refuse at a byte, release,
   refund) + new evidence file; seller key funded from the deployer key
   on testnet (gas only; no faucet captcha needed from Francis).
3. Update site/app/README for the v2 flow (Release commands now
   seller-called); resubmit as a NEW DoraHacks build (newest replaces
   build 53954). WALLET FIELD: this time fill it with the deployer
   address g1md3dajjctt74kwahhnl6l475g328jws4zdexup — the article says
   GNOT goes to the testnet deployer address, but @_gnoland's reply to
   another builder said "the wallet with which you submitted your
   build", and Francis's first form left it blank; putting the deployer
   address in covers both readings, and the mainnet deploy must come
   from that key anyway. Downside flagged: if he wins, a prize sent to
   that address sits in a key only Muse's VM holds (recoverable via
   export/transfer to his Adena wallet later) — his own Adena wallet is
   still needed for prizes.
4. Re-record the two terminal scenes in the demo video (refusal +
   release) so it shows the seller-called flow; re-render + re-upload
   to YouTube (same link if possible, else update the submission).
5. Watch the deployer address on mainnet for batch-2 GNOT; if it lands,
   Muse deploys v2 to mainnet from the deployer key and updates the
   DoraHacks Details with the mainnet link + path before Dec 18.

## BATCH 2 — v2 BUILT (2026-12-12 ~00:30–01:00 WAT)

- v2 realm: `Release` seller-called; `gno fmt -diff` clean, `gno lint`
  clean, `gno test` **23/23 PASS**. `gnomod.toml` + `realmPkgPath` now
  `/v2`. Render `/docs` and home examples updated to the v2 path.
- Deployed 2026-12-12: tx `m4QMoWUDYNvRtlt3cQ3GNsoTWUA/pYH9RscoiP8DIyY=`
  @1793008, gas 42,732,093. Verified queryable (qrender home + qfile).
  Live: https://onyx.testnets.gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2
- v2 deals on Onyx (same document hashes as v1, seller signs every
  Release): deal 1 open `uOXKW6EAUFmyz8Gt+4lJO2Zpgi81A1l4FwxmkOia9v0=`
  @1793047, refusal @byte 28 `2uWw/ARaV34cVh6Y83eutSqCbMvSOmyrIr9l2DJz3Is=`
  @1793055, release `UOygsmhQUZVvBVjJb5DU3tyizqmIFVHG7km+H4lsrOE=` @1793059
  (5 GNOT paid); deal 2 open `HZ8deQy+JPDNcdHQ7O9y/ZcY8QVYOTM5wtpHK2bmJnA=`
  @1793049, refusal @byte 10 `+9Hh3nnNcxWtZ7tvHKa5KQ26+b7zfL8qyoMwiPZWH8M=`
  @1793056 (standing refused); deal 3 open
  `21lxWg3CTJeZVMfW4ALpdiMZE/W+joHKfwv2srDR66I=` @1793050 (awaiting);
  deal 4 open `y1au/uBhR6zT0v3G/GJjokd1LlpTuYqpVjZ9RYd6LSo=` @1793052,
  refund `fvMsuZyhrRWKjUhg4h5zYAzIeSuffpEhPxXQciNCmUA=` @1793075
  (1 GNOT returned). Renders read back and match. Seller balance after
  the flow: 11,981,400 ugnot. Seller key needed no funding (already held
  10 GNOT from v0+v1 releases; it pays its own gas on seller-signed calls).
- Docs updated: evidence file (v2 section, v1 demoted), README, index.html
  (deal table + Release copy), app.js (PKGPATH/GNOWEB → /v2, seed = v2
  deals, snapshot Dec 12 2026, Release key note → seller's), realm README,
  deploy.sh default → /v2, demo.sh (second throwaway seller key, Release
  via seller key; tested end-to-end exit 0, release returned `"released"`,
  refusal returned `"hashes differ at byte 28"`), submission-description.md
  (v2 proof table, seller-submits wording, seller total 15 GNOT).
- VIDEO v2 DONE (2026-12-12 ~00:35–00:46 WAT): the two terminal scenes
  were re-recorded for the seller-called flow — new stills rendered from
  `docs/evidence/video-src/term-refusal-v2.html` / `term-release-v2.html`
  (seller key `countersign-seller`, `/v2`, real v2 tx hashes/heights)
  spliced into `private-media/browser.mp4` (refusal 43.0–51.6s, release
  51.6–59.2s), end card re-rendered with the `/v2` realm link
  (64.5–71.2s), re-rendered via the skill's `render_demo.py`: 80.2s,
  1920x1080, 30fps, 2406 frames, no black intervals, -15.98 LUFS,
  true peak -1.57 dBTP. Verified by frame grabs: refusal page shows
  `countersign-seller` + `/v2` + tx `+9Hh3nnNcxWtZ7tvHKa5KQ26+b7zfL8qyoMwiPZWH8M=`
  @1793056; release page shows `UOygsmhQUZVvBVjJb5DU3tyizqmIFVHG7km+H4lsrOE=`
  @1793059; end card shows `/v2`. `docs/evidence/demo-video.mp4` +
  `.srt` replaced with the new render; Description.txt restored with a
  v2 sentence ("the seller submits their own document hash through
  Release"). `docs/demo-script.md` updated (v2 path, seller-called
  Release, height 1793059).
- VIEWER FIX (2026-12-12 ~00:42 WAT): the live viewer showed deal 1's
  refusal history as "first refused at byte -1" — the live parse set
  firstDiff=-1 for non-refused deals and clobbered the seed's 28
  (pre-existing v1 bug, visible in the v1 video's deal-1 frame too).
  Fixed in app.js: the merge keeps the seed's firstDiff for non-refused
  deals. Verified live through the local relay: deal 1 now reads
  "first refused at byte 28". Also fixed the app footer's realm link
  (`app/index.html` /v1 → /v2) and re-verified the deal list live:
  LIVE badge, height 1,793,234, all four deals correct.
- REMAINING: push all v2 changes to GitHub; resubmit as a NEW DoraHacks
  build with the wallet field = deployer address
  g1md3dajjctt74kwahhnl6l475g328jws4zdexup; watch mainnet for batch-2 GNOT.

## BATCH 2 — RESUBMISSION (to do; Francis's form clicks)

New build on DoraHacks (the newest build replaces the earlier one; only the
newest is judged). Same values as v1 unless noted:

- Name: `Countersign`
- Brief description (206 chars, limit 256): same as v1 —
  "Escrow that can prove why it refused to pay. A buyer locks GNOT and
  submits a document hash; the seller is paid only on a byte-identical
  match. A mismatch is recorded on chain with the first differing byte."
- Tags: Crypto / Web3, Payments, DeFi (plus Gno.land). Team info:
  Francis (cryptolover10k) — solo builder.
- Links: GitHub https://github.com/cryptolover10k/countersign · Website
  https://countersign.govmind.xyz · Video
  https://countersign.govmind.xyz/docs/evidence/demo-video.mp4 (v2; the
  form accepted the site mp4 URL in v1) · Live realm
  https://onyx.testnets.gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2
  · Realm path
  `gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2`
- Long description: `docs/submission-description.md` (v2-updated; one-click
  copy as in v1).
- New-project answer: same as v1 ("New project. Countersign was started
  from scratch on December 10, 2026, for Gnome Tavern…").
- **Wallet field: fill with the deployer address
  `g1md3dajjctt74kwahhnl6l475g328jws4zdexup`** (changed from v1, where it
  was left blank — the blank field may be why batch-1 GNOT never arrived;
  the mainnet deploy must come from this key anyway). If Countersign wins,
  a prize sent there sits in a key only Muse's VM holds; Francis still
  needs his own Adena wallet for prizes.
- Must pass screening by **Dec 16, 2026, 01:00 UTC**; batch-2 GNOT (if any)
  arrives by **Dec 16, 13:00 UTC**. After submitting, verify the new build
  page live as a logged-out judge would, then watch the deployer address
  on mainnet. If GNOT arrives, mainnet deploy needs Francis's explicit
  approval first; then edit the build Details with the mainnet link/path
  before **Dec 18, 01:00 UTC**.

## Status at drafting time (2026-12-10 ~08:10 UTC)

- DONE: realm v1 live on Onyx, 23/23 tests, GitHub repo, Vercel site, logo +
  favicon, M5 read-only viewer, scripts/docs, demo-script.md.
- DONE (2026-12-10, per MEMORY.md update during this run):
  `countersign.govmind.xyz` added to the Countersign Vercel project
  (Production, Valid Configuration; verified HTTP 200, serves the site +
  `/app/`). Use it as the canonical site link going forward.
- DONE (2026-12-10 ~09:25 WAT): demo video v2 rebuilt per Francis's
  app-demo-video skill and verified — 1920x1080, 30fps, 80.2s, real recorded
  browser footage (not stills), burned-in captions + Captions.srt, quiet
  original ambient bed, narration -16 LUFS, true peak -1.57 dBTP, no black
  frames, 2406 frames decoded. Delivery folder:
  `docs/evidence/video-v2/delivery/` (Demo.mp4, Captions.srt, Voiceover.txt,
  Description.txt, Quality.json). End card shows countersign.govmind.xyz.
- DONE (2026-12-10 ~09:28 WAT): v2 video + captions + updated
  README/index.html + video-v2 manifest/description/voiceover/quality
  pushed to GitHub in 4 commits (84230d3, 3bf74bf, b9ba39f, 5e27777) and
  verified by curl — video raw 200, 3,779,230 bytes; README shows
  "Watch the 80-second demo"; countersign.govmind.xyz 200 with
  "Watch the demo (80s)"; /app/ 200.
- DONE (2026-12-10 ~09:29 WAT): `docs/demo-script.md` pushed (commit
  028ae11, "Point demo script at countersign.govmind.xyz"); verified on
  GitHub — line 9 now reads "Site: https://countersign.govmind.xyz".
- DONE (2026-12-10 ~09:40 WAT): playback fix — GitHub serves the mp4 as
  application/octet-stream (download, not playable), so the README link
  was switched to the site URL (commit b6b9237). Browser verified the
  site video plays end to end, 1:20, reaching the end card at 80.2s.
- DONE (2026-12-10 ~09:55 WAT): "How to test it" section added to README
  + site (commit c163069) — read live state, `bash scripts/demo.sh`,
  `gno test` 23/23 + hashcompare 7/7, or transact on testnet with
  copy-paste gnokey commands. Verified on GitHub + site by curl.
- DONE (2026-12-10 ~10:05 WAT, research check): countersign.govmind.xyz
  returns 200 and shows "Watch the demo (80s)" + "How to test it";
  GitHub raw demo-video.mp4 returns 200, 3,779,230 bytes. No video
  rebuild needed — v2 is 80s, inside Francis's 3-min cap, per his skill.
- CHECKED (2026-12-10 ~10:07 WAT, live DoraHacks detail page):
  deadline CONFIRMED Dec 18, 2026, 01:00 UTC ("7 days left for
  submission"); judging Dec 18–21, winners announced Dec 21. Public
  page says "Demo Video Required" / "a demo video showing the project
  working" but does NOT say whether it must be a YouTube/Vimeo link, a
  file upload, or either — and the "Submit Build" form sits behind a
  DoraHacks login, so that can only be settled by opening the form
  signed in. Open the form early, not on Dec 18, so a YouTube upload
  (if needed) has time to process.

## Submission requirements (verified 2026-12-10)

From the Gnome Tavern listing (competehub.dev / DoraHacks detail page):
live deployment on the Gno.land testnet with a deployment link; public code
repository; a genuine Gno component (realm or package); README explaining the
project; demo video showing the project in action; short description.
Judging: technical quality 40%, user appeal 20%, creativity 20%,
documentation and demo 20%. No required theme; project name must not use the
"Gno" prefix or official-looking branding (Countersign complies).

## Canonical links for the form

- Site: https://countersign.govmind.xyz
- Live realm (v2): https://onyx.testnets.gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2
- Repo: https://github.com/cryptolover10k/countersign
- Evidence: https://github.com/cryptolover10k/countersign/blob/main/docs/evidence/m4-testnet.md
- Demo video (v2, 80s, 1920x1080): playable at
  https://countersign.govmind.xyz/docs/evidence/demo-video.mp4 (file also
  in the repo at `docs/evidence/demo-video.mp4`, but GitHub serves it as a
  download — use the site link to watch it). The GitHub raw/blob link to
  the same file does NOT play (application/octet-stream + nosniff) — do
  not use that one as the video URL. The old YouTube link
  https://youtu.be/WR6eVrMbeI0 is the v1 video (buyer-called Release);
  the v2 video goes up as a NEW YouTube upload (Francis's click) if the
  form needs a YouTube link — the form accepted the site mp4 URL in v1,
  so the site URL is the first choice.
  The public DoraHacks page does NOT state the video format
  (checked live 2026-12-10 ~10:07 WAT) and the form needs a DoraHacks
  login to view — if it needs a YouTube/Vimeo link, upload the mp4 to
  YouTube and use that URL instead (Francis's click; description to paste
  is in `docs/evidence/video-v2/delivery/Description.txt`).

## DoraHacks form — learned live 2026-12-10 (Francis filling it in)

- Brief description field: MAX 256 characters. The first paste-ready
  version was too long and the form rejected it ("Please enter no more
  than 256 characters"). Use this 206-character version instead
  (verified count 2026-12-10):
  > Escrow that can prove why it refused to pay. A buyer locks GNOT and submits a document hash; the seller is paid only on a byte-identical match. A mismatch is recorded on chain with the first differing byte.
- Video field: accepts the site mp4 URL
  https://countersign.govmind.xyz/docs/evidence/demo-video.mp4 — Francis
  pasted it in the form 2026-12-10 ~09:18 UTC and confirmed it plays.
  No YouTube upload was needed.
- Status 2026-12-10 10:44 UTC: form in progress, submission NOT yet
  confirmed; no reply from Francis since. Filled since 09:43 UTC:
  domains Payments + DeFi, Layer-1 Gno.land (L2/appchains left blank),
  YouTube video uploaded (https://youtu.be/WR6eVrMbeI0, no-links
  description pasted), full description in
  docs/submission-description.md with the YouTube link inserted, realm
  path gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v1
  pasted, new-project statement pasted. Wallet field: leave BLANK —
  the deployer address g1md3dajjctt74kwahhnl6l475g328jws4zdexup must
  NOT be used; Francis does not hold that key. Remaining: paste the
  206-char description, upload the real logo
  (~/workspace/countersign/assets/logo.png), fill Tags
  (escrow, gno.land, smart-contracts, defi) and Team Info
  (Francis / cryptolover10k, solo builder), then submit. After
  submitting, Francis creates his own Adena wallet (adena.app) for
  any prize.

## Draft short description (paste-ready, edit before submitting)

> Countersign is escrow that pays when the documents agree — and proves why
> it refused when they don't. A buyer opens a deal, locks GNOT, and submits
> the SHA-256 hash of their document. The seller submits the hash of what
> they delivered through Release and is paid only on a byte-identical
> match. If the hashes differ, nothing moves, and the refusal is recorded
> on chain, naming the exact byte where the two documents diverge. If no
> match ever comes, the buyer refunds after expiry (block height, never
> timestamps).
>
> Live on Onyx testnet (chain onyx-1) as a four-method realm — Open, Release,
> Refund, Render — plus a firstDiff helper. 23/23 tests pass. Four live deals
> prove every path: deal 1 refused at byte 28 then released (5 GNOT paid),
> deal 2 standing refused at byte 10, deal 3 awaiting, deal 4 refunded after
> expiry. Every claim is backed by a test or by a transaction hash in
> docs/evidence/m4-testnet.md. A read-only web viewer lets anyone inspect
> the deals and compare hashes in the browser, no wallet needed.
>
> Honest limit: the first version recorded a refusal and then panicked; on
> chain a failed transaction reverts its writes, so the refusal was lost.
> v1 returns the refusal instead, so it persists as real realm state. The
> v0-to-v1 story and the on-chain proof are in the evidence file.

## Video v2 spec (from Francis's app-demo-video skill, read 2026-12-10)

- 1920x1080, 30 fps, ~90 seconds (Francis's spec overrides the skill's
  2–3 min default), chill/calm pacing, mismatch beat gets the longest hold.
- Real recorded browser footage (moving), not still images: v1 was
  1280x720, 95.35s, built by looping PNG screenshots in build-video.sh.
- Captions throughout; quiet ambient music ~18–22 LU below narration
  (narration −16 to −18 LUFS, final true peak ≤ −1.5 dBTP).
- Transaction hashes shown on screen, not read aloud (per README + v1).
- Deliver a clean folder: final MP4 + Captions.srt + Voiceover.txt +
  Description.txt + Quality.json; decode-check the final export (both
  stream durations, resolution, H.264/AAC).

## Pre-submit checklist

- [x] v2 video built to the spec above and watched through (site, 1:20)
- [x] Video file pushed to GitHub; raw returns 200, README links to the
      playable site URL
- [x] README + index.html + demo-script.md point at countersign.govmind.xyz
- [x] countersign.govmind.xyz loads logged-out (site + /app/)
- [x] "How to test it" section live on README + site
- [ ] Live realm link loads; deal states still read Released / Refused at
      byte 10 / Awaiting / Refunded (re-check at submit time)
- [x] Opened the DoraHacks form signed in 2026-12-10: video field
      accepts the site mp4 URL (see above) — no YouTube upload needed.
- [ ] DoraHacks form filed with the links + 206-char description above
      before Dec 18, 2026, 01:00 UTC — in progress, not yet confirmed
      as of 2026-12-10 10:44 UTC; wallet field to be left blank (see
      above), Adena wallet to be created after submitting
