import rateLimit from 'express-rate-limit';

const windowMs = Number(process.env.RATE_LIMIT_WINDOW_MS ?? 60_000);
const max = Number(process.env.RATE_LIMIT_MAX ?? 100);

export const rateLimiter = rateLimit({
  windowMs,
  max,
  standardHeaders: true,
  legacyHeaders: false,
  // keyGenerator uses the authenticated user id when available,
  // otherwise falls back to the client IP.
  keyGenerator: (req) => {
    const userId = (req as { user?: { uid?: string } }).user?.uid;
    return userId ?? req.ip ?? 'anonymous';
  },
  handler: (_req, res) => {
    res.status(429).json({
      error: {
        code: 'RATE_LIMITED',
        message: 'Too many requests. Please slow down.',
      },
    });
  },
});
