#!/usr/bin/env bash
# Countersign demo: reproduce the whole flow from scratch on a local chain.
#
# This is the brief section 10 flow:
#   1. start gnodev (a throwaway local chain, NOT the Onyx testnet)
#   2. deploy the realm
#   3. open deal 1, submit a matching hash, release it
#   4. open deal 2, submit a hash differing at byte 28, attempt release,
#      capture the refusal
#   5. open deal 3 and leave it awaiting
#   6. print the three render URLs and every transaction hash
#
# Nothing here touches the live Onyx deployment: the local chain is
# chain-id "dev" on ports 27657 (RPC) and 18888 (web), and the demo key is a
# throwaway key funded only on the local chain.
#
# Prerequisites: gno v1.8.1 (gno, gnokey, gnodev on PATH).
#
# Usage:
#   ./scripts/demo.sh
#
# Environment:
#   KEEP_RUNNING=1   leave gnodev running after the flow (default: 1, so the
#                    printed render URLs stay live). Set KEEP_RUNNING=0 to
#                    stop the node when the script exits.
#   WORKDIR          directory gnodev runs from (default: a fresh temp dir).
#                    It must NOT contain the realm: gnodev preloads packages
#                    from its workspace, and a preloaded realm makes the
#                    deploy step fail with "package already exists". The
#                    built-in examples are the workspace gnodev loads
#                    (do not pass -no-examples: with an empty workdir and no
#                    examples, gnodev refuses to start).
set -euo pipefail

export PATH="$HOME/.gno/bin:$PATH"
if [ -d "$HOME/.gno/src" ]; then
  export GNOROOT="$HOME/.gno/src"
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PKGDIR="${PKGDIR:-$SCRIPT_DIR/../realm/countersign}"
PKGPATH="gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2"
CHAINID="dev"
RPC="127.0.0.1:27657"
WEB="127.0.0.1:18888"
KEY="countersign-demo"
KEY_PASSWORD="demo"
# v2: Release is called by the seller, who submits their hash and claims
# payment on a match. So the demo needs a second throwaway key for the
# seller, funded on the local chain for gas.
SELLER_KEY="countersign-demo-seller"
SELLER_PASSWORD="demo"
KEEP_RUNNING="${KEEP_RUNNING:-1}"
WORKDIR="${WORKDIR:-$(mktemp -d /tmp/countersign-gnodev.XXXXXX)}"

hash_of() { printf '%s' "$1" | sha256sum | cut -d' ' -f1; }
wrong_at() { python3 -c "h='$1'; i=$2; print(h[:i]+('1' if h[i]!='1' else '2')+h[i+1:])"; }

# --- 0. demo keys (throwaway; funded only on the local chain) ---------------
if ! gnokey list 2>/dev/null | grep -q " $KEY "; then
  echo "== creating throwaway key $KEY =="
  printf '%s\n%s\n' "$KEY_PASSWORD" "$KEY_PASSWORD" \
    | gnokey add "$KEY" -nobackup -insecure-password-stdin >/dev/null
fi
if ! gnokey list 2>/dev/null | grep -q " $SELLER_KEY "; then
  echo "== creating throwaway key $SELLER_KEY =="
  printf '%s\n%s\n' "$SELLER_PASSWORD" "$SELLER_PASSWORD" \
    | gnokey add "$SELLER_KEY" -nobackup -insecure-password-stdin >/dev/null
fi
key_addr() { gnokey list 2>/dev/null | grep " $1 " | sed -n 's/.*addr: \(g1[0-9a-z]*\).*/\1/p' | head -n 1; }
BUYER="$(key_addr "$KEY")"
SELLER="$(key_addr "$SELLER_KEY")"
echo "buyer (demo key): $BUYER"
echo "seller (demo seller key): $SELLER"

# --- 1. start gnodev ---------------------------------------------------------
mkdir -p "$WORKDIR"
echo "== starting gnodev (chain $CHAINID, rpc $RPC, web $WEB) =="
echo "   workdir: $WORKDIR"
cd "$WORKDIR"
gnodev local \
  -node-rpc-listener "$RPC" \
  -web-listener "$WEB" \
  -chain-id "$CHAINID" \
  -no-watch \
  -add-account "$BUYER=100000000000ugnot" \
  -add-account "$SELLER=10000000000ugnot" \
  > "$WORKDIR/gnodev.log" 2>&1 &
GNODEV_PID=$!
cleanup() {
  if [ "${KEEP_RUNNING:-1}" = "0" ]; then
    echo "== stopping gnodev (pid $GNODEV_PID) =="
    kill "$GNODEV_PID" 2>/dev/null || true
  else
    echo "== gnodev left running (pid $GNODEV_PID, log $WORKDIR/gnodev.log) =="
    echo "   stop it with: kill $GNODEV_PID"
  fi
}
trap cleanup EXIT

echo -n "waiting for gnodev"
for _ in $(seq 1 60); do
  if curl -s -m 2 "http://$RPC/status" | grep -q "latest_block_height"; then
    echo " — up"
    break
  fi
  echo -n "."
  sleep 1
done
if ! curl -s -m 2 "http://$RPC/status" | grep -q "latest_block_height"; then
  echo
  echo "gnodev did not come up; last log lines:"
  tail -n 30 "$WORKDIR/gnodev.log"
  exit 1
fi

call() {
  # Runs a maketx call as the buyer and prints the whole output; the caller
  # greps the hash.
  printf '%s\n' "$KEY_PASSWORD" \
    | gnokey maketx call "$KEY" -pkgpath "$PKGPATH" \
      -gas-fee 1000000ugnot -gas-wanted 5000000 \
      -broadcast -chainid "$CHAINID" -remote "http://$RPC" \
      -insecure-password-stdin "$@"
}
callSeller() {
  # Same, as the seller (v2: Release is seller-called).
  printf '%s\n' "$SELLER_PASSWORD" \
    | gnokey maketx call "$SELLER_KEY" -pkgpath "$PKGPATH" \
      -gas-fee 1000000ugnot -gas-wanted 5000000 \
      -broadcast -chainid "$CHAINID" -remote "http://$RPC" \
      -insecure-password-stdin "$@"
}
txhash() { grep -E "TX HASH:" | awk '{print $3}'; }

H1="$(hash_of 'Countersign demo document one')"
H2="$(hash_of 'Countersign demo document two')"
H3="$(hash_of 'Countersign demo document three')"

# --- 2. deploy the realm -----------------------------------------------------
echo
echo "== deploying $PKGPATH =="
DEPLOY_OUT="$(printf '%s\n' "$KEY_PASSWORD" \
  | gnokey maketx addpkg "$KEY" -pkgpath "$PKGPATH" -pkgdir "$PKGDIR" \
    -gas-fee 100000ugnot -gas-wanted 50000000 \
    -chainid "$CHAINID" -remote "http://$RPC" \
    -insecure-password-stdin -broadcast)"
echo "$DEPLOY_OUT"
DEPLOY_TX="$(echo "$DEPLOY_OUT" | txhash)"
echo "deploy tx: $DEPLOY_TX"

# --- 3. deal 1: open, match, release ----------------------------------------
echo
echo "== deal 1: open (5 GNOT) =="
OUT="$(call -func Open -args "$SELLER" -args "$H1" -args "86400" -send "5000000ugnot")"
echo "$OUT"
OPEN1_TX="$(echo "$OUT" | txhash)"
echo "== deal 1: seller releases with the matching hash =="
OUT="$(callSeller -func Release -args "1" -args "$H1")"
echo "$OUT"
RELEASE1_TX="$(echo "$OUT" | txhash)"

# --- 4. deal 2: open, refuse at byte 28 --------------------------------------
echo
echo "== deal 2: open (5 GNOT) =="
OUT="$(call -func Open -args "$SELLER" -args "$H2" -args "86400" -send "5000000ugnot")"
echo "$OUT"
OPEN2_TX="$(echo "$OUT" | txhash)"
WRONG2="$(wrong_at "$H2" 28)"
echo "== deal 2: seller releases with a hash differing at byte 28 =="
echo "   submitted: $WRONG2"
OUT="$(callSeller -func Release -args "2" -args "$WRONG2")"
echo "$OUT"
REFUSE2_TX="$(echo "$OUT" | txhash)"

# --- 5. deal 3: open, leave awaiting ----------------------------------------
echo
echo "== deal 3: open (5 GNOT), leave awaiting =="
OUT="$(call -func Open -args "$SELLER" -args "$H3" -args "86400" -send "5000000ugnot")"
echo "$OUT"
OPEN3_TX="$(echo "$OUT" | txhash)"

# --- 6. render URLs, transaction hashes, and the proof -----------------------
echo
echo "=========================== done ==========================="
echo "Render URLs (live while gnodev runs):"
echo "  home:   http://$WEB/r/${PKGPATH#gno.land/r/}"
echo "  deal 1: http://$WEB/r/${PKGPATH#gno.land/r/}/deal/1"
echo "  deal 2: http://$WEB/r/${PKGPATH#gno.land/r/}/deal/2"
echo "  deal 3: http://$WEB/r/${PKGPATH#gno.land/r/}/deal/3"
echo
echo "Transaction hashes:"
echo "  deploy:    $DEPLOY_TX"
echo "  deal 1 open:    $OPEN1_TX"
echo "  deal 1 release: $RELEASE1_TX"
echo "  deal 2 open:    $OPEN2_TX"
echo "  deal 2 refusal: $REFUSE2_TX"
echo "  deal 3 open:    $OPEN3_TX"
echo
echo "Render output (read back from the chain):"
for id in 1 2 3; do
  echo "--- /deal/$id ---"
  gnokey query vm/qrender -data "$PKGPATH:/deal/$id" -remote "http://$RPC" 2>&1
done
