import {
  createItemSchema,
  listItemsQuerySchema,
  updateItemSchema,
} from '../../src/modules/items/item.dto';

describe('item DTO', () => {
  describe('createItemSchema', () => {
    it('accepts a valid payload and applies default priority', () => {
      const res = createItemSchema.safeParse({ title: 'Hello world' });
      expect(res.success).toBe(true);
      if (res.success) expect(res.data.priority).toBe('medium');
    });

    it('rejects titles shorter than 3 characters', () => {
      const res = createItemSchema.safeParse({ title: 'ab' });
      expect(res.success).toBe(false);
    });

    it('rejects titles longer than 100 characters', () => {
      const res = createItemSchema.safeParse({ title: 'a'.repeat(101) });
      expect(res.success).toBe(false);
    });

    it('rejects invalid priority values', () => {
      const res = createItemSchema.safeParse({ title: 'valid', priority: 'urgent' });
      expect(res.success).toBe(false);
    });

    it('rejects invalid URLs', () => {
      const res = createItemSchema.safeParse({ title: 'valid', url: 'not-a-url' });
      expect(res.success).toBe(false);
    });

    it('accepts all three valid priorities', () => {
      for (const priority of ['low', 'medium', 'high'] as const) {
        const res = createItemSchema.safeParse({ title: 'valid', priority });
        expect(res.success).toBe(true);
      }
    });
  });

  describe('updateItemSchema', () => {
    it('requires at least one field', () => {
      const res = updateItemSchema.safeParse({});
      expect(res.success).toBe(false);
    });
  });

  describe('listItemsQuerySchema', () => {
    it('applies default limit', () => {
      const res = listItemsQuerySchema.safeParse({});
      expect(res.success).toBe(true);
      if (res.success) expect(res.data.limit).toBe(20);
    });

    it('rejects limit above max', () => {
      const res = listItemsQuerySchema.safeParse({ limit: '500' });
      expect(res.success).toBe(false);
    });

    it('coerces numeric string limit', () => {
      const res = listItemsQuerySchema.safeParse({ limit: '50' });
      expect(res.success).toBe(true);
      if (res.success) expect(res.data.limit).toBe(50);
    });
  });
});
