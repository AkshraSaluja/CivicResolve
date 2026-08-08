import fs from 'fs/promises';
import {
  createComplaint as createComplaintModel,
  findComplaintsByUser,
  findComplaintById,
  findAllComplaints,
  findComplaintsAssignedTo,
  updateComplaintStatus,
  reassignComplaint
} from '../models/complaint.model.js';
import { analyzeComplaint } from '../services/aiService.js';

/**
 * Creates a new complaint.
 *
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export async function createComplaint(req, res, next) {
  try {
    const { title: bodyTitle, category, description, priority, location_address, location_lat, location_lng } = req.body;

    let imageUrl = null;
    let imageBuffer = null;
    let filename = null;
    if (req.file) {
      imageUrl = `/uploads/${req.file.filename}`;
      try {
        imageBuffer = await fs.readFile(req.file.path);
        filename = req.file.originalname;
      } catch (err) {
        console.error('Failed to read uploaded image from disk:', err);
      }
    }

    const aiResult = await analyzeComplaint({
      imageBuffer,
      filename,
      description,
      category,
      lat: location_lat ? parseFloat(location_lat) : null,
      lng: location_lng ? parseFloat(location_lng) : null
    });

    const Category = category ? (category.trim().charAt(0).toUpperCase() + category.trim().slice(1)) : 'Complaint';
    const locationText = location_address ? location_address.trim() : 'an unspecified location';
    const title = bodyTitle ? bodyTitle.trim() : `${Category} reported near ${locationText}`;

    const complaint = await createComplaintModel({
      title,
      description,
      category,
      priority: aiResult.priority,
      imageUrl,
      locationAddress: location_address || null,
      locationLat: location_lat ? parseFloat(location_lat) : null,
      locationLng: location_lng ? parseFloat(location_lng) : null,
      reportedBy: req.user.id,
      aiCategory: aiResult.ai_category,
      aiConfidence: aiResult.ai_confidence,
      isDuplicate: aiResult.is_duplicate,
      duplicateOf: aiResult.duplicate_of
    });

    return res.status(201).json({
      success: true,
      complaint
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Retrieves all complaints reported by the logged-in user.
 *
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export async function getMyComplaints(req, res, next) {
  try {
    const complaints = await findComplaintsByUser(req.user.id);
    return res.status(200).json({
      success: true,
      complaints
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Retrieves a single complaint by ID.
 * Citizens can only view their own complaints.
 *
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export async function getComplaintById(req, res, next) {
  try {
    const { id } = req.params;
    const complaint = await findComplaintById(id);

    if (!complaint) {
      return res.status(404).json({
        error: {
          message: 'Complaint not found',
          status: 404
        }
      });
    }

    if (req.user.role === 'citizen') {
      const reportedBy = complaint.reportedBy || complaint.reported_by;
      if (reportedBy !== req.user.id) {
        return res.status(403).json({
          error: {
            message: 'Forbidden: You are not authorized to view this complaint',
            status: 403
          }
        });
      }
    }

    return res.status(200).json({
      success: true,
      complaint
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Retrieves all complaints.
 * Officers get complaints assigned to them. Admins get all complaints.
 *
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export async function getAllComplaints(req, res, next) {
  try {
    if (req.user.role !== 'officer' && req.user.role !== 'admin') {
      return res.status(403).json({
        error: {
          message: 'Forbidden: You do not have permission to view all complaints',
          status: 403
        }
      });
    }

    let complaints;
    if (req.user.role === 'officer') {
      complaints = await findComplaintsAssignedTo(req.user.id);
    } else if (req.user.role === 'admin') {
      complaints = await findAllComplaints();
    }

    return res.status(200).json({
      success: true,
      complaints
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Updates the status of a complaint.
 * Restricted to officer and admin.
 *
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export async function updateStatus(req, res, next) {
  try {
    if (req.user.role !== 'officer' && req.user.role !== 'admin') {
      return res.status(403).json({
        error: {
          message: 'Forbidden: You do not have permission to update complaint status',
          status: 403
        }
      });
    }

    const { id } = req.params;
    const { status, resolution_notes } = req.body;

    let resolutionImageUrl = null;
    if (req.file) {
      resolutionImageUrl = `/uploads/${req.file.filename}`;
    } else if (req.body.resolution_image_url) {
      resolutionImageUrl = req.body.resolution_image_url;
    }

    const updatedComplaint = await updateComplaintStatus(id, status, resolutionImageUrl, resolution_notes || null);
    if (!updatedComplaint) {
      return res.status(404).json({
        error: {
          message: 'Complaint not found',
          status: 404
        }
      });
    }

    return res.status(200).json({
      success: true,
      complaint: updatedComplaint
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Reassigns a complaint to another officer.
 * Restricted to admin only.
 *
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 */
export async function reassign(req, res, next) {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        error: {
          message: 'Forbidden: Only admins can reassign complaints',
          status: 403
        }
      });
    }

    const { id } = req.params;
    const { assigned_to } = req.body;

    const updatedComplaint = await reassignComplaint(id, assigned_to);
    if (!updatedComplaint) {
      return res.status(404).json({
        error: {
          message: 'Complaint not found',
          status: 404
        }
      });
    }

    return res.status(200).json({
      success: true,
      complaint: updatedComplaint
    });
  } catch (error) {
    next(error);
  }
}
