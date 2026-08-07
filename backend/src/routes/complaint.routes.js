import { Router } from 'express';
import {
  createComplaint,
  getMyComplaints,
  getAllComplaints,
  getComplaintById,
  updateStatus,
  reassign,
} from '../controllers/complaint.controller.js';
import { protect } from '../middlewares/authMiddleware.js';
import { restrictTo } from '../middlewares/roleMiddleware.js';
import upload from '../middlewares/upload.js';
import {
  createComplaintValidator,
  statusUpdateValidator,
  reassignValidator,
} from '../validators/complaint.validator.js';
import { handleValidationErrors } from '../validators/auth.validator.js';

const router = Router();

/**
 * @route   POST /api/complaints
 * @desc    Create a new complaint
 * @access  Private (Citizen, Officer, Admin)
 */
router.post(
  '/',
  protect,
  upload.single('image'),
  createComplaintValidator,
  handleValidationErrors,
  createComplaint
);

/**
 * @route   GET /api/complaints/my
 * @desc    Get all complaints reported by the current citizen user
 * @access  Private (Citizen, Officer, Admin)
 */
router.get(
  '/my',
  protect,
  getMyComplaints
);

/**
 * @route   GET /api/complaints/all
 * @desc    Get all complaints (restricted to officers and admins)
 * @access  Private (Officer, Admin)
 */
router.get(
  '/all',
  protect,
  restrictTo('officer', 'admin'),
  getAllComplaints
);

/**
 * @route   GET /api/complaints/:id
 * @desc    Get complaint by ID
 * @access  Private (Citizen owns it, or Officer, Admin)
 */
router.get(
  '/:id',
  protect,
  getComplaintById
);

/**
 * @route   PATCH /api/complaints/:id/status
 * @desc    Update complaint status
 * @access  Private (Officer, Admin)
 */
router.patch(
  '/:id/status',
  protect,
  restrictTo('officer', 'admin'),
  upload.single('resolutionImage'),
  statusUpdateValidator,
  handleValidationErrors,
  updateStatus
);

/**
 * @route   PATCH /api/complaints/:id/reassign
 * @desc    Reassign complaint to another officer
 * @access  Private (Admin only)
 */
router.patch(
  '/:id/reassign',
  protect,
  restrictTo('admin'),
  reassignValidator,
  handleValidationErrors,
  reassign
);

export default router;
