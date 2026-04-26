import { inject, injectable } from 'tsyringe';
import { COLLECTIONS_MAX_PER_USER } from '../../config/constants';
import {
  ConflictError,
  LimitExceededError,
  NotFoundError,
} from '../../core/errors/app-error';
import { TOKENS } from '../../core/container/tokens';
import { CollectionRepository } from './collection.repository';
import { CreateCollectionDto, UpdateCollectionDto } from './collection.dto';
import { Collection } from './collection.types';

@injectable()
export class CollectionService {
  constructor(
    @inject(TOKENS.CollectionRepository)
    private readonly repo: CollectionRepository,
  ) {}

  list(userId: string): Promise<Collection[]> {
    return this.repo.listForUser(userId);
  }

  async get(userId: string, id: string): Promise<Collection> {
    const collection = await this.repo.findByIdForUser(id, userId);
    if (!collection) {
      throw new NotFoundError('Collection not found');
    }
    return collection;
  }

  async create(userId: string, dto: CreateCollectionDto): Promise<Collection> {
    const name = dto.name.trim();
    const description = dto.description?.trim() ?? '';

    return this.repo.runTransaction(async (txn) => {
      const count = await this.repo.countForUserInTxn(txn, userId);
      if (count >= COLLECTIONS_MAX_PER_USER) {
        throw new LimitExceededError(
          `You have reached the maximum of ${COLLECTIONS_MAX_PER_USER} collections`,
          { max: COLLECTIONS_MAX_PER_USER, current: count },
        );
      }

      const duplicate = await this.repo.findByNameForUserInTxn(
        txn,
        userId,
        name.toLowerCase(),
      );
      if (duplicate) {
        throw new ConflictError('A collection with this name already exists', {
          name,
        });
      }

      return this.repo.createInTxn(txn, { userId, name, description });
    });
  }

  async update(
    userId: string,
    id: string,
    dto: UpdateCollectionDto,
  ): Promise<Collection> {
    const nextName = dto.name?.trim();
    const nextDescription = dto.description?.trim();

    return this.repo.runTransaction(async (txn) => {
      const ref = this.repo.docRef(id);
      const snap = await txn.get(ref);
      if (!snap.exists) throw new NotFoundError('Collection not found');
      const data = snap.data();
      if (!data || data.userId !== userId) {
        throw new NotFoundError('Collection not found');
      }

      if (nextName && nextName.toLowerCase() !== String(data.nameLower)) {
        const dup = await this.repo.findByNameForUserInTxn(
          txn,
          userId,
          nextName.toLowerCase(),
        );
        if (dup && dup.id !== id) {
          throw new ConflictError('A collection with this name already exists', {
            name: nextName,
          });
        }
      }

      await this.repo.updateInTxn(txn, id, {
        name: nextName,
        description: nextDescription,
      });

      // Return a best-effort optimistic projection; the definitive
      // server-side timestamp will be visible on the next read.
      return {
        id,
        userId,
        name: nextName ?? String(data.name),
        description: nextDescription ?? String(data.description ?? ''),
        createdAt: (data.createdAt?.toDate?.() as Date) ?? new Date(),
        updatedAt: new Date(),
      };
    });
  }

  async delete(userId: string, id: string): Promise<void> {
    const existing = await this.repo.findByIdForUser(id, userId);
    if (!existing) throw new NotFoundError('Collection not found');
    await this.repo.deleteWithItems(id);
  }
}
