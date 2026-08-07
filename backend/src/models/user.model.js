import pool from '../config/db.js';

/**
 * Creates a new user in the database.
 * @param {Object} userData - User details
 * @param {string} userData.fullName - The full name of the user
 * @param {string} userData.email - The unique email address
 * @param {string} userData.passwordHash - The hashed password
 * @param {string} [userData.role='citizen'] - The user's role ('citizen', 'officer', 'admin')
 * @param {string} [userData.status='approved'] - Account status ('pending', 'approved', 'rejected')
 * @param {string|null} [userData.department=null] - The department (e.g. 'roads', 'sanitation')
 * @param {string|null} [userData.phone=null] - The phone number
 * @param {string|null} [userData.approvedBy=null] - UUID of approving admin
 * @param {Date|string|null} [userData.approvedAt=null] - Timestamp of approval
 * @returns {Promise<Object>} The created user object (excluding password_hash)
 */
export async function createUser({
  fullName,
  email,
  passwordHash,
  role = 'citizen',
  status = 'approved',
  department = null,
  phone = null,
  approvedBy = null,
  approvedAt = null,
}) {
  const query = `
    INSERT INTO users (full_name, email, password_hash, role, status, department, phone, approved_by, approved_at)
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    RETURNING 
      id, 
      full_name AS "fullName", 
      email, 
      role, 
      status,
      department, 
      phone, 
      approved_by AS "approvedBy",
      approved_at AS "approvedAt",
      created_at AS "createdAt", 
      updated_at AS "updatedAt";
  `;
  const values = [fullName, email, passwordHash, role, status, department, phone, approvedBy, approvedAt];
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
      status,
      department, 
      phone, 
      approved_by AS "approvedBy",
      approved_at AS "approvedAt",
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
      status,
      department, 
      phone, 
      approved_by AS "approvedBy",
      approved_at AS "approvedAt",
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
      status,
      department, 
      phone, 
      approved_by AS "approvedBy",
      approved_at AS "approvedAt",
      created_at AS "createdAt", 
      updated_at AS "updatedAt"
    FROM users
    WHERE role = $1
    ORDER BY created_at DESC;
  `;
  const { rows } = await pool.query(query, [role]);
  return rows;
}

/**
 * Retrieves all users in the system.
 * Excludes password_hash.
 * @returns {Promise<Array<Object>>}
 */
export async function findAllUsers() {
  const query = `
    SELECT 
      id, 
      full_name AS "fullName", 
      email, 
      role, 
      status,
      department, 
      phone, 
      approved_by AS "approvedBy",
      approved_at AS "approvedAt",
      created_at AS "createdAt", 
      updated_at AS "updatedAt"
    FROM users
    ORDER BY created_at DESC;
  `;
  const { rows } = await pool.query(query);
  return rows;
}

/**
 * Finds officers awaiting administrator approval.
 * @returns {Promise<Array<Object>>}
 */
export async function findPendingOfficers() {
  const query = `
    SELECT 
      id, 
      full_name AS "fullName", 
      email, 
      role, 
      status,
      department, 
      phone, 
      created_at AS "createdAt", 
      updated_at AS "updatedAt"
    FROM users
    WHERE role = 'officer' AND status = 'pending'
    ORDER BY created_at ASC;
  `;
  const { rows } = await pool.query(query);
  return rows;
}

/**
 * Updates a user's approval status ('approved' or 'rejected').
 * Records the approving/rejecting admin ID and timestamp.
 * @param {string} id - User UUID
 * @param {string} status - 'approved' or 'rejected'
 * @param {string|null} adminId - Admin UUID
 * @returns {Promise<Object|null>}
 */
export async function updateUserStatus(id, status, adminId = null) {
  const query = `
    UPDATE users
    SET status = $1, approved_by = $2, approved_at = now(), updated_at = now()
    WHERE id = $3
    RETURNING 
      id, 
      full_name AS "fullName", 
      email, 
      role, 
      status,
      department, 
      phone, 
      approved_by AS "approvedBy",
      approved_at AS "approvedAt",
      created_at AS "createdAt", 
      updated_at AS "updatedAt";
  `;
  const { rows } = await pool.query(query, [status, adminId, id]);
  return rows[0] || null;
}

