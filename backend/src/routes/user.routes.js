import { Router } from 'express';
import {
  getAllUsers,
  getPendingOfficers,
  approveOfficer,
  rejectOfficer,
  changeUserStatus
} from '../controllers/user.controller.js';
import { protect } from '../middlewares/authMiddleware.js';
import { restrictTo } from '../middlewares/roleMiddleware.js';

const router = Router();

// All routes here are restricted to Admin
router.use(protect, restrictTo('admin'));

router.get('/', getAllUsers);
router.get('/pending-officers', getPendingOfficers);
router.patch('/:id/approve', approveOfficer);
router.patch('/:id/reject', rejectOfficer);
router.patch('/:id/status', changeUserStatus);

export default router;
