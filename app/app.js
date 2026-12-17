// Countersign web app — read-only viewer over the live realm.
// No wallet, no server: all state is read from the chain via the public
// RPC (abci_query / vm/qrender). Defaults to mainnet, with an Onyx testnet
// toggle. On Onyx, if the RPC is unreachable, the app falls back to a
// labelled snapshot of the real v2 testnet deals from Dec 12, 2026; the
// snapshot is never shown as mainnet data (seed tx hashes are Onyx-only).
// Actions are copy-paste gnokey commands (UI-UX.md §9 allowed cut: no Adena).
import { compareHashes } from './hashcompare.js';

const PKGPATH = 'gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2';
const NETWORKS = {
  mainnet: {
    label: 'Mainnet',
    rpc: 'https://rpc.gno.land',
    remote: 'https://rpc.gno.land:443',
    chainId: 'gnoland-1',
    gnoweb: 'https://gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2',
    gasFee: '10000ugnot',
    seed: false,
    evidence: 'docs/evidence/mainnet.md',
  },
  onyx: {
    label: 'Onyx testnet',
    rpc: 'https://rpc.onyx.testnets.gno.land:443',
    remote: 'https://rpc.onyx.testnets.gno.land:443',
    chainId: 'onyx-1',
    gnoweb: 'https://onyx.testnets.gno.land/r/g1md3dajjctt74kwahhnl6l475g328jws4zdexup/countersign/v2',
    gasFee: '1000000ugnot',
    seed: true,
    evidence: 'docs/evidence/m4-testnet.md',
  },
};
const SEED_HEIGHT = 1793075; // Onyx height at the last verified check, Dec 12 2026

// Seeded snapshot of the real live deals (docs/evidence/m4-testnet.md).
// Used when the RPC is unreachable, and as the source of transaction hashes
// (Render does not include tx hashes).
const SEED = [
  {
    id: 1, amountUgnot: 5000000, amount: '5 GNOT', status: 'Released', kind: 'released',
    buyer: 'g1md3dajjctt74kwahhnl6l475g328jws4zdexup',
    seller: 'g1un2pkcrt45gj6d5j9rw3xdka60h9j8ae344lqe',
    expiryHeight: 1879447,
    buyerHash: '5e03357c6b273231266c9c90bfdcef07462583a633dbca474af466947b4ae1b5',
    sellerHash: '5e03357c6b273231266c9c90bfdcef07462583a633dbca474af466947b4ae1b5',
    refusedHash: '5e03357c6b273231266c9c90bfdc1f07462583a633dbca474af466947b4ae1b5',
    firstDiff: 28, releasedAt: 1793059,
    openTx: 'uOXKW6EAUFmyz8Gt+4lJO2Zpgi81A1l4FwxmkOia9v0=', openHeight: 1793047,
    refusalTx: '2uWw/ARaV34cVh6Y83eutSqCbMvSOmyrIr9l2DJz3Is=', refusalHeight: 1793055,
    releaseTx: 'UOygsmhQUZVvBVjJb5DU3tyizqmIFVHG7km+H4lsrOE=', releaseHeight: 1793059,
  },
  {
    id: 2, amountUgnot: 5000000, amount: '5 GNOT', status: 'Refused at byte 10', kind: 'refused',
    buyer: 'g1md3dajjctt74kwahhnl6l475g328jws4zdexup',
    seller: 'g1un2pkcrt45gj6d5j9rw3xdka60h9j8ae344lqe',
    expiryHeight: 1879449,
    buyerHash: '8cea3d2949b7eba2ad0f68985c27690036a292a00f3200a80f478dca76e8d1ef',
    sellerHash: '8cea3d294907eba2ad0f68985c27690036a292a00f3200a80f478dca76e8d1ef',
    firstDiff: 10,
    openTx: 'HZ8deQy+JPDNcdHQ7O9y/ZcY8QVYOTM5wtpHK2bmJnA=', openHeight: 1793049,
    refusalTx: '+9Hh3nnNcxWtZ7tvHKa5KQ26+b7zfL8qyoMwiPZWH8M=', refusalHeight: 1793056,
  },
  {
    id: 3, amountUgnot: 5000000, amount: '5 GNOT', status: 'Awaiting', kind: 'awaiting',
    buyer: 'g1md3dajjctt74kwahhnl6l475g328jws4zdexup',
    seller: 'g1un2pkcrt45gj6d5j9rw3xdka60h9j8ae344lqe',
    expiryHeight: 1879450,
    buyerHash: 'db4c6b451baedba1e24ed9d899584fc11640984e40103a22b1d8c2c6033bdc36',
    sellerHash: '',
    openTx: '21lxWg3CTJeZVMfW4ALpdiMZE/W+joHKfwv2srDR66I=', openHeight: 1793050,
  },
  {
    id: 4, amountUgnot: 1000000, amount: '1 GNOT', status: 'Refunded', kind: 'refunded',
    buyer: 'g1md3dajjctt74kwahhnl6l475g328jws4zdexup',
    seller: 'g1un2pkcrt45gj6d5j9rw3xdka60h9j8ae344lqe',
    expiryHeight: 1793072,
    buyerHash: 'a936f5d6c78af4d8eb0f12322d1177c57dae39cd994afb298b695fc137d1a05e',
    sellerHash: '',
    openTx: 'y1au/uBhR6zT0v3G/GJjokd1LlpTuYqpVjZ9RYd6LSo=', openHeight: 1793052,
    refundTx: 'fvMsuZyhrRWKjUhg4h5zYAzIeSuffpEhPxXQciNCmUA=', refundHeight: 1793075,
  },
];
const SEED_BY_ID = Object.fromEntries(SEED.map((d) => [d.id, d]));

// ---------- chain reads ----------

function hexEncode(s) {
  return [...new TextEncoder().encode(s)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

// Fail fast so the labelled snapshot engages instead of hanging.
async function fetchTimeout(url, ms = 8000) {
  return fetch(url, { signal: AbortSignal.timeout(ms) });
}

async function rpcRender(net, path) {
  const data = '0x' + hexEncode(`${PKGPATH}:${path}`);
  const res = await fetchTimeout(`${net.rpc}/abci_query?path=vm/qrender&data=${data}`);
  if (!res.ok) throw new Error(`RPC HTTP ${res.status}`);
  const json = await res.json();
  const base = json?.result?.response?.ResponseBase;
  if (!base || base.Error) throw new Error('qrender error');
  return new TextDecoder().decode(Uint8Array.from(atob(base.Data), (c) => c.charCodeAt(0)));
}

async function rpcHeight(net) {
  const res = await fetchTimeout(`${net.rpc}/status`);
  if (!res.ok) throw new Error(`RPC HTTP ${res.status}`);
  const json = await res.json();
  return parseInt(json.result.sync_info.latest_block_height, 10);
}

function parseHome(md) {
  const rows = [];
  for (const m of md.matchAll(/\|\s*\[(\d+)\]\(\/deal\/\d+\)\s*\|\s*([0-9.]+ GNOT)\s*\|\s*([^|]+?)\s*\|\s*(\S+)\s*\|\s*(\d+)\s*\|/g)) {
    rows.push({ id: parseInt(m[1], 10), amount: m[2].trim(), status: m[3].trim(), buyerShort: m[4], expiryHeight: parseInt(m[5], 10) });
  }
  return rows;
}

function parseDeal(md) {
  const f = (re) => { const m = md.match(re); return m ? m[1].trim() : ''; };
  const status = f(/^\*\*Status:\*\*\s*(.+)$/m);
  const kind = status.startsWith('Refused') ? 'refused'
    : status === 'Awaiting' ? 'awaiting'
    : status === 'Released' ? 'released'
    : status === 'Refunded' ? 'refunded' : 'unknown';
  const buyerHash = (md.match(/## Buyer document\n\n```\n([0-9a-f]{64})\n```/) || [])[1] || '';
  const sellerBlock = md.match(/## Seller document\n\n(?:```\n([0-9a-f]{64})\n```|not submitted)/) || [];
  const releasedAt = (md.match(/at height (\d+)\./) || [])[1];
  return {
    status, kind,
    amount: f(/^\*\*Amount:\*\*\s*(.+)$/m),
    buyer: f(/^\*\*Buyer:\*\*\s*(\S+)$/m),
    seller: f(/^\*\*Seller:\*\*\s*(\S+)$/m),
    expiryHeight: parseInt(f(/^\*\*Expires at height:\*\*\s*(\d+)$/m) || '0', 10),
    buyerHash,
    sellerHash: sellerBlock[1] || '',
    firstDiff: status.startsWith('Refused') ? parseInt(status.replace('Refused at byte ', ''), 10) : -1,
    releasedAt: releasedAt ? parseInt(releasedAt, 10) : 0,
  };
}

async function loadDeals(net) {
  // Live first. Seed merge/fallback only on the network the seed came from
  // (Onyx): mainnet deal IDs would collide with seed IDs and corrupt the
  // Onyx tx hashes the seed supplies. An empty mainnet deal list is a
  // legitimate live result, not a failure.
  const home = await rpcRender(net, '/');
  const rows = parseHome(home);
  if (!rows.length && net.seed) throw new Error('no deals in home render');
  const deals = [];
  for (const row of rows) {
    try {
      const d = parseDeal(await rpcRender(net, `/deal/${row.id}`));
      if (!net.seed) {
        deals.push({ ...d, id: row.id, amountUgnot: null });
        continue;
      }
      const seed = SEED_BY_ID[row.id] || {};
      const merged = { ...seed, ...d, id: row.id, amountUgnot: seed.amountUgnot ?? null };
      // The live parse only knows firstDiff for refused deals; for a released
      // deal the refusal history (hash + character) comes from the seed.
      if (merged.kind !== 'refused' && seed.firstDiff != null) merged.firstDiff = seed.firstDiff;
      deals.push(merged);
    } catch {
      if (net.seed && SEED_BY_ID[row.id]) deals.push(SEED_BY_ID[row.id]);
    }
  }
  return deals.sort((a, b) => b.id - a.id);
}

// ---------- helpers ----------

const shortAddr = (a) => (a && a.length > 8 ? a.slice(0, 5) + '…' : a || '—');
const fmtUgnot = (u) => (u == null ? '' : `${(u / 1e6).toString().replace(/\.?0+$/, '')} GNOT`);

// Block time measures ~14s on Onyx; countdowns are approximate on both networks.
function fmtExpiry(expiryHeight, height) {
  const remaining = expiryHeight - height;
  if (remaining <= 0) return { text: 'expired', alert: true };
  const s = remaining * 14;
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  return { text: d > 0 ? `≈ ${d}d ${String(h).padStart(2, '0')}h` : `≈ ${h}h`, alert: s < 86400 };
}

function chip(d) {
  const label = d.kind === 'refused' ? `Refused at character ${d.firstDiff}` : d.status;
  return `<span class="chip ${d.kind}">${label}</span>`;
}

function copyBtn(text) {
  return `<button class="copy" data-copy="${encodeURIComponent(text)}">Copy</button>`;
}

function cmdBlock(text) {
  return `<div class="cmd"><pre>${text}</pre>${copyBtn(text)}</div>`;
}

function gnokeyCmd(func, args, send) {
  const net = NETWORKS[state.network];
  const lines = [
    `gnokey maketx call YOUR_KEY -pkgpath ${PKGPATH} \\`,
    `  -func ${func}${args.map((a) => ` -args "${a}"`).join('')} \\`,
  ];
  if (send) lines[1] += ` \\`;
  if (send) lines.push(`  -send "${send}" \\`);
  lines.push(`  -gas-fee ${net.gasFee} -gas-wanted 5000000 \\`);
  lines.push(`  -broadcast -chainid ${net.chainId} -remote ${net.remote}`);
  return lines.join('\n');
}

function compareHTML(buyerHash, sellerHash) {
  const r = compareHashes(buyerHash, sellerHash);
  const row = (who, groups, diffIdx) => `<div class="row"><span class="who">${who}</span><span class="groups">${groups
    .map((g, i) => `<span class="grp${i === Math.floor(diffIdx / 8) && diffIdx !== -1 ? ' diff' : ''}">${g}</span>`)
    .join(' ')}</span></div>`;
  const verdict = r.match
    ? `<div class="verdict match">MATCH · ${r.label}</div>`
    : `<div class="verdict mismatch">MISMATCH · ${r.label} · fingerprints differ from character ${r.diff}</div>`;
  return `<div class="compare" role="img" aria-label="${r.ariaLabel}">${row('Buyer', r.aGroups, r.diff)}${row('Seller', r.bGroups, r.diff)}${verdict}</div>`;
}

// ---------- state ----------

const state = { deals: null, live: false, height: 0, loading: true, network: 'mainnet', fellBack: false };
const app = document.getElementById('app');
const netBadge = document.getElementById('net-status');

async function init(network = 'mainnet', allowFallback = true) {
  state.network = network;
  state.loading = true;
  state.fellBack = false;
  netBadge.textContent = 'Reading the realm…';
  netBadge.className = 'badge';
  document.querySelectorAll('[data-network]').forEach((b) =>
    b.classList.toggle('active', b.dataset.network === network));
  render();
  const net = NETWORKS[network];
  const [deals, height] = await Promise.all([
    loadDeals(net).catch(() => null),
    rpcHeight(net).catch(() => (net.seed ? SEED_HEIGHT : 0)),
  ]);
  if (deals) {
    state.deals = deals;
    state.live = true;
    state.height = height;
  } else if (network === 'mainnet' && allowFallback) {
    // Mainnet unreadable (e.g. package still enabling): show Onyx live,
    // clearly badged, rather than an empty viewer. The toggle stays live.
    await init('onyx', false);
    state.fellBack = true;
    updateBadge();
    return;
  } else if (net.seed) {
    state.deals = SEED.slice().sort((a, b) => b.id - a.id);
    state.live = false;
    state.height = SEED_HEIGHT;
  } else {
    state.deals = [];
    state.live = false;
    state.height = height;
  }
  state.loading = false;
  updateBadge();
  render();
}

function updateBadge() {
  const net = NETWORKS[state.network];
  netBadge.textContent = state.live
    ? `Live · ${net.label} · height ${state.height.toLocaleString()}${state.fellBack ? ' · mainnet unavailable' : ''}`
    : net.seed
      ? 'Snapshot · Dec 12, 2026 · live data unavailable'
      : `${net.label} · live data unavailable`;
  netBadge.className = 'badge ' + (state.live ? 'live' : 'snap');
}

document.querySelectorAll('[data-network]').forEach((b) =>
  b.addEventListener('click', () => {
    if (b.dataset.network !== state.network) init(b.dataset.network, false);
  }));

function route() {
  const h = location.hash.replace(/^#/, '');
  const [_, page, arg] = h.split('/'); // h keeps its leading '/', e.g. '/deals/2'
  if (page === 'deals' && arg === 'new') return { view: 'new' };
  if (page === 'deals' && /^\d+$/.test(arg || '')) return { view: 'deal', id: parseInt(arg, 10) };
  if (page === 'receipt' && /^\d+$/.test(arg || '')) return { view: 'receipt', id: parseInt(arg, 10) };
  return { view: 'list' };
}

function render() {
  const r = route();
  if (state.loading) { app.innerHTML = '<p class="empty">Reading the realm…</p>'; return; }
  if (r.view === 'new') return renderNew();
  if (r.view === 'deal') return renderDeal(r.id);
  if (r.view === 'receipt') return renderReceipt(r.id);
  return renderList();
}

// ---------- screens ----------

function renderList() {
  const rows = state.deals.map((d) => {
    const exp = (d.kind === 'awaiting' || d.kind === 'refused')
      ? fmtExpiry(d.expiryHeight, state.height)
      : { text: '—', alert: false };
    return `<tr class="row" data-href="#/deals/${d.id}">
      <td class="mono">${d.id}</td>
      <td class="mono">${shortAddr(d.seller)}</td>
      <td class="amount">${d.amount}</td>
      <td>${chip(d)}</td>
      <td class="mono${exp.alert ? ' exp-alert' : ''}">${exp.text}</td>
    </tr>`;
  }).join('');
  app.innerHTML = `
    <h1>Deals</h1>
    <p class="lede">Escrow that pays when the documents agree. Every deal is public — no wallet, no login.</p>
    <div class="card" style="padding:0; overflow:hidden;">
      <table class="deals">
        <thead><tr><th>#</th><th>Counterparty</th><th class="amount">Amount</th><th>Status</th><th>Expires</th></tr></thead>
        <tbody>${rows || `<tr><td colspan="5" class="empty">${state.live ? 'No deals yet on this network. Open one and lock the funds.' : 'Live data unavailable on this network right now.'}</td></tr>`}</tbody>
      </table>
    </div>
    <div class="btn-row" style="justify-content:flex-start;"><a class="btn" href="#/deals/new">Open a deal</a></div>
    <p class="small">Realm: <span class="mono">${PKGPATH}</span> on ${NETWORKS[state.network].label} · <a href="${NETWORKS[state.network].gnoweb}" target="_blank" rel="noopener">view on gnoweb</a></p>`;
  app.querySelectorAll('tr.row').forEach((tr) => tr.addEventListener('click', () => { location.hash = tr.dataset.href; }));
}

function renderNew() {
  app.innerHTML = `
    <h1>Open a deal</h1>
    <p class="lede">Lock funds until the counterparty document fingerprint matches yours exactly.</p>
    <div class="card">
      <label class="field" for="amount">Amount (GNOT)</label>
      <input type="number" id="amount" min="0.000001" step="0.000001" placeholder="120" inputmode="decimal">
      <label class="field" for="seller">Counterparty (gno address)</label>
      <input type="text" id="seller" class="mono" placeholder="g1…" autocomplete="off">
      <div class="err-text" id="seller-err"></div>
      <label class="field">Your document</label>
      <div class="dropzone" id="dropzone" tabindex="0">
        <div>Drop a file here, or <u>browse</u></div>
        <div class="small">The file never leaves your browser — only its SHA-256 is used.</div>
        <div class="hash-out mono" id="hash-out"></div>
        <input type="file" id="file" hidden>
      </div>
      <label class="field">Expires in</label>
      <div class="radio-row" id="expiry">
        <label><input type="radio" name="exp" value="60480" checked> 7 days (≈ 60,480 blocks)</label>
        <label><input type="radio" name="exp" value="259200"> 30 days (≈ 259,200 blocks)</label>
        <label><input type="radio" name="exp" value="777600"> 90 days (≈ 777,600 blocks)</label>
      </div>
      <div class="err-text" id="form-err"></div>
      <div class="btn-row"><a class="btn secondary" href="#/deals">Cancel</a><button class="btn" id="open-btn">Open escrow</button></div>
    </div>
    <div id="cmd-panel"></div>`;

  const dz = document.getElementById('dropzone');
  const fileInput = document.getElementById('file');
  let docHash = '';
  const setHash = async (file) => {
    try {
      const buf = await file.arrayBuffer();
      const digest = await crypto.subtle.digest('SHA-256', buf);
      docHash = [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
      document.getElementById('hash-out').textContent = `SHA-256: ${docHash}`;
    } catch {
      document.getElementById('hash-out').textContent = 'This browser cannot hash files. Use gnokey or sha256sum instead.';
    }
  };
  dz.addEventListener('click', () => fileInput.click());
  dz.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') fileInput.click(); });
  fileInput.addEventListener('change', () => { if (fileInput.files[0]) setHash(fileInput.files[0]); });
  ['dragover', 'dragenter'].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.add('over'); }));
  ['dragleave', 'drop'].forEach((ev) => dz.addEventListener(ev, (e) => { e.preventDefault(); dz.classList.remove('over'); }));
  dz.addEventListener('drop', (e) => { if (e.dataTransfer.files[0]) setHash(e.dataTransfer.files[0]); });

  document.getElementById('open-btn').addEventListener('click', () => {
    const errEl = document.getElementById('form-err');
    const sellerEl = document.getElementById('seller');
    const amountVal = parseFloat(document.getElementById('amount').value);
    const seller = sellerEl.value.trim();
    const blocks = document.querySelector('input[name="exp"]:checked').value;
    errEl.textContent = '';
    if (!amountVal || amountVal <= 0) { errEl.textContent = 'Enter an amount greater than zero.'; return; }
    if (!/^g1[0-9a-z]{38}$/.test(seller)) { errEl.textContent = 'Enter a valid gno address (g1 followed by 38 characters).'; sellerEl.classList.add('err'); return; }
    if (!/^[0-9a-f]{64}$/.test(docHash)) { errEl.textContent = 'Drop a document first — its SHA-256 is the hash the escrow checks.'; return; }
    const ugnot = Math.round(amountVal * 1e6);
    const cmd = gnokeyCmd('Open', [seller, docHash, blocks], `${ugnot}ugnot`);
    document.getElementById('cmd-panel').innerHTML = `
      <div class="card">
        <h3>Open ${amountVal} GNOT?</h3>
        <p>This locks <strong>${amountVal} GNOT</strong> in the realm until the seller is paid or you refund after expiry. It cannot be undone.</p>
        ${state.network === 'onyx'
          ? '<p class="small">This viewer is read-only — signing happens in your terminal. Fund your key first at <a href="https://faucet.gno.land" target="_blank" rel="noopener">faucet.gno.land</a> (100 GNOT per claim), then run:</p>'
          : '<p class="small">This viewer is read-only — signing happens in your terminal. This is mainnet: the command spends real GNOT from your key. Check the amount, then run:</p>'}
        ${cmdBlock(cmd)}
        <p class="small">Replace <span class="mono">YOUR_KEY</span> with your gnokey key name.</p>
      </div>`;
    document.getElementById('cmd-panel').scrollIntoView({ behavior: 'smooth' });
  });
}

function renderDeal(id) {
  const d = state.deals.find((x) => x.id === id);
  if (!d) { app.innerHTML = `<h1>Deal not found</h1><p><a href="#/deals">Back to all deals</a></p>`; return; }
  const exp = (d.kind === 'awaiting' || d.kind === 'refused') ? fmtExpiry(d.expiryHeight, state.height) : null;
  const lede = d.kind === 'released'
    ? `${d.amount} paid to the seller at height ${(d.releasedAt || d.releaseHeight || 0).toLocaleString()}.`
    : d.kind === 'refunded'
      ? `${d.amount} returned to the buyer.`
      : `${d.amount} locked until block ${d.expiryHeight.toLocaleString()} (${exp.text}).`;
  const statusLine = {
    awaiting: 'Awaiting second document',
    refused: `Refused — fingerprints differ from character ${d.firstDiff}`,
    released: 'Released',
    refunded: 'Refunded',
  }[d.kind] || d.status;

  let body = '';
  if (d.kind === 'awaiting') {
    body = `<div class="hashplate">
      <div class="plate"><h4>Your document</h4><div class="hash">${d.buyerHash}</div><div class="small">submitted by the buyer</div></div>
      <div class="plate"><h4>Counterparty document</h4><div class="empty">— waiting</div></div>
    </div>
    <p class="small">Release is possible only when both hashes are identical.</p>`;
  } else if (d.kind === 'refused') {
    body = compareHTML(d.buyerHash, d.sellerHash)
      + `<p>No release is possible for this pair. The seller can submit a corrected document; the buyer can refund after expiry.</p>`;
  } else if (d.kind === 'released') {
    body = compareHTML(d.buyerHash, d.sellerHash)
      + (d.refusedHash ? `<p class="small">This deal was first refused, the fingerprints differing from character ${d.firstDiff} — the seller hash below did not match — then released with the corrected document.</p>` + compareHTML(d.buyerHash, d.refusedHash) : '');
  } else {
    body = `<div class="hashplate">
      <div class="plate"><h4>Your document</h4><div class="hash">${d.buyerHash}</div></div>
      <div class="plate"><h4>Counterparty document</h4><div class="empty">— never submitted</div></div>
    </div>`;
  }

  let actions = '';
  if (d.kind === 'awaiting' || d.kind === 'refused') {
    actions = `
    <h2>Submit the counterparty document</h2>
    <div class="card">
      <p class="small">Paste the SHA-256 of the delivered document. If it matches the buyer's hash exactly, the seller is paid; if not, the refusal is recorded with both fingerprints and the first character where they differ.</p>
      <label class="field" for="seller-hash">Document hash (64 hex characters)</label>
      <input type="text" id="seller-hash" class="mono" placeholder="a3f1…64chars" autocomplete="off" maxlength="64">
      <div class="err-text" id="hash-err"></div>
      <div class="btn-row"><button class="btn" id="release-btn">Release ${d.amount}</button></div>
      <div id="release-panel"></div>
    </div>
    <h2>Refund</h2>
    <div class="card">
      <p class="small">${exp && exp.alert && d.expiryHeight <= state.height
        ? 'The deadline passed without a matching pair. Refund is available to the buyer.'
        : `Refund is available to the buyer after block ${d.expiryHeight.toLocaleString()} (current height ${state.height.toLocaleString()}).`}</p>
      ${d.expiryHeight <= state.height ? `<div class="btn-row"><button class="btn secondary" id="refund-btn">Show refund command</button></div><div id="refund-panel"></div>` : ''}
    </div>`;
  }

  app.innerHTML = `
    <h1>Deal ${d.id} · ${statusLine}</h1>
    <p class="lede">${lede}</p>
    <dl class="kv">
      <dt>Amount</dt><dd>${d.amount}</dd>
      <dt>Buyer</dt><dd class="mono">${d.buyer}</dd>
      <dt>Seller</dt><dd class="mono">${d.seller}</dd>
      <dt>Expires at height</dt><dd class="mono">${d.expiryHeight.toLocaleString()}</dd>
      <dt>Opened</dt><dd class="mono">${d.openTx ? `tx ${d.openTx} @ ${d.openHeight}` : '—'}</dd>
    </dl>
    ${body}
    ${actions}
    ${(d.kind === 'released' || d.kind === 'refunded') ? `<p><a class="btn secondary" href="#/receipt/${d.id}">View receipt</a></p>` : ''}
    <p><a href="#/deals">← Back to all deals</a></p>`;

  const releaseBtn = document.getElementById('release-btn');
  if (releaseBtn) {
    releaseBtn.addEventListener('click', () => {
      const h = document.getElementById('seller-hash').value.trim().toLowerCase();
      const errEl = document.getElementById('hash-err');
      if (!/^[0-9a-f]{64}$/.test(h)) { errEl.textContent = 'Enter 64 lowercase hex characters.'; return; }
      errEl.textContent = '';
      const cmd = gnokeyCmd('Release', [String(d.id), h], null);
      document.getElementById('release-panel').innerHTML = `
        <div class="card" style="margin-top:16px;">
          <h3>Release ${d.amount}?</h3>
          <p>This sends the locked amount to <span class="mono">${d.seller}</span> and closes the deal. It cannot be undone. If the hash differs, no money moves and the refusal is recorded with both fingerprints and the first character where they differ.</p>
          ${cmdBlock(cmd)}
          <p class="small">Replace <span class="mono">YOUR_KEY</span> with the seller's gnokey key name.</p>
        </div>`;
    });
  }
  const refundBtn = document.getElementById('refund-btn');
  if (refundBtn) {
    refundBtn.addEventListener('click', () => {
      const cmd = gnokeyCmd('Refund', [String(d.id)], null);
      document.getElementById('refund-panel').innerHTML = `
        <div class="card" style="margin-top:16px;">
          <h3>Refund ${d.amount}?</h3>
          <p>This returns the locked amount to the buyer and closes the deal. It cannot be undone.</p>
          ${cmdBlock(cmd)}
        </div>`;
    });
  }
}

function renderReceipt(id) {
  const d = state.deals.find((x) => x.id === id);
  if (!d || (d.kind !== 'released' && d.kind !== 'refunded')) {
    app.innerHTML = `<h1>No receipt</h1><p>This deal has not settled yet.</p><p><a href="#/deals">Back to all deals</a></p>`;
    return;
  }
  const settled = d.kind === 'released'
    ? { label: 'Released', height: d.releasedAt || d.releaseHeight, tx: d.releaseTx }
    : { label: 'Refunded', height: d.refundHeight, tx: d.refundTx };
  app.innerHTML = `
    <div class="receipt">
      <h1>Receipt · Deal ${d.id}</h1>
      <div class="card">
        <dl class="kv">
          <dt>Result</dt><dd>${settled.label}</dd>
          <dt>Amount</dt><dd>${d.amount}</dd>
          <dt>Counterparty</dt><dd class="mono">${d.seller}</dd>
          <dt>Buyer hash</dt><dd class="mono">${d.buyerHash}</dd>
          ${d.sellerHash ? `<dt>Seller hash</dt><dd class="mono">${d.sellerHash}</dd>` : ''}
          <dt>Block height</dt><dd class="mono">${settled.height ? settled.height.toLocaleString() : '—'}</dd>
          <dt>Transaction</dt><dd class="mono">${settled.tx || `see ${NETWORKS[state.network].evidence}`}</dd>
        </dl>
        <p class="seal-line settled">Settled. This deal is closed.</p>
      </div>
      <div class="btn-row" style="justify-content:flex-start;">
        <button class="btn secondary" onclick="window.print()">Print</button>
        <a class="btn secondary" href="#/deals/${d.id}">Back to deal</a>
      </div>
    </div>`;
}

// Copy buttons (event delegation)
document.addEventListener('click', async (e) => {
  const btn = e.target.closest('[data-copy]');
  if (!btn) return;
  const text = decodeURIComponent(btn.dataset.copy);
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text; document.body.appendChild(ta); ta.select();
    document.execCommand('copy'); ta.remove();
  }
  btn.textContent = 'Copied';
  setTimeout(() => { btn.textContent = 'Copy'; }, 1500);
});

window.addEventListener('hashchange', render);
init();
