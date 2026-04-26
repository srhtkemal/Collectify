import express from 'express';
import request from 'supertest';
import { HEALTH_SERVICE_ID } from '../../src/config/constants';
import { healthRouter } from '../../src/modules/health/health.routes';

describe('GET /health', () => {
  it('returns ok with the expected serviceId', async () => {
    const app = express();
    app.use('/health', healthRouter);

    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      status: 'ok',
      serviceId: HEALTH_SERVICE_ID,
    });
  });
});
