# Countersign — demo video script (90 seconds)

Hackathon: Gnome Tavern (Gno.land), DoraHacks. All footage is the real thing:
the live realm on the Onyx testnet, the real transaction hashes, the real
site. Nothing is mocked. If a shot cannot be filmed as written, film the
terminal instead of faking it.

- Live realm: https://onyx.testnets.gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2
- Site: https://countersign.govmind.xyz
- Repo: https://github.com/cryptolover10k/countersign
- Evidence: `docs/evidence/m4-testnet.md` (every hash below is in it)

Filming note: gnoweb on Onyx serves the realm home page, but its sub-paths
(`/deal/<id>`, `/docs`) return "Package not found" in a browser. Film deal
detail as terminal output (`gnokey query vm/qrender`) or on the Vercel site's
deal table — do not film a 404 and call it the deal page. The home page
table already shows "Refused at byte 10" for deal 2.

## Beat 1 — The problem (0:00–0:10)

On screen: the Vercel site's deal table, or the live realm home page. One
stale deal, awaiting, funds locked, no answer.

> "Every escrow can tell you a payment didn't happen. None of them can tell
> you why. Countersign records the refusal on chain — the exact byte where
> two documents diverged — so the failure is auditable instead of silent."

## Beat 2 — Open (0:10–0:25)

On screen: terminal. Hash a document with `sha256sum`, then the `Open` call
locking 5 GNOT. Cut to the realm home page: a new deal, Awaiting.

> "A buyer opens a deal, locks five GNOT, and submits the hash of their
> document. The money sits in the realm until both sides agree — byte for
> byte — on what was delivered."

## Beat 3 — Match (0:25–0:50)

On screen: terminal. The seller's `Release` call with the identical hash. The output
reads `("released" string)`. Cut to the deal page / receipt: "Released. Paid
5 GNOT to the seller at height 1793059." Show the seller balance:
10,000,000 ugnot.

> "Same document, same hash — sixty-four of sixty-four bytes identical. The
> seller is paid, on chain, in one transaction. Deal one, transaction
> 200s+A2cbvzzC9KPEOvOwagHCwNA8qLWNkwnivlHtvE=."

## Beat 4 — Mismatch (0:50–1:15) — the most screen time

On screen: terminal, then the deal page. The seller's `Release` for deal 2 with a hash
changed at one byte. The output reads `("hashes differ at byte 10" string)`.
Hold on the deal page:

> "Refused. The documents differ at byte 10. Buyer and seller are identical
> for the first 10 bytes, then diverge. No release is possible for this pair."

Then the same story on deal 1, first attempt: a hash differing at byte 28,
refused on chain, and only then released with the right hash.

> "This is the whole product. Not 'not released' — refused, at byte 10, on
> chain, with the seller's hash right there next to the buyer's so anyone can
> check. Transaction 50OwrJxttXQsbaOcUygW0eIfiBARsNoRW0tkdqIBNWg=. The funds
> never moved. And because the refusal is a recorded transaction instead of
> a failed one, it stays there — a failed transaction on this chain would
> have been reverted and the refusal lost. We proved that, too, and fixed
> it."

## Beat 5 — Expiry and refund (1:15–1:30)

On screen: terminal. Deal 4, opened with a 20-block expiry, refunded after
expiry. "Refunded. Returned 1 GNOT to the buyer." Transaction
P8eMjrfx8f3o8udxCh99ky7j22uw2Ovy2YCsFrsRIbA=.

> "And if no match ever comes, the buyer gets the money back after expiry —
> block height, not a clock. Countersign: escrow that can prove why it
> refused to pay."

End card: the logo, the live realm link, the repo link.
