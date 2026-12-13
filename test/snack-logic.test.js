import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildFilterSearch,
  filterSnacks,
  formatCounts,
  parseFilterFromSearch,
  pickRandomSnack,
} from '../public/js/snack-logic.js';

const SAMPLE = Object.freeze([
  Object.freeze({ id: 'a', category: 'sweet' }),
  Object.freeze({ id: 'b', category: 'sweet' }),
  Object.freeze({ id: 'c', category: 'savory' }),
  Object.freeze({ id: 'd', category: 'drinks' }),
]);

test('parseFilterFromSearch and buildFilterSearch handle valid and invalid queries', () => {
  assert.equal(parseFilterFromSearch(''), 'all');
  assert.equal(parseFilterFromSearch('?filter=sweet'), 'sweet');
  assert.equal(parseFilterFromSearch('?filter=SAVORY'), 'savory');
  assert.equal(parseFilterFromSearch('?filter=drinks'), 'drinks');
  assert.equal(parseFilterFromSearch('?filter=unknown'), 'all');

  assert.equal(buildFilterSearch('all'), '');
  assert.equal(buildFilterSearch('sweet'), '?filter=sweet');
  assert.equal(buildFilterSearch('invalid'), '');
});

test('filterSnacks returns frozen filtered subsets without mutating input', () => {
  const all = filterSnacks(SAMPLE, 'all');
  assert.equal(all.length, 4);
  assert.equal(Object.isFrozen(all), true);

  const sweet = filterSnacks(SAMPLE, 'sweet');
  assert.deepEqual(
    sweet.map((item) => item.id),
    ['a', 'b'],
  );
  assert.equal(Object.isFrozen(sweet), true);

  const invalidInput = filterSnacks(null, 'sweet');
  assert.deepEqual(invalidInput, []);
});

test('pickRandomSnack selects within active list and avoids repeating current pick', () => {
  assert.equal(pickRandomSnack([], null), null);
  assert.deepEqual(pickRandomSnack([SAMPLE[0]], 'a'), SAMPLE[0]);

  const twoSweets = filterSnacks(SAMPLE, 'sweet');
  const nextPick = pickRandomSnack(twoSweets, 'a', () => 0);
  assert.equal(nextPick.id, 'b');

  const upperBoundPick = pickRandomSnack(SAMPLE, 'a', () => 0.9999);
  assert.equal(upperBoundPick.id, 'd');
});

test('formatCounts normalizes and freezes counts safely', () => {
  const counts = formatCounts({ all: 9, sweet: 3, savory: 3, drinks: 3 });
  assert.equal(Object.isFrozen(counts), true);
  assert.deepEqual(counts, { all: 9, sweet: 3, savory: 3, drinks: 3 });

  const fallback = formatCounts(null);
  assert.deepEqual(fallback, { all: 0, sweet: 0, savory: 0, drinks: 0 });
});

