import { verifyToken } from '../utils/jwt.js';

/**
 * Middleware to protect routes by validating JWT in the Authorization header.
 * Attaches the decoded payload { id, role } to req.user on success.
 *
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export function protect(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      error: {
        message: 'Not authorized, token missing or malformed',
        status: 401,
      },
    });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = verifyToken(token);
    req.user = {
      id: decoded.id,
      role: decoded.role,
    };
    next();
  } catch (error) {
    return res.status(401).json({
      error: {
        message: 'Not authorized, token is invalid or expired',
        status: 401,
      },
    });
  }
}
