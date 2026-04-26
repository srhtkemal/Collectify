import 'reflect-metadata';
import cors from 'cors';
import express, { Express } from 'express';
import { buildContainer } from './core/container/container';
import { errorHandler, notFoundHandler } from './core/middleware/error-handler';
import { rateLimiter } from './core/middleware/rate-limit';
import { requestId } from './core/middleware/request-id';
import { authenticate } from './modules/auth/auth.middleware';
import { createCollectionsRouter } from './modules/collections/collection.routes';
import { healthRouter } from './modules/health/health.routes';
import { mountSwagger } from './swagger';

export function createApp(): Express {
  // must run before any container.resolve() call in the route factories.
  buildContainer();

  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', true);

  app.use(express.json({ limit: '100kb' }));
  app.use(cors({ origin: true }));
  app.use(requestId);

  // Public endpoints
  app.use('/health', healthRouter);
  mountSwagger(app);

  // Everything below requires a valid Firebase id token
  app.use(authenticate);
  app.use(rateLimiter);

  // routers are created after buildContainer so DI is ready.
  app.use('/collections', createCollectionsRouter());

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
