#!/usr/bin/env bash
# Countersign demo: reproduce the live-deal flow from scratch on Onyx testnet.
#
# Prerequisites:
#   - gno v1.8.1 (gno, gnokey on PATH)
#   - a funded key KEY on chain onyx-1 (100 GNOT from https://faucet.gno.land)
#   - the realm already deployed at PKGPATH (see README for the deploy command)
#   - reachable Onyx RPC at REMOTE (default: the public RPC; on this VM the
#     local relay on 127.0.0.1:26657 is used because gnokey bypasses proxies)
#
# Usage:
#   KEY=countersign-deployer SELLER=g1... PKGPATH=gno.land/r/.../countersign/v1 \
#     ./scripts/demo.sh
# The key password is read from DEMO_PASSWORD_FILE (one password, first line),
# or from stdin if that is unset.
set -euo pipefail

KEY="${KEY:-countersign-deployer}"
SELLER="${SELLER:?set SELLER to the seller address}"
PKGPATH="${PKGPATH:?set PKGPATH to the deployed realm path}"
REMOTE="${REMOTE:-https://rpc.onyx.testnets.gno.land:443}"
CHAIN="onyx-1"

if [ -n "${DEMO_PASSWORD_FILE:-}" ]; then
  PW_ARG=(-insecure-password-stdin)
  exec 3< "$DEMO_PASSWORD_FILE"
else
  PW_ARG=(-insecure-password-stdin)
  exec 3<&0
fi

call() {
  gnokey maketx call "$KEY" -pkgpath "$PKGPATH" \
    -gas-fee 1000000ugnot -gas-wanted 5000000 \
    -broadcast -chainid "$CHAIN" -remote "$REMOTE" \
    "${PW_ARG[@]}" "$@" <&3
}

hash_of() { printf '%s' "$1" | sha256sum | cut -d' ' -f1; }
wrong_at() { python3 -c "h='$1'; i=$2; print(h[:i]+('1' if h[i]!='1' else '2')+h[i+1:])"; }

H1="$(hash_of 'Countersign demo document one')"
H2="$(hash_of 'Countersign demo document two')"
H3="$(hash_of 'Countersign demo document three')"

echo "== deal 1: open (5 GNOT) =="
call -func Open -args "$SELLER" -args "$H1" -args "86400" -send "5000000ugnot"
echo "== deal 1: release with a hash differing at byte 28 =="
call -func Release -args "1" -args "$(wrong_at "$H1" 28)"
echo "== deal 1: release with the matching hash =="
call -func Release -args "1" -args "$H1"
echo "== deal 2: open (5 GNOT), then refuse at byte 10 =="
call -func Open -args "$SELLER" -args "$H2" -args "86400" -send "5000000ugnot"
call -func Release -args "2" -args "$(wrong_at "$H2" 10)"
echo "== deal 3: open (5 GNOT), leave awaiting =="
call -func Open -args "$SELLER" -args "$H3" -args "86400" -send "5000000ugnot"

echo
echo "Done. Verify with:"
echo "  gnokey query vm/qrender -data \"$PKGPATH:/\" -remote \"$REMOTE\""
echo "  gnokey query vm/qrender -data \"$PKGPATH:/deal/2\" -remote \"$REMOTE\""
