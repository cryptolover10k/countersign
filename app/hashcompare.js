// HashCompare — pure logic for the Countersign web app (no DOM).
// Shared by app.js and the node:test suite. Positions are hex character
// indexes into the 64-character fingerprints. (The realm's own strings
// call the position a "byte"; the viewer says "character", which is what
// it is. The position proves the fingerprints differ; it does not locate
// the change in the document.)

export function firstDiff(a, b) {
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) {
    if (a[i] !== b[i]) return i;
  }
  return a.length === b.length ? -1 : n;
}

// Split a hash into groups of 8 hex characters for column display.
export function groupHash(h) {
  const groups = [];
  for (let i = 0; i < h.length; i += 8) groups.push(h.slice(i, i + 8));
  return groups;
}

// Compare two hashes. Returns the grouped hashes, the index of the first
// differing hex character (-1 when identical), and how many leading hex
// characters match.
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
        ? `all ${total} hex characters match`
        : `first ${identical} of ${total} hex characters match`,
    ariaLabel:
      diff === -1
        ? `all ${total} hex characters match`
        : `first ${identical} of ${total} hex characters match, fingerprints differ from character ${diff}`,
  };
}
