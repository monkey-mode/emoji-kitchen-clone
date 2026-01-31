import { OFFICIAL_CATEGORIES, VALID_COMBINATIONS } from './known_emojis';
export { VALID_COMBINATIONS };

export const CATEGORIES = [
  { id: 'all', name: 'All', icon: '✨' },
  ...OFFICIAL_CATEGORIES.map(c => ({
      id: c.id,
      name: c.name,
      icon: c.icon
  }))
];

// Flat list for 'all'
const ALL_EMOJIS = OFFICIAL_CATEGORIES.flatMap(c => c.emojis);

// Map for category lookups
const EMOJO_MAP: Record<string, string[]> = {
    all: ALL_EMOJIS
};

OFFICIAL_CATEGORIES.forEach(c => {
    EMOJO_MAP[c.id] = c.emojis;
});

export const EMOJIS = EMOJO_MAP;
