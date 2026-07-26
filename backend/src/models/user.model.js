import pool from '../config/db.js';

/**
 * Creates a new user in the database.
 * @param {Object} userData - User details
 * @param {string} userData.fullName - The full name of the user
 * @param {string} userData.email - The unique email address
 * @param {string} userData.passwordHash - The hashed password
 * @param {string} [userData.role='citizen'] - The user's role ('citizen', 'officer', 'admin')
 * @param {string|null} [userData.department=null] - The department (e.g. 'roads', 'sanitation')
 * @param {string|null} [userData.phone=null] - The phone number
 * @returns {Promise<Object>} The created user object (excluding password_hash)
 */
export async function createUser({ fullName, email, passwordHash, role = 'citizen', department = null, phone = null }) {
  const query = `
    INSERT INTO users (full_name, email, password_hash, role, department, phone)
    VALUES ($1, $2, $3, $4, $5, $6)
    RETURNING 
      id, 
      full_name AS "fullName", 
      email, 
      role, 
      department, 
      phone, 
      created_at AS "createdAt", 
      updated_at AS "updatedAt";
  `;
  const values = [fullName, email, passwordHash, role, department, phone];
  const { rows } = await pool.query(query, values);
  return rows[0];
}

/**
 * Finds a user by their email address.
 * Includes password_hash for authentication/login flow.
 * @param {string} email - The email to search for
 * @returns {Promise<Object|null>} The user object or null if not found
 */
export async function findUserByEmail(email) {
  const query = `
    SELECT 
      id, 
      full_name AS "fullName", 
      email, 
      password_hash AS "passwordHash", 
      role, 
      department, 
      phone, 
      created_at AS "createdAt", 
      updated_at AS "updatedAt"
    FROM users
    WHERE email = $1;
  `;
  const { rows } = await pool.query(query, [email]);
  return rows[0] || null;
}

/**
 * Finds a user by their ID.
 * Excludes password_hash for safety.
 * @param {string} id - The UUID of the user
 * @returns {Promise<Object|null>} The user object or null if not found
 */
export async function findUserById(id) {
  const query = `
    SELECT 
      id, 
      full_name AS "fullName", 
      email, 
      role, 
      department, 
      phone, 
      created_at AS "createdAt", 
      updated_at AS "updatedAt"
    FROM users
    WHERE id = $1;
  `;
  const { rows } = await pool.query(query, [id]);
  return rows[0] || null;
}

/**
 * Finds all users matching a specific role.
 * @param {string} role - The role to filter by ('citizen', 'officer', 'admin')
 * @returns {Promise<Array<Object>>} A list of user objects (excluding password_hash)
 */
export async function findUsersByRole(role) {
  const query = `
    SELECT 
      id, 
      full_name AS "fullName", 
      email, 
      role, 
      department, 
      phone, 
      created_at AS "createdAt", 
      updated_at AS "updatedAt"
    FROM users
    WHERE role = $1
    ORDER BY created_at DESC;
  `;
  const { rows } = await pool.query(query, [role]);
  return rows;
}
