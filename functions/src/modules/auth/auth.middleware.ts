import { NextFunction, Request, Response } from 'express';
import { getAuth } from '../../config/firebase';
import {
  InvalidTokenError,
  UnauthenticatedError,
} from '../../core/errors/app-error';
import './auth.types';

const BEARER_PREFIX = 'Bearer ';

export async function authenticate(
  req: Request,
  _res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const header = req.header('authorization') ?? req.header('Authorization');
    if (!header) {
      throw new UnauthenticatedError('Missing Authorization header');
    }
    if (!header.startsWith(BEARER_PREFIX)) {
      throw new UnauthenticatedError('Authorization header must use the Bearer scheme');
    }
    const idToken = header.slice(BEARER_PREFIX.length).trim();
    if (!idToken) {
      throw new UnauthenticatedError('Authorization token is empty');
    }

    try {
      const decoded = await getAuth().verifyIdToken(idToken);
      req.user = {
        uid: decoded.uid,
        email: decoded.email,
        emailVerified: decoded.email_verified,
      };
      next();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Token verification failed';
      next(new InvalidTokenError(message));
    }
  } catch (err) {
    next(err);
  }
}

export function requireUser(req: Request): { uid: string } {
  if (!req.user) {
    throw new UnauthenticatedError();
  }
  return req.user;
}
