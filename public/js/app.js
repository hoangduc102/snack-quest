import {
  VALID_FILTERS,
  buildFilterSearch,
  filterSnacks,
  formatCounts,
  parseFilterFromSearch,
  pickRandomSnack,
} from './snack-logic.js';

const FILTER_LABELS = Object.freeze({
  all: 'All',
  sweet: 'Sweet',
  savory: 'Savory',
  drinks: 'Drinks',
});

const CATEGORY_ICONS = Object.freeze({
  sweet: '🍰',
  savory: '🥨',
  drinks: '🥤',
});

const state = {
  snacks: Object.freeze([]),
  counts: formatCounts({}),
  activeFilter: parseFilterFromSearch(window.location.search),
  highlightedId: null,
  isLoading: true,
  errorMessage: '',
};

const elements = {
  filterGroup: document.getElementById('filter-group'),
  surpriseBtn: document.getElementById('surprise-btn'),
  clearPickBtn: document.getElementById('clear-pick-btn'),
  spotlightBanner: document.getElementById('spotlight-banner'),
  spotlightText: document.getElementById('spotlight-text'),
  errorBanner: document.getElementById('error-banner'),
  errorText: document.getElementById('error-text'),
  retryBtn: document.getElementById('retry-btn'),
  statusText: document.getElementById('status-text'),
  snackGrid: document.getElementById('snack-grid'),
};

function syncFilterUrl(filter) {
  const nextSearch = buildFilterSearch(filter);
  const nextUrl = `${window.location.pathname}${nextSearch}${window.location.hash}`;
  window.history.replaceState(null, '', nextUrl);
}

function renderFilters() {
  elements.filterGroup.innerHTML = '';

  for (const key of VALID_FILTERS) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'filter-pill';
    button.dataset.filter = key;

    const isActive = state.activeFilter === key;
    if (isActive) {
      button.classList.add('is-active');
    }

    button.setAttribute('aria-pressed', String(isActive));
    button.disabled = state.isLoading || Boolean(state.errorMessage);

    const labelSpan = document.createElement('span');
    labelSpan.textContent = FILTER_LABELS[key];

    const countSpan = document.createElement('span');
    countSpan.className = 'filter-count';
    countSpan.textContent = String(state.counts[key] ?? 0);

    button.append(labelSpan, countSpan);
    button.addEventListener('click', () => handleFilterSelect(key));
    elements.filterGroup.append(button);
  }
}

function renderSpotlight(visibleSnacks) {
  const picked = visibleSnacks.find((item) => item.id === state.highlightedId) ?? null;

  if (!picked) {
    elements.spotlightBanner.hidden = true;
    elements.spotlightText.textContent = '';
    return;
  }

  elements.spotlightBanner.hidden = false;
  elements.spotlightText.textContent = `Today's pick: ${picked.name} (${picked.categoryLabel})`;
}

function renderError() {
  if (!state.errorMessage) {
    elements.errorBanner.hidden = true;
    elements.errorText.textContent = '';
    return;
  }

  elements.errorBanner.hidden = false;
  elements.errorText.textContent = state.errorMessage;
}

function createMediaFallback(item) {
  const fallback = document.createElement('div');
  fallback.className = 'img-fallback';
  fallback.setAttribute('role', 'img');
  fallback.setAttribute('aria-label', `${item.name} (${item.categoryLabel}) preview unavailable`);

  const icon = document.createElement('span');
  icon.className = 'img-fallback-icon';
  icon.textContent = CATEGORY_ICONS[item.category] ?? '🍽️';

  const caption = document.createElement('span');
  caption.className = 'img-fallback-text';
  caption.textContent = `${item.categoryLabel} photo unavailable`;

  fallback.append(icon, caption);
  return fallback;
}

function createSnackCard(item, isHighlighted) {
  const card = document.createElement('article');
  card.className = 'snack-card';
  card.dataset.snackId = item.id;
  card.dataset.category = item.category;

  if (isHighlighted) {
    card.classList.add('is-highlighted');
  }

  const media = document.createElement('div');
  media.className = 'card-media';

  const img = document.createElement('img');
  img.src = item.image;
  img.alt = item.alt || item.name;
  img.loading = 'lazy';
  img.decoding = 'async';
  img.addEventListener('error', () => {
    media.replaceChildren(createMediaFallback(item));
  });

  media.append(img);

  if (isHighlighted) {
    const pickBadge = document.createElement('span');
    pickBadge.className = 'pick-badge';
    pickBadge.textContent = 'Picked for you';
    media.append(pickBadge);
  }

  const body = document.createElement('div');
  body.className = 'card-body';

  const metaRow = document.createElement('div');
  metaRow.className = 'card-meta';

  const categoryPill = document.createElement('span');
  categoryPill.className = `category-badge category-${item.category}`;
  categoryPill.textContent = item.categoryLabel;
  metaRow.append(categoryPill);

  const title = document.createElement('h2');
  title.className = 'card-title';
  title.textContent = item.name;

  const tagline = document.createElement('p');
  tagline.className = 'card-tagline';
  tagline.textContent = item.tagline;

  body.append(metaRow, title, tagline);
  card.append(media, body);
  return card;
}

function renderGrid(visibleSnacks) {
  elements.snackGrid.innerHTML = '';

  if (state.isLoading) {
    elements.statusText.textContent = 'Loading curated snacks...';
    for (let i = 0; i < 3; i += 1) {
      const skeleton = document.createElement('div');
      skeleton.className = 'snack-card skeleton-card';
      skeleton.setAttribute('aria-hidden', 'true');
      elements.snackGrid.append(skeleton);
    }
    return;
  }

  if (state.errorMessage) {
    elements.statusText.textContent = 'Unable to display snacks right now.';
    return;
  }

  if (visibleSnacks.length === 0) {
    elements.statusText.textContent = 'No snacks found for this filter.';
    return;
  }

  const activeLabel = FILTER_LABELS[state.activeFilter] ?? 'All';
  elements.statusText.textContent = `Showing ${visibleSnacks.length} ${activeLabel.toLowerCase()} ${visibleSnacks.length === 1 ? 'item' : 'items'}`;

  for (const item of visibleSnacks) {
    const isHighlighted = item.id === state.highlightedId;
    elements.snackGrid.append(createSnackCard(item, isHighlighted));
  }
}

function render() {
  const visibleSnacks = filterSnacks(state.snacks, state.activeFilter);
  const canInteract = !state.isLoading && !state.errorMessage && visibleSnacks.length > 0;

  elements.surpriseBtn.disabled = !canInteract;
  renderError();
  renderFilters();
  renderSpotlight(visibleSnacks);
  renderGrid(visibleSnacks);
}

function handleFilterSelect(nextFilter) {
  if (nextFilter === state.activeFilter) {
    return;
  }

  state.activeFilter = nextFilter;
  syncFilterUrl(nextFilter);

  const visible = filterSnacks(state.snacks, nextFilter);
  const stillVisible = visible.some((item) => item.id === state.highlightedId);
  if (!stillVisible) {
    state.highlightedId = null;
  }

  render();
}

function handleSurpriseMe() {
  const visible = filterSnacks(state.snacks, state.activeFilter);
  const picked = pickRandomSnack(visible, state.highlightedId);
  if (!picked) {
    return;
  }

  state.highlightedId = picked.id;
  render();

  const card = elements.snackGrid.querySelector(`[data-snack-id="${CSS.escape(picked.id)}"]`);
  if (card) {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    card.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'nearest',
    });
  }
}

function handleClearPick() {
  state.highlightedId = null;
  render();
}

async function loadSnacks() {
  state.isLoading = true;
  state.errorMessage = '';
  render();

  try {
    const response = await fetch('/get', {
      method: 'GET',
      headers: { Accept: 'application/json' },
    });

    if (!response.ok) {
      throw new Error(`Request failed with status ${response.status}`);
    }

    const payload = await response.json();
    if (!payload || !Array.isArray(payload.items) || !payload.counts) {
      throw new Error('Unexpected response format from /get');
    }

    state.snacks = Object.freeze(payload.items.map((item) => Object.freeze({ ...item })));
    state.counts = formatCounts(payload.counts);
    state.isLoading = false;
    state.errorMessage = '';
  } catch (error) {
    state.isLoading = false;
    state.snacks = Object.freeze([]);
    state.highlightedId = null;
    state.errorMessage = `Could not load snacks (${error.message}). Please try again.`;
  }

  render();
}

elements.surpriseBtn.addEventListener('click', handleSurpriseMe);
elements.clearPickBtn.addEventListener('click', handleClearPick);
elements.retryBtn.addEventListener('click', loadSnacks);

loadSnacks();

