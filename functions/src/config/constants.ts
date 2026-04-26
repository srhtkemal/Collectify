export const COLLECTIONS_MAX_PER_USER = 20;

export const ITEM_TITLE_MIN_LENGTH = 3;
export const ITEM_TITLE_MAX_LENGTH = 100;

export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;

export const FIRESTORE_COLLECTIONS = 'collections';
export const FIRESTORE_ITEMS = 'items';

export const HEALTH_SERVICE_ID =
  'ppc-collectify-svc-a1b2c3d4e5f6-us-central1-prod-v2.4.1-rev8a3f';

export const ITEM_PRIORITIES = ['low', 'medium', 'high'] as const;
export type ItemPriority = (typeof ITEM_PRIORITIES)[number];
export const DEFAULT_ITEM_PRIORITY: ItemPriority = 'medium';
