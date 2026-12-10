#!/usr/bin/env bash
# Countersign deploy: publish the realm to the Onyx testnet in one command.
#
#   ./scripts/deploy.sh
#
# The realm is already deployed at the default PKGPATH (see README). Running
# this again against the same path fails with "package already exists":
# Gno packages are immutable at a path, so a fix means deploying at a new
# path (update PKGPATH and gnomod.toml together).
#
# Prerequisites:
#   - gno v1.8.1 (gnokey on PATH)
#   - a funded key KEY on chain onyx-1 (100 GNOT from https://faucet.gno.land)
#   - the key password on stdin (the command reads it once)
#
# Usage:
#   KEY=countersign-deployer PKGPATH=gno.land/r/.../countersign/v1 \
#     REMOTE=http://127.0.0.1:26657 ./scripts/deploy.sh < password.txt
set -euo pipefail

export PATH="$HOME/.gno/bin:$PATH"

KEY="${KEY:-countersign-deployer}"
PKGPATH="${PKGPATH:-gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v1}"
PKGDIR="${PKGDIR:-$(cd "$(dirname "${BASH_SOURCE[0]}")/../realm/countersign" && pwd)}"
REMOTE="${REMOTE:-http://127.0.0.1:26657}"
CHAINID="${CHAINID:-onyx-1}"

# On this VM gnokey cannot reach the Onyx RPC directly (it bypasses the
# authenticated egress proxy), so REMOTE defaults to the local relay on
# 127.0.0.1:26657 (see rpc-relay.py). Any machine with direct egress can use
# https://rpc.onyx.testnets.gno.land:443 instead.
#
# Gas: deploying this realm uses ~41M gas. The 5M gas-wanted in the
# getting-started docs fails; 50M wanted with a 100000ugnot fee works.
echo "Deploying $PKGDIR as $PKGPATH on $CHAINID (key $KEY, remote $REMOTE)"
gnokey maketx addpkg "$KEY" \
  -pkgpath "$PKGPATH" \
  -pkgdir "$PKGDIR" \
  -gas-fee 100000ugnot -gas-wanted 50000000 \
  -chainid "$CHAINID" -remote "$REMOTE" \
  -insecure-password-stdin -broadcast
echo
echo "A fresh package takes ~2 minutes to become queryable. Then check:"
echo "  https://onyx.testnets.gno.land/r/${PKGPATH#gno.land/r/}"
