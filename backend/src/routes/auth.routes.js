import { Router } from 'express';
import { register, login, verifyOtp, resendOtp, getCurrentUser } from '../controllers/auth.controller.js';
import { registerValidator, loginValidator, otpValidator } from '../validators/auth.validator.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = Router();

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user
 * @access  Public
 */
router.post('/register', registerValidator, register);

/**
 * @route   POST /api/auth/login
 * @desc    Log in user and initiate OTP step
 * @access  Public
 */
router.post('/login', loginValidator, login);

/**
 * @route   POST /api/auth/verify-otp
 * @desc    Verify OTP code and retrieve access token
 * @access  Public
 */
router.post('/verify-otp', otpValidator, verifyOtp);

/**
 * @route   POST /api/auth/resend-otp
 * @desc    Resend a fresh OTP code to user's email
 * @access  Public
 */
router.post('/resend-otp', resendOtp);

/**
 * @route   GET /api/auth/me
 * @desc    Get details of the currently authenticated user
 * @access  Private (Citizen, Officer, Admin)
 */
router.get('/me', protect, getCurrentUser);

export default router;
