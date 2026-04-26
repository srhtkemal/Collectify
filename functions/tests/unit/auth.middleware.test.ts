import express from 'express';
import request from 'supertest';

const verifyIdTokenMock = jest.fn();

jest.mock('../../src/config/firebase', () => ({
  initializeFirebase: jest.fn(),
  getAuth: () => ({ verifyIdToken: verifyIdTokenMock }),
  getFirestore: jest.fn(),
}));

import { authenticate } from '../../src/modules/auth/auth.middleware';
import { errorHandler } from '../../src/core/middleware/error-handler';

function buildApp() {
  const app = express();
  app.get('/protected', authenticate, (req, res) => {
    res.status(200).json({ uid: req.user?.uid });
  });
  app.use(errorHandler);
  return app;
}

describe('authenticate middleware', () => {
  beforeEach(() => verifyIdTokenMock.mockReset());

  it('rejects requests without an Authorization header', async () => {
    const res = await request(buildApp()).get('/protected');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHENTICATED');
  });

  it('rejects non-Bearer auth schemes', async () => {
    const res = await request(buildApp())
      .get('/protected')
      .set('Authorization', 'Basic abcdef');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('UNAUTHENTICATED');
  });

  it('rejects invalid tokens with INVALID_TOKEN', async () => {
    verifyIdTokenMock.mockRejectedValueOnce(new Error('token expired'));
    const res = await request(buildApp())
      .get('/protected')
      .set('Authorization', 'Bearer bad');
    expect(res.status).toBe(401);
    expect(res.body.error.code).toBe('INVALID_TOKEN');
  });

  it('attaches the user on successful verification', async () => {
    verifyIdTokenMock.mockResolvedValueOnce({
      uid: 'user-123',
      email: 'a@b.com',
      email_verified: true,
    });
    const res = await request(buildApp())
      .get('/protected')
      .set('Authorization', 'Bearer good');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ uid: 'user-123' });
  });
});
