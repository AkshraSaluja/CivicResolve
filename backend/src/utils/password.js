import bcrypt from 'bcryptjs';

const SALT_ROUNDS = 12;

/**
 * Hashes a plain text password using bcryptjs.
 * @param {string} plain - The plain text password to hash
 * @returns {Promise<string>} The hashed password
 */
export async function hashPassword(plain) {
  return bcrypt.hash(plain, SALT_ROUNDS);
}

/**
 * Compares a plain text password with a bcrypt hash.
 * @param {string} plain - The plain text password
 * @param {string} hash - The bcrypt hash
 * @returns {Promise<boolean>} True if the password matches, false otherwise
 */
export async function comparePassword(plain, hash) {
  return bcrypt.compare(plain, hash);
}
