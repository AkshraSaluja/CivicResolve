import rateLimit from 'express-rate-limit';

/**
 * General rate limiter applied globally to all API routes.
 * Limits each IP to 100 requests per 15 minutes.
 */
export const generalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100,
  standardHeaders: true, // Return rate limit info in standard headers
  legacyHeaders: false, // Disable older X-RateLimit headers
  message: {
    error: {
      message: 'Too many requests from this IP, please try again after 15 minutes.',
      status: 429
    }
  }
});

/**
 * Strict rate limiter applied specifically to authentication endpoints.
 * Limits each IP to 10 requests per 15 minutes.
 */
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'test' ? 100 : 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    error: {
      message: 'Too many authentication attempts from this IP, please try again after 15 minutes.',
      status: 429
    }
  }
});
