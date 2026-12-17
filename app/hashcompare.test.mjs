// Unit tests for HashCompare logic, independent of the realm.
// Run: node --test app/hashcompare.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { firstDiff, groupHash, compareHashes } from './hashcompare.js';

const A = '5e03357c6b273231266c9c90bfdcef07462583a633dbca474af466947b4ae1b5'; // deal 1 buyer hash

test('equal hashes match, 64 of 64 identical', () => {
  const r = compareHashes(A, A);
  assert.equal(r.diff, -1);
  assert.equal(r.identical, 64);
  assert.equal(r.match, true);
  assert.equal(r.label, 'all 64 hex characters match');
});

test('difference at index 0', () => {
  const b = '0' + A.slice(1);
  assert.equal(firstDiff(A, b), 0);
  assert.equal(compareHashes(A, b).identical, 0);
});

test('difference at index 63', () => {
  const b = A.slice(0, 63) + (A[63] === '0' ? '1' : '0');
  assert.equal(firstDiff(A, b), 63);
  assert.equal(compareHashes(A, b).identical, 63);
});

test('single-nibble difference (one bit) at character 28', () => {
  // Live deal 1 refusal: character 28 differs by one nibble (0 -> 1).
  const wrong = A.slice(0, 28) + '1' + A.slice(29);
  const r = compareHashes(A, wrong);
  assert.equal(r.diff, 28);
  assert.equal(r.identical, 28);
  assert.equal(r.label, 'first 28 of 64 hex characters match');
  assert.equal(r.ariaLabel, 'first 28 of 64 hex characters match, fingerprints differ from character 28');
});

test('live deal 2 refusal: fingerprints differ from character 10', () => {
  const h2 = '8cea3d2949b7eba2ad0f68985c27690036a292a00f3200a80f478dca76e8d1ef';
  const wrong2 = '8cea3d294907eba2ad0f68985c27690036a292a00f3200a80f478dca76e8d1ef';
  const r = compareHashes(h2, wrong2);
  assert.equal(r.diff, 10);
  assert.equal(r.identical, 10);
});

test('empty guard', () => {
  assert.equal(firstDiff('', ''), -1);
  assert.equal(compareHashes('', '').identical, 0);
});

test('groupHash splits into 8 groups of 8', () => {
  const g = groupHash(A);
  assert.equal(g.length, 8);
  assert.ok(g.every((x) => x.length === 8));
  assert.equal(g.join(''), A);
  assert.equal(g[0], '5e03357c');
});
