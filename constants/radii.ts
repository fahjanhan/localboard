export const FEED_RADIUS_OPTIONS = [1, 3, 5, 10] as const;
export type FeedRadius = typeof FEED_RADIUS_OPTIONS[number];

export const POST_VISIBILITY_OPTIONS = [1, 3, 5, 10] as const;
export type PostVisibility = typeof POST_VISIBILITY_OPTIONS[number];

export const EXPIRATION_OPTIONS = [
  { label: '24 hours', value: 24 },
  { label: '3 days', value: 72 },
  { label: '7 days', value: 168 },
  { label: '30 days', value: 720 },
  { label: 'Never', value: 0 },
] as const;

export const BOARDS_LIST = [
  { id: 'community', name: 'Community', description: 'General community discussions', icon: '🏘️' },
  { id: 'buy_sell', name: 'Buy & Sell', description: 'Buy, sell, and trade items', icon: '🛒' },
  { id: 'events', name: 'Events', description: 'Local events and meetups', icon: '🎉' },
  { id: 'lost_found', name: 'Lost & Found', description: 'Report lost or found items', icon: '🔍' },
  { id: 'sports', name: 'Sports', description: 'Sports and activities', icon: '⚽' },
] as const;
