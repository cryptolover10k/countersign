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

Pending package enabling (2026-12-17T21:21:04Z). Two small deals are
planned once the realm is callable — one refused then released, one
refused and left standing — and their transaction hashes will be
appended here. Nothing in this section is claimed until those hashes
exist.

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
