import test from 'node:test';
import assert from 'node:assert/strict';
import { CATEGORIES, COUNTS, SNACKS, VALID_FILTERS, deepFreeze, getSnacksPayload } from '../src/data/snacks.js';

test('SNACKS contains 9 items with 3 items per category', () => {
  assert.equal(SNACKS.length, 9);
  assert.deepEqual(CATEGORIES, ['sweet', 'savory', 'drinks']);
  assert.deepEqual(VALID_FILTERS, ['all', 'sweet', 'savory', 'drinks']);
  assert.deepEqual(COUNTS, { all: 9, sweet: 3, savory: 3, drinks: 3 });

  const ids = new Set(SNACKS.map((s) => s.id));
  assert.equal(ids.size, 9);

  for (const snack of SNACKS) {
    assert.ok(snack.name.length > 0);
    assert.ok(snack.tagline.length > 0);
    assert.match(snack.image, /^\/images\/[a-z0-9-]+\.png$/);
  }
});

test('SNACKS and getSnacksPayload outputs are deeply immutable', () => {
  assert.equal(Object.isFrozen(SNACKS), true);
  assert.equal(Object.isFrozen(COUNTS), true);

  for (const snack of SNACKS) {
    assert.equal(Object.isFrozen(snack), true);
    assert.throws(() => {
      snack.name = 'Mutated';
    }, TypeError);
  }

  assert.throws(() => {
    SNACKS.push({ id: 'extra' });
  }, TypeError);

  const payload = getSnacksPayload('sweet');
  assert.equal(payload.ok, true);
  assert.equal(Object.isFrozen(payload), true);
  assert.equal(Object.isFrozen(payload.data), true);
  assert.equal(Object.isFrozen(payload.data.items), true);
  assert.throws(() => {
    payload.data.items.pop();
  }, TypeError);

  const custom = deepFreeze({ nested: { arr: [1, 2] } });
  assert.equal(Object.isFrozen(custom.nested.arr), true);
});

test('getSnacksPayload filters by category and rejects invalid categories', () => {
  const allResult = getSnacksPayload();
  assert.equal(allResult.ok, true);
  assert.equal(allResult.data.activeCategory, 'all');
  assert.equal(allResult.data.items.length, 9);

  for (const category of ['sweet', 'savory', 'drinks']) {
    const res = getSnacksPayload(category.toUpperCase());
    assert.equal(res.ok, true);
    assert.equal(res.data.activeCategory, category);
    assert.equal(res.data.items.length, 3);
    assert.ok(res.data.items.every((item) => item.category === category));
    assert.deepEqual(res.data.counts, { all: 9, sweet: 3, savory: 3, drinks: 3 });
  }

  const invalid = getSnacksPayload('spicy');
  assert.equal(invalid.ok, false);
  assert.match(invalid.error, /Invalid category/);
});

