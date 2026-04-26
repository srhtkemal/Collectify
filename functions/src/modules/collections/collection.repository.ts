import { inject, injectable } from 'tsyringe';
import {
  FieldValue,
  Firestore,
  Timestamp,
  Transaction,
} from 'firebase-admin/firestore';
import { FIRESTORE_COLLECTIONS } from '../../config/constants';
import { TOKENS } from '../../core/container/tokens';
import { assertIsCollectionDoc, docToCollection } from './collection.mapper';
import { Collection, CollectionDoc } from './collection.types';

export interface CreateCollectionInput {
  userId: string;
  name: string;
  description: string;
}

export interface UpdateCollectionInput {
  name?: string;
  description?: string;
}

@injectable()
export class CollectionRepository {
  constructor(@inject(TOKENS.Firestore) private readonly db: Firestore) {}

  private get collection() {
    return this.db.collection(FIRESTORE_COLLECTIONS);
  }

  async findByIdForUser(id: string, userId: string): Promise<Collection | null> {
    const snap = await this.collection.doc(id).get();
    if (!snap.exists) return null;
    const data = assertIsCollectionDoc(snap.data() ?? {});
    if (data.userId !== userId) return null;
    return docToCollection(snap.id, data);
  }

  async listForUser(userId: string): Promise<Collection[]> {
    const snap = await this.collection
      .where('userId', '==', userId)
      .orderBy('createdAt', 'desc')
      .get();
    return snap.docs.map((d) =>
      docToCollection(d.id, assertIsCollectionDoc(d.data())),
    );
  }

  async countForUser(userId: string): Promise<number> {
    const agg = await this.collection.where('userId', '==', userId).count().get();
    return agg.data().count;
  }

  async findByNameForUserInTxn(
    txn: Transaction,
    userId: string,
    nameLower: string,
  ): Promise<Collection | null> {
    const query = this.collection
      .where('userId', '==', userId)
      .where('nameLower', '==', nameLower)
      .limit(1);
    const snap = await txn.get(query);
    if (snap.empty) return null;
    const doc = snap.docs[0];
    return docToCollection(doc.id, assertIsCollectionDoc(doc.data()));
  }

  async countForUserInTxn(txn: Transaction, userId: string): Promise<number> {
    // Count queries are not allowed in transactions, so we do a keys-only fetch 
    // Users are capped at 20 collections, so the read volume is bounded
    const snap = await txn.get(
      this.collection.where('userId', '==', userId).select(),
    );
    return snap.size;
  }

  async createInTxn(
    txn: Transaction,
    input: CreateCollectionInput,
  ): Promise<Collection> {
    const ref = this.collection.doc();
    const now = Timestamp.now();
    const doc: CollectionDoc = {
      userId: input.userId,
      name: input.name,
      nameLower: input.name.toLowerCase(),
      description: input.description,
      createdAt: now,
      updatedAt: now,
    };
    txn.create(ref, doc);
    return docToCollection(ref.id, doc);
  }

  async update(id: string, input: UpdateCollectionInput): Promise<Collection> {
    const ref = this.collection.doc(id);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const payload: Record<string, any> = {
      updatedAt: FieldValue.serverTimestamp(),
    };
    if (input.name !== undefined) {
      payload.name = input.name;
      payload.nameLower = input.name.toLowerCase();
    }
    if (input.description !== undefined) {
      payload.description = input.description;
    }
    await ref.update(payload);
    const fresh = await ref.get();
    return docToCollection(fresh.id, assertIsCollectionDoc(fresh.data() ?? {}));
  }

  async updateInTxn(
    txn: Transaction,
    id: string,
    input: UpdateCollectionInput,
  ): Promise<void> {
    const ref = this.collection.doc(id);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const payload: Record<string, any> = {
      updatedAt: FieldValue.serverTimestamp(),
    };
    if (input.name !== undefined) {
      payload.name = input.name;
      payload.nameLower = input.name.toLowerCase();
    }
    if (input.description !== undefined) {
      payload.description = input.description;
    }
    txn.update(ref, payload);
  }

  docRef(id: string) {
    return this.collection.doc(id);
  }

  /**
   * Recursively deletes a collection and all items nested beneath it
   * (the items subcollection). Uses the Admin SDK's recursiveDelete
   * which batches and retries automatically.
   */
  async deleteWithItems(id: string): Promise<void> {
    const ref = this.collection.doc(id);
    await this.db.recursiveDelete(ref);
  }

  runTransaction<T>(fn: (txn: Transaction) => Promise<T>): Promise<T> {
    return this.db.runTransaction(fn);
  }
}
