import { inject, injectable } from 'tsyringe';
import {
  FieldValue,
  Firestore,
  Query,
  Timestamp,
} from 'firebase-admin/firestore';
import {
  FIRESTORE_COLLECTIONS,
  FIRESTORE_ITEMS,
  ItemPriority,
} from '../../config/constants';
import { TOKENS } from '../../core/container/tokens';
import { assertIsItemDoc, docToItem } from './item.mapper';
import { Item, ItemDoc } from './item.types';

export interface CreateItemInput {
  collectionId: string;
  userId: string;
  title: string;
  content: string;
  url?: string;
  imageUrl?: string;
  tags: string[];
  priority: ItemPriority;
}

export interface UpdateItemInput {
  title?: string;
  content?: string;
  url?: string;
  imageUrl?: string;
  tags?: string[];
  priority?: ItemPriority;
}

export interface ListItemsOptions {
  limit: number;
  cursor?: string;
  priority?: ItemPriority;
  tag?: string;
}

export interface ListItemsResult {
  items: Item[];
  nextCursor: string | null;
}

@injectable()
export class ItemRepository {
  constructor(@inject(TOKENS.Firestore) private readonly db: Firestore) {}

  private itemsRef(collectionId: string) {
    return this.db
      .collection(FIRESTORE_COLLECTIONS)
      .doc(collectionId)
      .collection(FIRESTORE_ITEMS);
  }

  async list(
    collectionId: string,
    userId: string,
    opts: ListItemsOptions,
  ): Promise<ListItemsResult> {
    let q: Query = this.itemsRef(collectionId)
      .where('userId', '==', userId)
      .orderBy('createdAt', 'desc');

    if (opts.priority) {
      q = q.where('priority', '==', opts.priority);
    }
    if (opts.tag) {
      q = q.where('tags', 'array-contains', opts.tag);
    }

    q = q.limit(opts.limit + 1);

    if (opts.cursor) {
      const cursorSnap = await this.itemsRef(collectionId).doc(opts.cursor).get();
      if (cursorSnap.exists) {
        q = q.startAfter(cursorSnap);
      }
    }

    const snap = await q.get();
    const docs = snap.docs.slice(0, opts.limit);
    const items = docs.map((d) => docToItem(d.id, assertIsItemDoc(d.data())));
    const nextCursor =
      snap.docs.length > opts.limit ? docs[docs.length - 1]?.id ?? null : null;
    return { items, nextCursor };
  }

  async findById(collectionId: string, itemId: string): Promise<Item | null> {
    const snap = await this.itemsRef(collectionId).doc(itemId).get();
    if (!snap.exists) return null;
    return docToItem(snap.id, assertIsItemDoc(snap.data() ?? {}));
  }

  async create(input: CreateItemInput): Promise<Item> {
    const ref = this.itemsRef(input.collectionId).doc();
    const now = Timestamp.now();
    const doc: ItemDoc = {
      collectionId: input.collectionId,
      userId: input.userId,
      title: input.title,
      titleLower: input.title.toLowerCase(),
      content: input.content,
      url: input.url,
      imageUrl: input.imageUrl,
      tags: input.tags,
      priority: input.priority,
      createdAt: now,
      updatedAt: now,
    };
    const payload = stripUndefined(doc);
    await ref.create(payload);
    return docToItem(ref.id, doc);
  }

  async update(
    collectionId: string,
    itemId: string,
    input: UpdateItemInput,
  ): Promise<Item> {
    const ref = this.itemsRef(collectionId).doc(itemId);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const payload: Record<string, any> = {
      updatedAt: FieldValue.serverTimestamp(),
    };
    if (input.title !== undefined) {
      payload.title = input.title;
      payload.titleLower = input.title.toLowerCase();
    }
    if (input.content !== undefined) payload.content = input.content;
    if (input.url !== undefined) payload.url = input.url;
    if (input.imageUrl !== undefined) payload.imageUrl = input.imageUrl;
    if (input.tags !== undefined) payload.tags = input.tags;
    if (input.priority !== undefined) payload.priority = input.priority;

    await ref.update(payload);
    const fresh = await ref.get();
    return docToItem(fresh.id, assertIsItemDoc(fresh.data() ?? {}));
  }

  async delete(collectionId: string, itemId: string): Promise<void> {
    await this.itemsRef(collectionId).doc(itemId).delete();
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function stripUndefined<T extends Record<string, any>>(obj: T): T {
  const out = { ...obj };
  for (const key of Object.keys(out)) {
    if (out[key] === undefined) {
      delete out[key];
    }
  }
  return out;
}
