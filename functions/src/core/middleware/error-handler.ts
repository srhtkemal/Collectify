import { ErrorRequestHandler, NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { AppError } from '../errors/app-error';
import { logger } from '../logger/logger';

interface ErrorResponseBody {
  error: {
    code: string;
    message: string;
    details?: unknown;
    requestId?: string;
  };
}

export const errorHandler: ErrorRequestHandler = (
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
) => {
  const requestId = (req as Request & { id?: string }).id;

  if (err instanceof ZodError) {
    const body: ErrorResponseBody = {
      error: {
        code: 'VALIDATION_ERROR',
        message: 'Request validation failed',
        details: err.issues.map((i) => ({
          path: i.path.join('.'),
          message: i.message,
        })),
        requestId,
      },
    };
    res.status(400).json(body);
    return;
  }

  if (err instanceof AppError) {
    if (err.status >= 500) {
      logger.error('Request failed', { requestId, code: err.code, message: err.message });
    } else {
      logger.info('Request rejected', { requestId, code: err.code, message: err.message });
    }
    const body: ErrorResponseBody = {
      error: {
        code: err.code,
        message: err.message,
        details: err.details,
        requestId,
      },
    };
    res.status(err.status).json(body);
    return;
  }

  const message = err instanceof Error ? err.message : 'Unknown error';
  const stack = err instanceof Error ? err.stack : undefined;
  logger.error('Unhandled error', { requestId, message, stack });

  const body: ErrorResponseBody = {
    error: {
      code: 'INTERNAL',
      message: 'An unexpected error occurred',
      requestId,
    },
  };
  res.status(500).json(body);
};

export function notFoundHandler(req: Request, res: Response): void {
  const requestId = (req as Request & { id?: string }).id;
  res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: `Route ${req.method} ${req.path} not found`,
      requestId,
    },
  } satisfies ErrorResponseBody);
}
