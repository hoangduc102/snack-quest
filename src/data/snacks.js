/**
 * Deeply freezes an object or array in place so canonical snack data
 * cannot be mutated at runtime.
 */
export function deepFreeze(value) {
  if (value === null || typeof value !== 'object') {
    return value;
  }

  for (const key of Object.keys(value)) {
    deepFreeze(value[key]);
  }

  return Object.freeze(value);
}

export const CATEGORIES = deepFreeze(['sweet', 'savory', 'drinks']);
export const VALID_FILTERS = deepFreeze(['all', ...CATEGORIES]);

export const SNACKS = deepFreeze([
  {
    id: 'honey-butter-brioche',
    name: 'Honey Butter Brioche',
    category: 'sweet',
    categoryLabel: 'Sweet',
    tagline: 'Warm toasted brioche cubes glazed with wildflower honey and salted butter.',
    image: '/images/honey-butter-brioche.png',
    alt: 'Golden toasted honey butter brioche cubes on a cream ceramic plate',
  },
  {
    id: 'matcha-cream-mochi',
    name: 'Matcha Cream Mochi',
    category: 'sweet',
    categoryLabel: 'Sweet',
    tagline: 'Pillowy rice cake filled with smooth ceremonial Uji matcha ganache.',
    image: '/images/matcha-cream-mochi.png',
    alt: 'Soft green matcha cream mochi rice cakes dusted with matcha powder',
  },
  {
    id: 'cinnamon-churro-bites',
    name: 'Cinnamon Churro Bites',
    category: 'sweet',
    categoryLabel: 'Sweet',
    tagline: 'Crisp golden pastry bites tossed in cinnamon sugar with dark cocoa dip.',
    image: '/images/cinnamon-churro-bites.png',
    alt: 'Crispy cinnamon churro bites next to a small bowl of dark chocolate dip',
  },
  {
    id: 'truffle-parmesan-crisps',
    name: 'Truffle Parmesan Crisps',
    category: 'savory',
    categoryLabel: 'Savory',
    tagline: 'Hand-cut kettle crisps dusted with black truffle salt and aged parmesan.',
    image: '/images/truffle-parmesan-crisps.png',
    alt: 'Golden kettle potato crisps topped with grated parmesan and cracked pepper',
  },
  {
    id: 'chili-garlic-edamame',
    name: 'Chili Garlic Edamame',
    category: 'savory',
    categoryLabel: 'Savory',
    tagline: 'Steamed pods glazed in toasted sesame, roasted garlic, and chili crisp.',
    image: '/images/chili-garlic-edamame.png',
    alt: 'Steamed green edamame pods tossed in chili crisp oil and sesame seeds',
  },
  {
    id: 'miso-cheddar-pretzel',
    name: 'Miso Cheddar Pretzel',
    category: 'savory',
    categoryLabel: 'Savory',
    tagline: 'Warm soft pretzel knots baked with white miso butter and sharp cheddar.',
    image: '/images/miso-cheddar-pretzel.png',
    alt: 'Golden baked soft pretzel knots topped with melted cheddar cheese',
  },
  {
    id: 'yuzu-citrus-fizz',
    name: 'Yuzu Citrus Fizz',
    category: 'drinks',
    categoryLabel: 'Drinks',
    tagline: 'Chilled sparkling yuzu tonic over pebble ice with a rosemary sprig.',
    image: '/images/yuzu-citrus-fizz.png',
    alt: 'Sparkling golden yuzu citrus drink over ice with rosemary garnish',
  },
  {
    id: 'iced-brown-sugar-latte',
    name: 'Iced Brown Sugar Latte',
    category: 'drinks',
    categoryLabel: 'Drinks',
    tagline: 'Silky oat milk espresso swirled with caramelized brown sugar syrup.',
    image: '/images/iced-brown-sugar-latte.png',
    alt: 'Tall glass of iced oat milk espresso swirled with brown sugar syrup',
  },
  {
    id: 'strawberry-hibiscus-cooler',
    name: 'Strawberry Hibiscus Cooler',
    category: 'drinks',
    categoryLabel: 'Drinks',
    tagline: 'Ruby hibiscus iced tea muddled with ripe strawberries and fresh mint.',
    image: '/images/strawberry-hibiscus-cooler.png',
    alt: 'Iced ruby strawberry hibiscus tea garnished with strawberries and mint',
  },
]);

export const COUNTS = deepFreeze({
  all: SNACKS.length,
  sweet: SNACKS.filter((item) => item.category === 'sweet').length,
  savory: SNACKS.filter((item) => item.category === 'savory').length,
  drinks: SNACKS.filter((item) => item.category === 'drinks').length,
});

/**
 * Returns an immutable snack payload filtered by category ('all' | 'sweet' | 'savory' | 'drinks').
 */
export function getSnacksPayload(category = 'all') {
  const normalized = String(category ?? 'all').trim().toLowerCase() || 'all';

  if (!VALID_FILTERS.includes(normalized)) {
    return deepFreeze({
      ok: false,
      error: `Invalid category "${category}". Expected one of: ${VALID_FILTERS.join(', ')}.`,
    });
  }

  const items =
    normalized === 'all'
      ? SNACKS
      : deepFreeze(SNACKS.filter((item) => item.category === normalized));

  return deepFreeze({
    ok: true,
    data: {
      items,
      counts: COUNTS,
      activeCategory: normalized,
    },
  });
}

