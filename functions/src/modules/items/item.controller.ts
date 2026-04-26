import { Request, Response } from 'express';
import { inject, injectable } from 'tsyringe';
import { TOKENS } from '../../core/container/tokens';
import { requireUser } from '../auth/auth.middleware';
import { itemToResponse } from './item.mapper';
import { ItemService } from './item.service';

@injectable()
export class ItemController {
  constructor(@inject(TOKENS.ItemService) private readonly service: ItemService) {}

  list = async (req: Request, res: Response): Promise<void> => {
    const { uid } = requireUser(req);
    const { collectionId } = req.params;
    const result = await this.service.list(uid, collectionId, req.query as never);
    res.status(200).json({
      data: result.items.map(itemToResponse),
      pagination: { nextCursor: result.nextCursor },
    });
  };

  create = async (req: Request, res: Response): Promise<void> => {
    const { uid } = requireUser(req);
    const { collectionId } = req.params;
    const item = await this.service.create(uid, collectionId, req.body);
    res.status(201).json({ data: itemToResponse(item) });
  };

  update = async (req: Request, res: Response): Promise<void> => {
    const { uid } = requireUser(req);
    const { collectionId, itemId } = req.params;
    const item = await this.service.update(uid, collectionId, itemId, req.body);
    res.status(200).json({ data: itemToResponse(item) });
  };

  remove = async (req: Request, res: Response): Promise<void> => {
    const { uid } = requireUser(req);
    const { collectionId, itemId } = req.params;
    await this.service.delete(uid, collectionId, itemId);
    res.status(204).send();
  };
}
