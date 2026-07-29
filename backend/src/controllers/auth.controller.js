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
    const { full_name, email, password, phone } = req.body;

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

    // Create user. Force the role to 'citizen' regardless of what was provided in req.body
    const user = await createUser({
      fullName: full_name,
      email,
      passwordHash,
      role: 'citizen',
      department: null,
      phone: phone || null,
    });

    // Generate JWT token
    const token = signToken({ id: user.id, role: user.role });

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

    // Generate JWT token
    const token = signToken({ id: user.id, role: user.role });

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
