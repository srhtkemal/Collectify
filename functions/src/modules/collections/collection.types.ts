import { Timestamp } from 'firebase-admin/firestore';

export interface Collection {
  id: string;
  userId: string;
  name: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Shape persisted to Firestore. `nameLower` is stored alongside `name` so
 * that duplicate-name checks can be performed case-insensitively via a
 * single indexed query.
 */
export interface CollectionDoc {
  userId: string;
  name: string;
  nameLower: string;
  description: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface CollectionResponse {
  id: string;
  userId: string;
  name: string;
  description: string;
  createdAt: string;
  updatedAt: string;
}
