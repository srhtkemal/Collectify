import { Router } from 'express';
import { container } from '../../core/container/container';
import { asyncHandler } from '../../core/middleware/async-handler';
import { validate } from '../../core/middleware/validate';
import { ItemController } from './item.controller';
import {
  collectionIdParamsSchema,
  createItemSchema,
  fullItemParamsSchema,
  listItemsQuerySchema,
  updateItemSchema,
} from './item.dto';

// mergeParams lets us read :collectionId from the parent collections router.
export function createItemsRouter(): Router {
  const router = Router({ mergeParams: true });
  const controller = container.resolve(ItemController);

  router.get(
    '/',
    validate(collectionIdParamsSchema, 'params'),
    validate(listItemsQuerySchema, 'query'),
    asyncHandler(controller.list),
  );

  router.post(
    '/',
    validate(collectionIdParamsSchema, 'params'),
    validate(createItemSchema, 'body'),
    asyncHandler(controller.create),
  );

  router.put(
    '/:itemId',
    validate(fullItemParamsSchema, 'params'),
    validate(updateItemSchema, 'body'),
    asyncHandler(controller.update),
  );

  router.delete(
    '/:itemId',
    validate(fullItemParamsSchema, 'params'),
    asyncHandler(controller.remove),
  );

  return router;
}
