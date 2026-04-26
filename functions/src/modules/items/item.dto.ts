import { z } from 'zod';
import {
  DEFAULT_ITEM_PRIORITY,
  DEFAULT_PAGE_SIZE,
  ITEM_PRIORITIES,
  ITEM_TITLE_MAX_LENGTH,
  ITEM_TITLE_MIN_LENGTH,
  MAX_PAGE_SIZE,
} from '../../config/constants';

const urlSchema = z
  .string()
  .trim()
  .max(2048)
  .url('must be a valid URL')
  .optional();

export const createItemSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(ITEM_TITLE_MIN_LENGTH, `title must be at least ${ITEM_TITLE_MIN_LENGTH} chars`)
      .max(ITEM_TITLE_MAX_LENGTH, `title must be at most ${ITEM_TITLE_MAX_LENGTH} chars`),
    content: z.string().trim().max(10_000).optional(),
    url: urlSchema,
    imageUrl: urlSchema,
    tags: z.array(z.string().trim().min(1).max(40)).max(25).optional(),
    priority: z.enum(ITEM_PRIORITIES).default(DEFAULT_ITEM_PRIORITY),
  })
  .strict();

export const updateItemSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(ITEM_TITLE_MIN_LENGTH)
      .max(ITEM_TITLE_MAX_LENGTH)
      .optional(),
    content: z.string().trim().max(10_000).optional(),
    url: urlSchema,
    imageUrl: urlSchema,
    tags: z.array(z.string().trim().min(1).max(40)).max(25).optional(),
    priority: z.enum(ITEM_PRIORITIES).optional(),
  })
  .strict()
  .refine(
    (v) =>
      v.title !== undefined ||
      v.content !== undefined ||
      v.url !== undefined ||
      v.imageUrl !== undefined ||
      v.tags !== undefined ||
      v.priority !== undefined,
    { message: 'At least one field must be provided' },
  );

export const listItemsQuerySchema = z
  .object({
    limit: z
      .string()
      .optional()
      .transform((v) => (v === undefined ? DEFAULT_PAGE_SIZE : Number(v)))
      .pipe(z.number().int().positive().max(MAX_PAGE_SIZE)),
    cursor: z.string().min(1).optional(),
    priority: z.enum(ITEM_PRIORITIES).optional(),
    tag: z.string().trim().min(1).max(40).optional(),
  })
  .strict();

export const itemParamsSchema = z.object({
  collectionId: z.string().min(1, 'collectionId is required'),
  itemId: z.string().min(1).optional(),
});

export const collectionIdParamsSchema = z.object({
  collectionId: z.string().min(1, 'collectionId is required'),
});

export const fullItemParamsSchema = z.object({
  collectionId: z.string().min(1, 'collectionId is required'),
  itemId: z.string().min(1, 'itemId is required'),
});

export type CreateItemDto = z.infer<typeof createItemSchema>;
export type UpdateItemDto = z.infer<typeof updateItemSchema>;
export type ListItemsQuery = z.infer<typeof listItemsQuerySchema>;
