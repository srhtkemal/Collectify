import { Timestamp } from 'firebase-admin/firestore';
import { DEFAULT_ITEM_PRIORITY, ItemPriority } from '../../config/constants';
import { Item, ItemDoc, ItemResponse } from './item.types';

function coercePriority(value: unknown): ItemPriority {
  if (value === 'low' || value === 'medium' || value === 'high') return value;
  return DEFAULT_ITEM_PRIORITY;
}

export function assertIsItemDoc(data: FirebaseFirestore.DocumentData): ItemDoc {
  return {
    collectionId: String(data.collectionId),
    userId: String(data.userId),
    title: String(data.title),
    titleLower: String(data.titleLower ?? String(data.title).toLowerCase()),
    content: typeof data.content === 'string' ? data.content : '',
    url: typeof data.url === 'string' ? data.url : undefined,
    imageUrl: typeof data.imageUrl === 'string' ? data.imageUrl : undefined,
    tags: Array.isArray(data.tags) ? (data.tags as unknown[]).map(String) : [],
    priority: coercePriority(data.priority),
    createdAt: data.createdAt as Timestamp,
    updatedAt: data.updatedAt as Timestamp,
  };
}

export function docToItem(id: string, doc: ItemDoc): Item {
  return {
    id,
    collectionId: doc.collectionId,
    userId: doc.userId,
    title: doc.title,
    content: doc.content,
    url: doc.url,
    imageUrl: doc.imageUrl,
    tags: doc.tags,
    priority: doc.priority,
    createdAt: doc.createdAt.toDate(),
    updatedAt: doc.updatedAt.toDate(),
  };
}

export function itemToResponse(item: Item): ItemResponse {
  return {
    id: item.id,
    collectionId: item.collectionId,
    userId: item.userId,
    title: item.title,
    content: item.content,
    url: item.url,
    imageUrl: item.imageUrl,
    tags: item.tags,
    priority: item.priority,
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
  };
}
