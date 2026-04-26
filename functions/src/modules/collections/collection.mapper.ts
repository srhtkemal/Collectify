import { Timestamp } from 'firebase-admin/firestore';
import { Collection, CollectionDoc, CollectionResponse } from './collection.types';

export function docToCollection(id: string, doc: CollectionDoc): Collection {
  return {
    id,
    userId: doc.userId,
    name: doc.name,
    description: doc.description ?? '',
    createdAt: doc.createdAt.toDate(),
    updatedAt: doc.updatedAt.toDate(),
  };
}

export function collectionToResponse(c: Collection): CollectionResponse {
  return {
    id: c.id,
    userId: c.userId,
    name: c.name,
    description: c.description,
    createdAt: c.createdAt.toISOString(),
    updatedAt: c.updatedAt.toISOString(),
  };
}

export function assertIsCollectionDoc(data: FirebaseFirestore.DocumentData): CollectionDoc {
  return {
    userId: String(data.userId),
    name: String(data.name),
    nameLower: String(data.nameLower ?? String(data.name).toLowerCase()),
    description: typeof data.description === 'string' ? data.description : '',
    createdAt: data.createdAt as Timestamp,
    updatedAt: data.updatedAt as Timestamp,
  };
}
