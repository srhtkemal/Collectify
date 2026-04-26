import {
  createCollectionSchema,
  updateCollectionSchema,
} from '../../src/modules/collections/collection.dto';

describe('collection DTO', () => {
  describe('createCollectionSchema', () => {
    it('accepts a valid payload', () => {
      const res = createCollectionSchema.safeParse({
        name: 'Travel ideas',
        description: 'Places to visit',
      });
      expect(res.success).toBe(true);
    });

    it('rejects an empty name', () => {
      const res = createCollectionSchema.safeParse({ name: '' });
      expect(res.success).toBe(false);
    });

    it('rejects unknown fields (strict mode)', () => {
      const res = createCollectionSchema.safeParse({ name: 'x', hacked: true });
      expect(res.success).toBe(false);
    });

    it('rejects names longer than 80 characters', () => {
      const res = createCollectionSchema.safeParse({ name: 'a'.repeat(81) });
      expect(res.success).toBe(false);
    });
  });

  describe('updateCollectionSchema', () => {
    it('requires at least one field', () => {
      const res = updateCollectionSchema.safeParse({});
      expect(res.success).toBe(false);
    });

    it('accepts a single field update', () => {
      const res = updateCollectionSchema.safeParse({ name: 'New name' });
      expect(res.success).toBe(true);
    });
  });
});
