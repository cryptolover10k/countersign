# Countersign on Gno.land mainnet — deployment evidence

The same v2 realm that is live on the Onyx testnet was deployed to
Gno.land mainnet on 17 December 2026. Identical code, same package path;
only the chain differs.

## Deployment

| Field | Value |
|---|---|
| Package path | `gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2` |
| Realm link | https://gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2 |
| Chain | `gnoland-1` (RPC https://rpc.gno.land) |
| Deploy tx | `CHweMifjCgVnedJ3TzNkp00oNL9QGMlKSraGv7qdj98=` |
| Deploy height | 2354998 |
| Gas wanted / used | 45,000,000 / 42,738,767 |
| Gas fee paid | 50,000 ugnot (0.05 GNOT); no storage deposit was taken |
| Deployer | `g1md3dajjctt74kwahhnl6l475g328jws4zdexup` (same key that deployed v0/v1/v2 on Onyx) |
| Deployer balance | 35.44 GNOT before the deploy, 35.39 GNOT after |
| GPAS | Package passed automatic checks; enabling at 2026-12-17T21:21:04Z (status: https://gpas.gno.land) |

The deploy was simulated first (`-simulate only`: gas used 42,738,787,
suggested fee 44,875 ugnot at 1 ugnot/1000 gas) and only then broadcast.
The package path was confirmed free on mainnet before broadcasting
(`vm/qrender` returned "package not found"). Until the GPAS enabling
time, `qrender` returns "package not found" for the path — that is the
publication gate, not a failed deploy; the deploy transaction itself is
on chain at the height above with `success:true`.

Funding note, stated plainly: Countersign was not selected in either
organizer GNOT batch, so the mainnet GNOT was bought on an exchange and
withdrawn to the deployer address. The deploy consumed 0.05 GNOT of it.

## Deals on mainnet

Two 0.1 GNOT (100000ugnot) deals were run on mainnet on 17 December
2026, after GPAS enabling, each with expiry 86400 blocks. Buyer is the
deployer address above; seller is
`g1un2pkcrt45gj6d5j9rw3xdka60h9j8ae344lqe`. Every call was simulated
first (`-simulate only`) and then broadcast with
`-gas-wanted 5000000 -gas-fee 10000ugnot`.

The document fingerprints are SHA-256 hex digests. The "wrong"
variants flip one hex character of the fingerprint (character index 28
for deal 1, index 10 for deal 2) — the position is where the two
64-character fingerprints first differ; it does not locate a change
inside the documents.

### Deal 1 — refused, then released

- Buyer document: `Countersign mainnet document one`
- Buyer fingerprint:
  `469ba11767fc6588768a07cbf109bb6de9ca200d1b18e6dcd60b18e2ebaf2be0`
- Wrong seller fingerprint (character 28 flipped `b` → `0`):
  `469ba11767fc6588768a07cbf1090b6de9ca200d1b18e6dcd60b18e2ebaf2be0`

| Step | Tx hash | Height | Outcome |
|---|---|---|---|
| Open (0.1 GNOT) | `eMMBUFwxkmPuof/O+LdDF7sUehxAANfwbX86uXeokhE=` | 2355988 | DealOpened id 1, expires at height 2442388 |
| Release with wrong fingerprint | `10vrulVItVmZuXxYey6eFGp7wzy8XVOr+QcxY4g3djs=` | 2355993 | Returned `hashes differ at byte 28`; ReleaseRefused id 1, position 28 |
| Release with correct fingerprint | `8UEdRc60iZrUnDM/DCHYA4gRSDLza7v1VsCGbmfPpsA=` | 2355999 | Returned `released`; DealReleased id 1, 0.1 GNOT paid to the seller |

### Deal 2 — refused and left standing

- Buyer document: `Countersign mainnet document two`
- Buyer fingerprint:
  `eba81e269d33474eac8831bd0e743dd69c291b482e4dfc1834d563c89687ed84`
- Wrong seller fingerprint (character 10 flipped `3` → `0`):
  `eba81e269d03474eac8831bd0e743dd69c291b482e4dfc1834d563c89687ed84`

| Step | Tx hash | Height | Outcome |
|---|---|---|---|
| Open (0.1 GNOT) | `dO6aMt7XX9JXMmaStO6bMvqaiMKqbyBJEure4k2HaEM=` | 2356004 | DealOpened id 2, expires at height 2442404 |
| Release with wrong fingerprint | `l4SRC5j4Jdnhs7ZgwBnwKsclSSsbhwZKpzieBiCx6Tc=` | 2356010 | Returned `hashes differ at byte 10`; ReleaseRefused id 2, position 10; left standing refused |

Verified after the deals with `vm/qrender` on mainnet: `/` lists deal 2
"Refused at byte 10" and deal 1 "Released"; `/deal/1` shows Released,
paid 0.1 GNOT to the seller at height 2355999; `/deal/2` shows Refused
with both fingerprints above. The gnoweb realm page
(https://gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2)
renders the same deal list, but its `/deal/1` sub-path returned HTTP
404 when checked on 17 December 2026 — use `qrender` (below) for deal
pages until gnoweb sub-paths resolve.

Balances after the deals: deployer 33.2107 GNOT
(33210700ugnot), seller 0.1494 GNOT (149400ugnot). The leftover GNOT
stays in the deployer address, which is a deploy key held for this
build, not a prize wallet.

## How to verify

```bash
# Realm home and one deal (after the GPAS enabling time above)
gnokey query vm/qrender \
  -data "gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2:/" \
  -remote https://rpc.gno.land:443

gnokey query vm/qrender \
  -data "gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2:/deal/1" \
  -remote https://rpc.gno.land:443

# Package files
gnokey query vm/qfile \
  -data "gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2" \
  -remote https://rpc.gno.land:443

# Deployer balance
curl "https://rpc.gno.land/abci_query?path=bank/balances/g1md3dajjctt74kwahhnl6l475g328jws4zdexup"
```

Testnet evidence (v0/v1/v2 deals, balances, the panic-revert proof) is in
[m4-testnet.md](m4-testnet.md).
