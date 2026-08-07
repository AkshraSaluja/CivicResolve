import { createUser, findUserByEmail, findUserById } from '../models/user.model.js';
import { hashPassword, comparePassword } from '../utils/password.js';
import { signToken } from '../utils/jwt.js';

/**
 * Register a new user with the citizen role.
 *
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export async function register(req, res, next) {
  try {
    const { full_name, email, password, phone, role = 'citizen', department = null } = req.body;

    // Prevent public admin registration
    if (role === 'admin' || (role !== 'citizen' && role !== 'officer')) {
      return res.status(400).json({
        error: {
          message: 'Admin accounts cannot be registered publicly. Only citizen or officer registration is permitted.',
          status: 400,
        },
      });
    }

    // Check if email already exists in the system
    const existingUser = await findUserByEmail(email);
    if (existingUser) {
      return res.status(409).json({
        error: {
          message: 'A user with this email address already exists',
          status: 409,
        },
      });
    }

    // Hash the plain text password
    const passwordHash = await hashPassword(password);

    // Set approval status based on role: citizen is auto-approved, officer requires admin approval
    const isOfficer = role === 'officer';
    const status = isOfficer ? 'pending' : 'approved';

    const user = await createUser({
      fullName: full_name,
      email,
      passwordHash,
      role,
      status,
      department: isOfficer ? (department || null) : null,
      phone: phone || null,
    });

    if (isOfficer) {
      return res.status(201).json({
        success: true,
        message: 'Your account is awaiting administrator approval.',
        user,
      });
    }

    // Generate JWT token for approved citizens
    const token = signToken({ id: user.id, role: user.role, status: user.status });

    return res.status(201).json({
      success: true,
      token,
      user,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Authenticate user using email and password.
 *
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    // Retrieve user by email (includes passwordHash)
    const user = await findUserByEmail(email);
    if (!user) {
      return res.status(401).json({
        error: {
          message: 'Invalid email or password',
          status: 401,
        },
      });
    }

    // Verify hashed password
    const isPasswordValid = await comparePassword(password, user.passwordHash);
    if (!isPasswordValid) {
      return res.status(401).json({
        error: {
          message: 'Invalid email or password',
          status: 401,
        },
      });
    }

    // Check account status
    if (user.status === 'pending') {
      return res.status(403).json({
        error: {
          message: 'Your account is awaiting administrator approval.',
          status: 403,
        },
      });
    }

    if (user.status === 'rejected') {
      return res.status(403).json({
        error: {
          message: 'Your account request has been rejected by an administrator.',
          status: 403,
        },
      });
    }

    // Generate JWT token
    const token = signToken({ id: user.id, role: user.role, status: user.status });

    // Exclude passwordHash from user object
    const { passwordHash: _, ...safeUser } = user;

    return res.status(200).json({
      success: true,
      token,
      user: safeUser,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Retrieve the current logged-in user profile.
 *
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export async function getCurrentUser(req, res, next) {
  try {
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        error: {
          message: 'Unauthorized',
          status: 401,
        },
      });
    }

    const user = await findUserById(req.user.id);
    if (!user) {
      return res.status(404).json({
        error: {
          message: 'User profile not found',
          status: 404,
        },
      });
    }

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
}
