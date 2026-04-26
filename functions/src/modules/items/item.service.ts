import { inject, injectable } from 'tsyringe';
import { DEFAULT_ITEM_PRIORITY } from '../../config/constants';
import { ForbiddenError, NotFoundError } from '../../core/errors/app-error';
import { TOKENS } from '../../core/container/tokens';
import { CollectionRepository } from '../collections/collection.repository';
import { CreateItemDto, ListItemsQuery, UpdateItemDto } from './item.dto';
import { ItemRepository, ListItemsResult } from './item.repository';
import { Item } from './item.types';

@injectable()
export class ItemService {
  constructor(
    @inject(TOKENS.ItemRepository) private readonly items: ItemRepository,
    @inject(TOKENS.CollectionRepository)
    private readonly collections: CollectionRepository,
  ) {}

  private async assertCollectionOwnership(
    userId: string,
    collectionId: string,
  ): Promise<void> {
    const collection = await this.collections.findByIdForUser(collectionId, userId);
    if (!collection) {
      throw new NotFoundError('Collection not found');
    }
  }

  async list(
    userId: string,
    collectionId: string,
    query: ListItemsQuery,
  ): Promise<ListItemsResult> {
    await this.assertCollectionOwnership(userId, collectionId);
    return this.items.list(collectionId, userId, {
      limit: query.limit,
      cursor: query.cursor,
      priority: query.priority,
      tag: query.tag,
    });
  }

  async create(
    userId: string,
    collectionId: string,
    dto: CreateItemDto,
  ): Promise<Item> {
    await this.assertCollectionOwnership(userId, collectionId);
    return this.items.create({
      collectionId,
      userId,
      title: dto.title.trim(),
      content: dto.content?.trim() ?? '',
      url: dto.url,
      imageUrl: dto.imageUrl,
      tags: normalizeTags(dto.tags),
      priority: dto.priority ?? DEFAULT_ITEM_PRIORITY,
    });
  }

  async update(
    userId: string,
    collectionId: string,
    itemId: string,
    dto: UpdateItemDto,
  ): Promise<Item> {
    await this.assertCollectionOwnership(userId, collectionId);
    const existing = await this.items.findById(collectionId, itemId);
    if (!existing) throw new NotFoundError('Item not found');
    if (existing.userId !== userId) throw new ForbiddenError();

    return this.items.update(collectionId, itemId, {
      title: dto.title?.trim(),
      content: dto.content?.trim(),
      url: dto.url,
      imageUrl: dto.imageUrl,
      tags: dto.tags ? normalizeTags(dto.tags) : undefined,
      priority: dto.priority,
    });
  }

  async delete(
    userId: string,
    collectionId: string,
    itemId: string,
  ): Promise<void> {
    await this.assertCollectionOwnership(userId, collectionId);
    const existing = await this.items.findById(collectionId, itemId);
    if (!existing) throw new NotFoundError('Item not found');
    if (existing.userId !== userId) throw new ForbiddenError();
    await this.items.delete(collectionId, itemId);
  }
}

function normalizeTags(tags: string[] | undefined): string[] {
  if (!tags) return [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of tags) {
    const t = raw.trim().toLowerCase();
    if (t && !seen.has(t)) {
      seen.add(t);
      out.push(t);
    }
  }
  return out;
}
