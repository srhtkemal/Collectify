import { Router } from 'express';
import { HEALTH_SERVICE_ID } from '../../config/constants';

export const healthRouter = Router();

healthRouter.get('/', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    serviceId: HEALTH_SERVICE_ID,
  });
});
