import { z } from 'zod';

export const createCollectionSchema = z
  .object({
    name: z.string().trim().min(1, 'name is required').max(80, 'name must be <= 80 chars'),
    description: z.string().trim().max(500, 'description must be <= 500 chars').optional(),
  })
  .strict();

export const updateCollectionSchema = z
  .object({
    name: z.string().trim().min(1).max(80).optional(),
    description: z.string().trim().max(500).optional(),
  })
  .strict()
  .refine((v) => v.name !== undefined || v.description !== undefined, {
    message: 'At least one of name or description must be provided',
  });

export const collectionIdParamSchema = z.object({
  id: z.string().min(1, 'id is required'),
});

export type CreateCollectionDto = z.infer<typeof createCollectionSchema>;
export type UpdateCollectionDto = z.infer<typeof updateCollectionSchema>;
