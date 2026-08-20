export const CATEGORIES = [
  { id: 'general', label: 'General', icon: '💬' },
  { id: 'question', label: 'Question', icon: '❓' },
  { id: 'recommendation', label: 'Recommendation', icon: '⭐' },
  { id: 'buy_sell', label: 'Buy & Sell', icon: '🛒' },
  { id: 'lost_found', label: 'Lost & Found', icon: '🔍' },
  { id: 'events', label: 'Events', icon: '🎉' },
  { id: 'community', label: 'Community', icon: '🏘️' },
  { id: 'food', label: 'Food', icon: '🍔' },
  { id: 'jobs', label: 'Jobs', icon: '💼' },
  { id: 'sports', label: 'Sports', icon: '⚽' },
] as const;

export type CategoryId = typeof CATEGORIES[number]['id'];

export const CATEGORY_MAP = Object.fromEntries(
  CATEGORIES.map((c) => [c.id, c])
) as Record<CategoryId, typeof CATEGORIES[number]>;
