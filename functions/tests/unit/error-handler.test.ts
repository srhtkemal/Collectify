import express from 'express';
import request from 'supertest';
import { ZodError } from 'zod';
import {
  AppError,
  ConflictError,
  NotFoundError,
} from '../../src/core/errors/app-error';
import { errorHandler } from '../../src/core/middleware/error-handler';

function buildApp(err: unknown) {
  const app = express();
  app.get('/boom', (_req, _res, next) => next(err));
  app.use(errorHandler);
  return app;
}

describe('errorHandler', () => {
  it('maps AppError instances to their status and code', async () => {
    const res = await request(buildApp(new NotFoundError('Missing'))).get('/boom');
    expect(res.status).toBe(404);
    expect(res.body.error.code).toBe('NOT_FOUND');
    expect(res.body.error.message).toBe('Missing');
  });

  it('preserves conflict error details', async () => {
    const res = await request(
      buildApp(new ConflictError('Duplicate', { name: 'x' })),
    ).get('/boom');
    expect(res.status).toBe(409);
    expect(res.body.error.code).toBe('CONFLICT');
    expect(res.body.error.details).toEqual({ name: 'x' });
  });

  it('maps ZodError to 400 VALIDATION_ERROR', async () => {
    const zodErr = new ZodError([
      {
        code: 'custom',
        path: ['name'],
        message: 'required',
      },
    ]);
    const res = await request(buildApp(zodErr)).get('/boom');
    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('VALIDATION_ERROR');
    expect(Array.isArray(res.body.error.details)).toBe(true);
  });

  it('maps unknown errors to 500 INTERNAL without leaking internals', async () => {
    const res = await request(buildApp(new Error('db exploded'))).get('/boom');
    expect(res.status).toBe(500);
    expect(res.body.error.code).toBe('INTERNAL');
    expect(res.body.error.message).not.toContain('db exploded');
  });

  it('still honors 500 when AppError has status >= 500', async () => {
    const res = await request(
      buildApp(new AppError(503, 'INTERNAL', 'Service down')),
    ).get('/boom');
    expect(res.status).toBe(503);
  });
});
