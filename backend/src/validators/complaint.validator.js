import { body } from 'express-validator';
import { handleValidationErrors } from './auth.validator.js';

const VALID_CATEGORIES = [
  'pothole',
  'garbage',
  'streetlight',
  'water_leak',
  'sewage',
  'illegal_dumping',
  'other',
];

const VALID_STATUSES = [
  'submitted',
  'acknowledged',
  'in_progress',
  'resolved',
];

/**
 * Validation rules for creating a complaint.
 */
export const createComplaintValidator = [
  body('title')
    .optional({ nullable: true, checkFalsy: true })
    .trim()
    .notEmpty()
    .withMessage('Title cannot be empty or whitespace')
    .isLength({ max: 200 })
    .withMessage('Title cannot exceed 200 characters'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required and cannot be empty or whitespace'),
  body('category')
    .trim()
    .notEmpty()
    .withMessage('Category is required')
    .isIn(VALID_CATEGORIES)
    .withMessage(`Category must be one of: ${VALID_CATEGORIES.join(', ')}`),
  body('priority')
    .optional()
    .trim()
    .isIn(['low', 'medium', 'high', 'critical'])
    .withMessage('Priority must be low, medium, high, or critical'),
  body('location_address')
    .optional()
    .trim()
    .isString()
    .withMessage('Location address must be a string'),
  body('location_lat')
    .optional({ nullable: true, checkFalsy: true })
    .isNumeric()
    .withMessage('Location latitude must be a valid number'),
  body('location_lng')
    .optional({ nullable: true, checkFalsy: true })
    .isNumeric()
    .withMessage('Location longitude must be a valid number'),
  handleValidationErrors,
];

/**
 * Validation rules for updating complaint status.
 */
export const statusUpdateValidator = [
  body('status')
    .trim()
    .notEmpty()
    .withMessage('Status is required')
    .isIn(VALID_STATUSES)
    .withMessage(`Status must be one of: ${VALID_STATUSES.join(', ')}`),
  handleValidationErrors,
];

/**
 * Validation rules for reassigning a complaint to an officer.
 */
export const reassignValidator = [
  body('assigned_to')
    .notEmpty()
    .withMessage('assigned_to is required')
    .isUUID()
    .withMessage('assigned_to must be a valid UUID format'),
  handleValidationErrors,
];
