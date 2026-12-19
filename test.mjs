import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createStore, offerSlot, accept } from './waitlist.mjs';

const jitter = () => new Promise((r) => setTimeout(r, Math.random() * 5));

test('exactly one of many simultaneous claims wins, 50 rounds', async () => {
  for (let round = 0; round < 50; round++) {
    const store = createStore(jitter);
    const tokens = offerSlot(store, 's', ['a', 'b', 'c', 'd', 'e'], 0);
    const results = await Promise.all(tokens.map((t) => accept(store, t, 1)));
    assert.equal(results.filter((r) => r === 'BOOKED').length, 1);
    assert.equal(results.filter((r) => r === 'SLOT_TAKEN').length, 4);
  }
});
test('a double click does not book twice', async () => {
  const store = createStore(jitter);
  const [t] = offerSlot(store, 's', ['a'], 0);
  const results = await Promise.all([accept(store, t, 1), accept(store, t, 1)]);
  assert.deepEqual(results.sort(), ['ALREADY_YOURS', 'BOOKED']);
});
test('expired and unknown offers are refused without writing a claim', async () => {
  const store = createStore();
  const [t] = offerSlot(store, 's', ['a'], 0, 10);
  assert.equal(await accept(store, t, 600000), 'EXPIRED');
  assert.equal(await accept(store, 'nope', 0), 'UNKNOWN_OFFER');
  assert.equal(store.claims.length, 0);
});
test('different times do not block each other', async () => {
  const store = createStore();
  const [a] = offerSlot(store, 's1', ['a'], 0); const [b] = offerSlot(store, 's2', ['b'], 0);
  assert.deepEqual([await accept(store, a, 1), await accept(store, b, 1)], ['BOOKED', 'BOOKED']);
});
