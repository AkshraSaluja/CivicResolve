import { Router } from 'express';
import { register, login, getCurrentUser } from '../controllers/auth.controller.js';
import { registerValidator, loginValidator } from '../validators/auth.validator.js';
import { protect } from '../middlewares/authMiddleware.js';

const router = Router();

/**
 * @route   POST /api/auth/register
 * @desc    Register a new citizen user
 * @access  Public
 */
router.post('/register', registerValidator, register);

/**
 * @route   POST /api/auth/login
 * @desc    Log in user and retrieve token
 * @access  Public
 */
router.post('/login', loginValidator, login);

/**
 * @route   GET /api/auth/me
 * @desc    Get details of the currently authenticated user
 * @access  Private (Citizen, Officer, Admin)
 */
router.get('/me', protect, getCurrentUser);

export default router;
