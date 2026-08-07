import {
  findAllUsers,
  findPendingOfficers,
  updateUserStatus,
  findUserById
} from '../models/user.model.js';

/**
 * Retrieves all users in the system.
 * Restricted to Admin.
 */
export async function getAllUsers(req, res, next) {
  try {
    const users = await findAllUsers();
    return res.status(200).json({
      success: true,
      users
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Retrieves officers awaiting administrator approval.
 * Restricted to Admin.
 */
export async function getPendingOfficers(req, res, next) {
  try {
    const officers = await findPendingOfficers();
    return res.status(200).json({
      success: true,
      officers
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Approves a pending officer account.
 * Restricted to Admin.
 */
export async function approveOfficer(req, res, next) {
  try {
    const { id } = req.params;
    const user = await findUserById(id);

    if (!user) {
      return res.status(404).json({
        error: {
          message: 'User not found',
          status: 404
        }
      });
    }

    const updatedUser = await updateUserStatus(id, 'approved', req.user.id);

    return res.status(200).json({
      success: true,
      message: `Officer ${user.fullName} has been approved successfully.`,
      user: updatedUser
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Rejects a pending officer account.
 * Restricted to Admin.
 */
export async function rejectOfficer(req, res, next) {
  try {
    const { id } = req.params;
    const user = await findUserById(id);

    if (!user) {
      return res.status(404).json({
        error: {
          message: 'User not found',
          status: 404
        }
      });
    }

    const updatedUser = await updateUserStatus(id, 'rejected', req.user.id);

    return res.status(200).json({
      success: true,
      message: `Officer ${user.fullName} request has been rejected.`,
      user: updatedUser
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Directly updates any user's approval status ('approved', 'rejected', 'pending').
 * Restricted to Admin.
 */
export async function changeUserStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['approved', 'rejected', 'pending'].includes(status)) {
      return res.status(400).json({
        error: {
          message: 'Invalid status value. Must be pending, approved, or rejected.',
          status: 400
        }
      });
    }

    const updatedUser = await updateUserStatus(id, status, req.user.id);
    if (!updatedUser) {
      return res.status(404).json({
        error: {
          message: 'User not found',
          status: 404
        }
      });
    }

    return res.status(200).json({
      success: true,
      user: updatedUser
    });
  } catch (error) {
    next(error);
  }
}
