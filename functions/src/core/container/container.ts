import 'reflect-metadata';
import { container } from 'tsyringe';
import { getAuth, getFirestore } from '../../config/firebase';
import { logger } from '../logger/logger';
import { CollectionRepository } from '../../modules/collections/collection.repository';
import { CollectionService } from '../../modules/collections/collection.service';
import { ItemRepository } from '../../modules/items/item.repository';
import { ItemService } from '../../modules/items/item.service';
import { TOKENS } from './tokens';

let registered = false;

export function buildContainer() {
  if (!registered) {
    container.register(TOKENS.Firestore, { useFactory: () => getFirestore() });
    container.register(TOKENS.Auth, { useFactory: () => getAuth() });
    container.register(TOKENS.Logger, { useValue: logger });

    container.register(TOKENS.CollectionRepository, { useClass: CollectionRepository });
    container.register(TOKENS.CollectionService, { useClass: CollectionService });
    container.register(TOKENS.ItemRepository, { useClass: ItemRepository });
    container.register(TOKENS.ItemService, { useClass: ItemService });

    registered = true;
  }
  return container;
}

export { container };
