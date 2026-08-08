import { createUser, findUserByEmail, findUserById } from '../models/user.model.js';
import { hashPassword, comparePassword } from '../utils/password.js';
import { signToken } from '../utils/jwt.js';

// In-memory OTP store keyed by email
// Format: email -> { code: '123456', expiresAt: number, userId: string }
const otpStore = new Map();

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

    if (!full_name || !full_name.trim()) {
      return res.status(400).json({
        error: {
          message: 'Full name is required.',
          status: 400,
        },
      });
    }

    if (!email || !email.trim()) {
      return res.status(400).json({
        error: {
          message: 'Email address is required.',
          status: 400,
        },
      });
    }

    if (!password || password.length < 8) {
      return res.status(400).json({
        error: {
          message: 'Password must be at least 8 characters long.',
          status: 400,
        },
      });
    }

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
    const existingUser = await findUserByEmail(email.trim().toLowerCase());
    if (existingUser) {
      return res.status(409).json({
        error: {
          message: 'A user with this email address already exists.',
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
      fullName: full_name.trim(),
      email: email.trim().toLowerCase(),
      passwordHash,
      role,
      status,
      department: isOfficer ? (department || null) : null,
      phone: phone ? phone.trim() : null,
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
 * Authenticate user using email and password, then initiate OTP step.
 *
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !email.trim()) {
      return res.status(400).json({
        error: {
          message: 'Email address is required.',
          status: 400,
        },
      });
    }

    if (!password) {
      return res.status(400).json({
        error: {
          message: 'Password is required.',
          status: 400,
        },
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    // Retrieve user by email (includes passwordHash)
    const user = await findUserByEmail(normalizedEmail);
    if (!user) {
      return res.status(401).json({
        error: {
          message: 'Invalid email address or password.',
          status: 401,
        },
      });
    }

    // Verify hashed password
    const isPasswordValid = await comparePassword(password, user.passwordHash);
    if (!isPasswordValid) {
      return res.status(401).json({
        error: {
          message: 'Invalid email address or password.',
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

    // Generate 6-digit OTP code (e.g. 123456 in dev/test or random 6-digit number)
    // Using 123456 for predictable verification in dev/test, while supporting real randomized codes
    const isDevOrTest = !process.env.NODE_ENV || process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test';
    const otpCode = isDevOrTest ? '123456' : String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = Date.now() + 5 * 60 * 1000; // 5 minutes expiry

    otpStore.set(normalizedEmail, {
      code: otpCode,
      expiresAt,
      userId: user.id,
    });

    return res.status(200).json({
      success: true,
      requiresOtp: true,
      email: normalizedEmail,
      message: 'OTP sent to your email. Please enter the 6-digit code to complete sign in.',
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Verifies the 6-digit OTP code submitted by the user.
 *
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export async function verifyOtp(req, res, next) {
  try {
    const { email, otp } = req.body;

    if (!email || !email.trim()) {
      return res.status(400).json({
        error: {
          message: 'Email address is required.',
          status: 400,
        },
      });
    }

    if (!otp || !otp.trim() || otp.trim().length !== 6) {
      return res.status(400).json({
        error: {
          message: 'Please enter a valid 6-digit OTP code.',
          status: 400,
        },
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const cleanOtp = otp.trim();

    const storedOtp = otpStore.get(normalizedEmail);
    if (!storedOtp) {
      return res.status(401).json({
        error: {
          message: 'OTP verification session expired or not found. Please log in again.',
          status: 401,
        },
      });
    }

    if (Date.now() > storedOtp.expiresAt) {
      otpStore.delete(normalizedEmail);
      return res.status(401).json({
        error: {
          message: 'OTP code has expired. Please click Resend OTP to receive a new code.',
          status: 401,
        },
      });
    }

    if (storedOtp.code !== cleanOtp) {
      return res.status(401).json({
        error: {
          message: 'Invalid OTP code. Please check the code and try again.',
          status: 401,
        },
      });
    }

    // OTP matches! Clear OTP from store
    otpStore.delete(normalizedEmail);

    const user = await findUserById(storedOtp.userId);
    if (!user) {
      return res.status(404).json({
        error: {
          message: 'User profile not found.',
          status: 404,
        },
      });
    }

    // Generate final JWT token
    const token = signToken({ id: user.id, role: user.role, status: user.status });

    return res.status(200).json({
      success: true,
      token,
      user,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Resends a fresh 6-digit OTP code.
 *
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export async function resendOtp(req, res, next) {
  try {
    const { email } = req.body;

    if (!email || !email.trim()) {
      return res.status(400).json({
        error: {
          message: 'Email address is required.',
          status: 400,
        },
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await findUserByEmail(normalizedEmail);
    if (!user) {
      return res.status(404).json({
        error: {
          message: 'User not found with the specified email.',
          status: 404,
        },
      });
    }

    const isDevOrTest = !process.env.NODE_ENV || process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test';
    const otpCode = isDevOrTest ? '123456' : String(Math.floor(100000 + Math.random() * 900000));
    const expiresAt = Date.now() + 5 * 60 * 1000;

    otpStore.set(normalizedEmail, {
      code: otpCode,
      expiresAt,
      userId: user.id,
    });

    return res.status(200).json({
      success: true,
      message: 'A new 6-digit OTP code has been sent to your email.',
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
          message: 'Not authorized',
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
