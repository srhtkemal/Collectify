import { Timestamp } from 'firebase-admin/firestore';
import { ItemPriority } from '../../config/constants';

export interface Item {
  id: string;
  collectionId: string;
  userId: string;
  title: string;
  content: string;
  url?: string;
  imageUrl?: string;
  tags: string[];
  priority: ItemPriority;
  createdAt: Date;
  updatedAt: Date;
}

export interface ItemDoc {
  collectionId: string;
  userId: string;
  title: string;
  titleLower: string;
  content: string;
  url?: string;
  imageUrl?: string;
  tags: string[];
  priority: ItemPriority;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface ItemResponse {
  id: string;
  collectionId: string;
  userId: string;
  title: string;
  content: string;
  url?: string;
  imageUrl?: string;
  tags: string[];
  priority: ItemPriority;
  createdAt: string;
  updatedAt: string;
}
