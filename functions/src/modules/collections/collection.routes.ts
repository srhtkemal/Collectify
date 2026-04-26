import { Router } from 'express';
import { container } from '../../core/container/container';
import { asyncHandler } from '../../core/middleware/async-handler';
import { validate } from '../../core/middleware/validate';
import { createItemsRouter } from '../items/item.routes';
import { CollectionController } from './collection.controller';
import {
  collectionIdParamSchema,
  createCollectionSchema,
  updateCollectionSchema,
} from './collection.dto';

export function createCollectionsRouter(): Router {
  const router = Router();
  const controller = container.resolve(CollectionController);

  router.get('/', asyncHandler(controller.list));

  router.post(
    '/',
    validate(createCollectionSchema, 'body'),
    asyncHandler(controller.create),
  );

  router.get(
    '/:id',
    validate(collectionIdParamSchema, 'params'),
    asyncHandler(controller.getOne),
  );

  router.put(
    '/:id',
    validate(collectionIdParamSchema, 'params'),
    validate(updateCollectionSchema, 'body'),
    asyncHandler(controller.update),
  );

  router.delete(
    '/:id',
    validate(collectionIdParamSchema, 'params'),
    asyncHandler(controller.remove),
  );

  // Items nested under collections
  router.use('/:collectionId/items', createItemsRouter());

  return router;
}
