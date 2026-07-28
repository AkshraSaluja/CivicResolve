import jwt from 'jsonwebtoken';
import config from '../config/env.js';

/**
 * Signs a JWT token containing { id, role } using config.jwtSecret.
 * @param {Object} payload - The payload to sign
 * @param {string} payload.id - The user's ID
 * @param {string} payload.role - The user's role
 * @returns {string} The signed JWT token
 */
export function signToken(payload) {
  const { id, role } = payload;
  return jwt.sign({ id, role }, config.jwtSecret, { expiresIn: '7d' });
}

/**
 * Verifies a JWT token and returns the decoded payload.
 * Throws an error if the token is invalid or expired.
 * @param {string} token - The JWT token to verify
 * @returns {Object} The decoded payload
 */
export function verifyToken(token) {
  return jwt.verify(token, config.jwtSecret);
}
