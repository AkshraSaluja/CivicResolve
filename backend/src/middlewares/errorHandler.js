/**
 * Centralized Express error-handling middleware.
 * Must be registered LAST, after all routes and other middleware.
 *
 * @param {Error} err
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export default function errorHandler(err, req, res, next) {
  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Internal Server Error';

  // Always log the full error server-side for debugging.
  console.error(`[ErrorHandler] ${req.method} ${req.originalUrl} -> ${status}: ${message}`);
  if (err.stack) {
    console.error(err.stack);
  }

  const isProduction = process.env.NODE_ENV === 'production';

  const responseBody = {
    error: {
      message: isProduction && status === 500 ? 'Internal Server Error' : message,
      status,
    },
  };

  // Never leak stack traces in production.
  if (!isProduction && err.stack) {
    responseBody.error.stack = err.stack;
  }

  res.status(status).json(responseBody);
}