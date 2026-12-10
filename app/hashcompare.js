// HashCompare — pure logic for the Countersign web app (no DOM).
// Shared by app.js and the node:test suite. The realm's firstDiff counts
// characters of the 64-hex strings and calls them bytes; this does the same.

export function firstDiff(a, b) {
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) {
    if (a[i] !== b[i]) return i;
  }
  return a.length === b.length ? -1 : n;
}

// Split a hash into 4-byte groups (8 hex characters each) for column display.
export function groupHash(h) {
  const groups = [];
  for (let i = 0; i < h.length; i += 8) groups.push(h.slice(i, i + 8));
  return groups;
}

// Compare two hashes. Returns the grouped hashes, the index of the first
// differing character (-1 when identical), and the count of identical bytes.
export function compareHashes(buyerHash, sellerHash) {
  const total = buyerHash.length;
  const diff = firstDiff(buyerHash, sellerHash);
  const identical = diff === -1 ? total : diff;
  return {
    aGroups: groupHash(buyerHash),
    bGroups: groupHash(sellerHash),
    diff,
    identical,
    total,
    match: diff === -1,
    label:
      diff === -1
        ? `${total} of ${total} bytes identical`
        : `${identical} of ${total} bytes identical`,
    ariaLabel:
      diff === -1
        ? `${total} of ${total} bytes identical`
        : `${identical} of ${total} bytes identical, first difference at byte ${diff}`,
  };
}
