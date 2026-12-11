# Countersign — testnet evidence (M4)

Chain: Onyx testnet (`onyx-1`). RPC: `https://rpc.onyx.testnets.gno.land:443`.
All amounts in GNOT (1 GNOT = 1,000,000 ugnot). Buyer in every deal is the
deployer `g1md3dajjctt74kwahhnl6l475g328jws4zdexup`; seller is
`g1un2pkcrt45gj6d5j9rw3xdka60h9j8ae344lqe`.

## Live deployment (v2, current)

- Package: `gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2`
- Page: https://onyx.testnets.gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2
- Deploy tx: `m4QMoWUDYNvRtlt3cQ3GNsoTWUA/pYH9RscoiP8DIyY=` at height 1793008
- Gas used: 42,732,093.
- Render verified with `gnokey query vm/qrender` and gnoweb (HTTP 200).
- Note: a fresh package takes ~2 minutes to become queryable after the
  deploy tx (qrender/gnoweb return "package not found" until then).
- v2 change: `Release` is now called by the SELLER, who submits the hash of
  the document they delivered and claims payment on a match. v1 had the
  buyer submit both hashes, so the seller had no agency in the deal. Still
  four methods only; the refusal is still a return value, not a panic.

## Live deals on v2 (the three-deal showcase + refund)

Same document hashes as v1, new transactions — the seller now signs every
`Release` call (seller key `g1un2p...`, which already held 10 GNOT from the
v0+v1 releases, so no funding was needed; it pays its own gas).

| Deal | Amount | Open tx (height) | Outcome | Proof tx (height) |
|------|--------|------------------|---------|-------------------|
| 1 | 5 GNOT | `uOXKW6EAUFmyz8Gt+4lJO2Zpgi81A1l4FwxmkOia9v0=` (1793047) | Refused at byte 28, then released | Refusal `2uWw/ARaV34cVh6Y83eutSqCbMvSOmyrIr9l2DJz3Is=` (1793055), returned `hashes differ at byte 28`; release `UOygsmhQUZVvBVjJb5DU3tyizqmIFVHG7km+H4lsrOE=` (1793059), returned `released` |
| 2 | 5 GNOT | `HZ8deQy+JPDNcdHQ7O9y/ZcY8QVYOTM5wtpHK2bmJnA=` (1793049) | Refused at byte 10 (standing) | `+9Hh3nnNcxWtZ7tvHKa5KQ26+b7zfL8qyoMwiPZWH8M=` (1793056), returned `hashes differ at byte 10` |
| 3 | 5 GNOT | `21lxWg3CTJeZVMfW4ALpdiMZE/W+joHKfwv2srDR66I=` (1793050) | Awaiting | — |
| 4 | 1 GNOT | `y1au/uBhR6zT0v3G/GJjokd1LlpTuYqpVjZ9RYd6LSo=` (1793052) | Refunded after expiry (expiry height 1793072) | `fvMsuZyhrRWKjUhg4h5zYAzIeSuffpEhPxXQciNCmUA=` (1793075) |

Render results, read back with `gnokey query vm/qrender` (2026-12-12):

- Home page lists all four deals: 1 Released, 2 "Refused at byte 10",
  3 Awaiting, 4 Refunded.
- `/deal/1`: "Released. Paid 5 GNOT to g1un2p... at height 1793059."
- `/deal/2`: "Refused. The documents differ at byte 10. Buyer and seller
  are identical for the first 10 bytes, then diverge."
- `/deal/3`: Awaiting, seller document "not submitted".
- `/deal/4`: "Refunded. Returned 1 GNOT to the buyer."

Balances after the v2 flow (2026-12-12):

- Seller `g1un2p...`: 11,981,400 ugnot — 10,000,000 from the v0+v1
  releases, plus the 5 GNOT v2 deal 1 release, minus ~3,018,600 ugnot in
  gas fees for the three seller-signed `Release` calls (v1 releases were
  buyer-signed, so the seller paid no gas then).
- Buyer `g1md3d...`: 64,938,200 ugnot before the v2 flow (100 GNOT
  faucet, minus deploys, fees, and the v1 locked deals); v2 locked 5+5+5+1
  GNOT, paid out 5 GNOT on deal 1, refunded 1 GNOT on deal 4.

## Superseded deployment (v1)

- Package: `gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v1`
- Page: https://onyx.testnets.gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v1
- Deploy tx: `j9A3FtmCfC4D046kVak5g5/sZ5oXXGxZy4iGvJeKBfw=` at height 1752041
- Gas used: 40,934,738. Total deploy cost: ~1.6 GNOT (fee + storage deposit).
- v1 returns the refusal instead of panicking, so the transaction succeeds
  and the refusal persists. Its limitation: the buyer submitted both hashes
  (Release was buyer-called), so the seller had no agency; v2 fixes that.

## Superseded deployment (v0)

- Package: `gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign`
- Deploy tx: `AmFvW9fPBPNL6NpFUE8HWe2h/9F+/KKQaj/Q7yIa2yE=` at height 1751973
- v0 panicked on a refused release. Proven on chain 2026-12-10: deal 1 was
  opened (tx `zT4WWoIAkXRe8jLylpZuBilgiMugUglPVotVAgQYb0w=` @1752004), a
  release with a hash differing at byte 28 failed on chain (tx
  `xkrATjkopdMrQbKhefBJIdZC0cUNh3ILKdu9WkwrAsE=` @1752007, "hashes differ
  at byte 28"), and the deal still read `Awaiting` with the seller hash
  "not submitted" afterwards — the failed transaction's writes were reverted
  by the chain. v0's happy path still worked: correct release (tx
  `t6U+GRySjdpCI0pMCLPPTFp0iBf9Pug/+LJnx5SYszc=` @1752015) paid 5 GNOT.
- Gno packages are immutable at a path, so the fix could not be applied to
  v0; v1 is a new package at the `/v1` path. v1 returns the refusal instead
  of panicking, so the transaction succeeds and the refusal persists.

## Deals on v1 (superseded)

| Deal | Amount | Open tx (height) | Outcome | Proof tx (height) |
|------|--------|------------------|---------|-------------------|
| 1 | 5 GNOT | `iRfCNbLDG5IRO9NFdR4EEEn3uL/hDaNJ954DMQgF+cE=` (1752072) | Refused at byte 28, then released | Refusal `zXjUGGnrelEMNpfbrMAdsnetZpTfixbSEx/jLQRFsyg=` (1752074), returned `hashes differ at byte 28`; release `200s+A2cbvzzC9KPEOvOwagHCwNA8qLWNkwnivlHtvE=` (1752077), returned `released` |
| 2 | 5 GNOT | `a42IJI9m0VxKn37QLqvV50LVPbWzMhSxhnXj37R66Zc=` (1752079) | Refused at byte 10 (standing) | `50OwrJxttXQsbaOcUygW0eIfiBARsNoRW0tkdqIBNWg=` (1752080), returned `hashes differ at byte 10` |
| 3 | 5 GNOT | `6/kOKkTceMZ/oRYoOi8apXWCkNiIjKXmVuBBuQPWO4E=` (1752082) | Awaiting | — |
| 4 | 1 GNOT | `NnUjsMUfG406WRclQlyPm8TjTqNJHr/yFtkQ5ND7eZI=` (1752086) | Refunded after expiry (expiry height 1752106) | `P8eMjrfx8f3o8udxCh99ky7j22uw2Ovy2YCsFrsRIbA=` (1752114) |

Render results, read back with `gnokey query vm/qrender` (2026-12-10):

- Home page lists all four deals: 1 Released, 2 "Refused at byte 10",
  3 Awaiting, 4 Refunded.
- `/deal/1`: "Released. Paid 5 GNOT to g1un2p... at height 1752077."
- `/deal/2`: "Refused. The documents differ at byte 10. Buyer and seller
  are identical for the first 10 bytes, then diverge."
- `/deal/3`: Awaiting, seller document "not submitted".
- `/deal/4`: "Refunded. Returned 1 GNOT to the buyer."

Balances after the flow (2026-12-10):

- Seller `g1un2p...`: 10,000,000 ugnot — 5 GNOT from the v0 deal 1 release
  plus 5 GNOT from the v1 deal 1 release.
- Buyer `g1md3d...`: 64,938,200 ugnot (100 GNOT faucet, minus deploys,
  fees, 5 GNOT locked in deal 2, 5 GNOT locked in deal 3; deal 4's 1 GNOT
  returned by the refund).

## How to verify

```bash
gnokey query vm/qrender \
  -data "gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2:/" \
  -remote https://rpc.onyx.testnets.gno.land:443
gnokey query vm/qrender \
  -data "gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2:/deal/2" \
  -remote https://rpc.onyx.testnets.gno.land:443
```

Or open the page link above in a browser — no client or wallet needed.
