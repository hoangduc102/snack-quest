export const VALID_FILTERS = Object.freeze(['all', 'sweet', 'savory', 'drinks']);

/**
 * Parses the active filter from a URL search string (e.g., "?filter=sweet").
 * Falls back to "all" for missing or unrecognized values.
 */
export function parseFilterFromSearch(search = '') {
  const params = new URLSearchParams(search);
  const raw = (params.get('filter') ?? '').trim().toLowerCase();
  return VALID_FILTERS.includes(raw) ? raw : 'all';
}

/**
 * Builds the URL search string for the selected filter.
 */
export function buildFilterSearch(filter = 'all') {
  const normalized = String(filter ?? 'all').trim().toLowerCase();
  if (!VALID_FILTERS.includes(normalized) || normalized === 'all') {
    return '';
  }
  return `?filter=${encodeURIComponent(normalized)}`;
}

/**
 * Returns an immutable filtered view of the snack list without mutating inputs.
 */
export function filterSnacks(items, activeFilter = 'all') {
  if (!Array.isArray(items)) {
    return Object.freeze([]);
  }

  const normalized = String(activeFilter ?? 'all').trim().toLowerCase();
  if (!VALID_FILTERS.includes(normalized) || normalized === 'all') {
    return Object.freeze([...items]);
  }

  return Object.freeze(items.filter((item) => item && item.category === normalized));
}

/**
 * Picks a random snack from the active list, avoiding repeating currentHighlightId
 * whenever more than one item is available.
 */
export function pickRandomSnack(items, currentHighlightId = null, rng = Math.random) {
  if (!Array.isArray(items) || items.length === 0) {
    return null;
  }

  if (items.length === 1) {
    return items[0];
  }

  const candidates = items.filter((item) => item && item.id !== currentHighlightId);
  const pool = candidates.length > 0 ? candidates : items;
  const rawIndex = Math.floor(rng() * pool.length);
  const safeIndex = Math.min(pool.length - 1, Math.max(0, rawIndex));
  return pool[safeIndex];
}

/**
 * Normalizes and freezes the category counts object.
 */
export function formatCounts(counts) {
  const safe = counts && typeof counts === 'object' ? counts : {};
  return Object.freeze({
    all: Number.isFinite(Number(safe.all)) ? Number(safe.all) : 0,
    sweet: Number.isFinite(Number(safe.sweet)) ? Number(safe.sweet) : 0,
    savory: Number.isFinite(Number(safe.savory)) ? Number(safe.savory) : 0,
    drinks: Number.isFinite(Number(safe.drinks)) ? Number(safe.drinks) : 0,
  });
}

