import { body, validationResult } from 'express-validator';

/**
 * Shared middleware to process validation results.
 * Responds with a 422 Unprocessable Entity and the details of errors.
 */
export function handleValidationErrors(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const firstMsg = errors.array()[0]?.msg || 'Validation failed';
    return res.status(422).json({
      error: {
        message: firstMsg,
        status: 422,
        details: errors.array(),
      },
    });
  }
  next();
}

/**
 * Validation middleware for registration.
 */
export const registerValidator = [
  body('full_name')
    .trim()
    .notEmpty()
    .withMessage('Full name is required'),
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters long'),
  body('role')
    .optional({ checkFalsy: true })
    .isIn(['citizen', 'officer'])
    .withMessage('Role must be either citizen or officer'),
  body('department')
    .optional({ checkFalsy: true })
    .trim(),
  body('phone')
    .optional({ checkFalsy: true })
    .trim(),
  handleValidationErrors,
];

/**
 * Validation middleware for login.
 */
export const loginValidator = [
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Password is required'),
  handleValidationErrors,
];

/**
 * Validation middleware for OTP verification.
 */
export const otpValidator = [
  body('email')
    .isEmail()
    .withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('otp')
    .trim()
    .isLength({ min: 6, max: 6 })
    .withMessage('OTP code must be exactly 6 digits'),
  handleValidationErrors,
];
