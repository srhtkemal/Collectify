import { Request, Response } from 'express';
import { inject, injectable } from 'tsyringe';
import { TOKENS } from '../../core/container/tokens';
import { requireUser } from '../auth/auth.middleware';
import { collectionToResponse } from './collection.mapper';
import { CollectionService } from './collection.service';

@injectable()
export class CollectionController {
  constructor(
    @inject(TOKENS.CollectionService) private readonly service: CollectionService,
  ) {}

  list = async (req: Request, res: Response): Promise<void> => {
    const { uid } = requireUser(req);
    const items = await this.service.list(uid);
    res.status(200).json({ data: items.map(collectionToResponse) });
  };

  getOne = async (req: Request, res: Response): Promise<void> => {
    const { uid } = requireUser(req);
    const collection = await this.service.get(uid, req.params.id);
    res.status(200).json({ data: collectionToResponse(collection) });
  };

  create = async (req: Request, res: Response): Promise<void> => {
    const { uid } = requireUser(req);
    const created = await this.service.create(uid, req.body);
    res.status(201).json({ data: collectionToResponse(created) });
  };

  update = async (req: Request, res: Response): Promise<void> => {
    const { uid } = requireUser(req);
    const updated = await this.service.update(uid, req.params.id, req.body);
    res.status(200).json({ data: collectionToResponse(updated) });
  };

  remove = async (req: Request, res: Response): Promise<void> => {
    const { uid } = requireUser(req);
    await this.service.delete(uid, req.params.id);
    res.status(204).send();
  };
}
