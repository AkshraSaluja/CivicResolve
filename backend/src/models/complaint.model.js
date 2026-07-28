import pool from '../config/db.js';

/**
 * Creates a new complaint in the database.
 * The status field is omitted here to let the database assign its default value ('submitted').
 * @param {Object} complaintData - Complaint details
 * @param {string} complaintData.title - The title of the complaint
 * @param {string} complaintData.description - The detailed description
 * @param {string} complaintData.category - The category ('pothole', 'garbage', etc.)
 * @param {string} [complaintData.priority='medium'] - The priority level ('low', 'medium', etc.)
 * @param {string|null} [complaintData.imageUrl=null] - URL to the attached image
 * @param {string|null} [complaintData.locationAddress=null] - The written address
 * @param {number|null} [complaintData.locationLat=null] - The latitude coordinate
 * @param {number|null} [complaintData.locationLng=null] - The longitude coordinate
 * @param {string} complaintData.reportedBy - UUID of the reporting user
 * @returns {Promise<Object>} The created complaint object
 */
export async function createComplaint({
  title,
  description,
  category,
  priority = 'medium',
  imageUrl = null,
  locationAddress = null,
  locationLat = null,
  locationLng = null,
  reportedBy,
  aiCategory = null,
  aiConfidence = null,
  isDuplicate = false,
  duplicateOf = null
}) {
  const query = `
    INSERT INTO complaints (
      title, 
      description, 
      category, 
      priority, 
      image_url, 
      location_address, 
      location_lat, 
      location_lng, 
      reported_by,
      ai_category,
      ai_confidence,
      is_duplicate,
      duplicate_of
    )
    VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
    RETURNING 
      id, 
      title, 
      description, 
      category, 
      priority, 
      status, 
      image_url AS "imageUrl", 
      location_address AS "locationAddress", 
      location_lat AS "locationLat", 
      location_lng AS "locationLng", 
      reported_by AS "reportedBy", 
      assigned_to AS "assignedTo", 
      created_at AS "createdAt", 
      updated_at AS "updatedAt",
      ai_category AS "aiCategory",
      ai_confidence AS "aiConfidence",
      is_duplicate AS "isDuplicate",
      duplicate_of AS "duplicateOf";
  `;
  const values = [
    title,
    description,
    category,
    priority,
    imageUrl,
    locationAddress,
    locationLat,
    locationLng,
    reportedBy,
    aiCategory,
    aiConfidence,
    isDuplicate,
    duplicateOf
  ];
  const { rows } = await pool.query(query, values);
  return rows[0];
}

/**
 * Finds all complaints reported by a specific user.
 * Ordered by newest first (created_at DESC).
 * @param {string} userId - UUID of the citizen
 * @returns {Promise<Array<Object>>} A list of complaint objects
 */
export async function findComplaintsByUser(userId) {
  const query = `
    SELECT 
      id, 
      title, 
      description, 
      category, 
      priority, 
      status, 
      image_url AS "imageUrl", 
      location_address AS "locationAddress", 
      location_lat AS "locationLat", 
      location_lng AS "locationLng", 
      reported_by AS "reportedBy", 
      assigned_to AS "assignedTo", 
      created_at AS "createdAt", 
      updated_at AS "updatedAt",
      ai_category AS "aiCategory",
      ai_confidence AS "aiConfidence",
      is_duplicate AS "isDuplicate",
      duplicate_of AS "duplicateOf"
    FROM complaints
    WHERE reported_by = $1
    ORDER BY created_at DESC;
  `;
  const { rows } = await pool.query(query, [userId]);
  return rows;
}

/**
 * Finds a specific complaint by its ID.
 * @param {string} id - UUID of the complaint
 * @returns {Promise<Object|null>} The complaint object or null if not found
 */
export async function findComplaintById(id) {
  const query = `
    SELECT 
      id, 
      title, 
      description, 
      category, 
      priority, 
      status, 
      image_url AS "imageUrl", 
      location_address AS "locationAddress", 
      location_lat AS "locationLat", 
      location_lng AS "locationLng", 
      reported_by AS "reportedBy", 
      assigned_to AS "assignedTo", 
      created_at AS "createdAt", 
      updated_at AS "updatedAt",
      ai_category AS "aiCategory",
      ai_confidence AS "aiConfidence",
      is_duplicate AS "isDuplicate",
      duplicate_of AS "duplicateOf"
    FROM complaints
    WHERE id = $1;
  `;
  const { rows } = await pool.query(query, [id]);
  return rows[0] || null;
}

/**
 * Retrieves all complaints in the database.
 * Ordered by newest first (created_at DESC).
 * @returns {Promise<Array<Object>>} A list of all complaints
 */
export async function findAllComplaints() {
  const query = `
    SELECT 
      id, 
      title, 
      description, 
      category, 
      priority, 
      status, 
      image_url AS "imageUrl", 
      location_address AS "locationAddress", 
      location_lat AS "locationLat", 
      location_lng AS "locationLng", 
      reported_by AS "reportedBy", 
      assigned_to AS "assignedTo", 
      created_at AS "createdAt", 
      updated_at AS "updatedAt",
      ai_category AS "aiCategory",
      ai_confidence AS "aiConfidence",
      is_duplicate AS "isDuplicate",
      duplicate_of AS "duplicateOf"
    FROM complaints
    ORDER BY created_at DESC;
  `;
  const { rows } = await pool.query(query);
  return rows;
}

/**
 * Finds all complaints assigned to a specific officer.
 * Ordered by priority (critical, high, medium, low) first, then newest first.
 * @param {string} officerId - UUID of the officer
 * @returns {Promise<Array<Object>>} A list of complaints assigned to the officer
 */
export async function findComplaintsAssignedTo(officerId) {
  const query = `
    SELECT 
      id, 
      title, 
      description, 
      category, 
      priority, 
      status, 
      image_url AS "imageUrl", 
      location_address AS "locationAddress", 
      location_lat AS "locationLat", 
      location_lng AS "locationLng", 
      reported_by AS "reportedBy", 
      assigned_to AS "assignedTo", 
      created_at AS "createdAt", 
      updated_at AS "updatedAt",
      ai_category AS "aiCategory",
      ai_confidence AS "aiConfidence",
      is_duplicate AS "isDuplicate",
      duplicate_of AS "duplicateOf"
    FROM complaints
    WHERE assigned_to = $1
    ORDER BY 
      CASE priority
        WHEN 'critical' THEN 1
        WHEN 'high' THEN 2
        WHEN 'medium' THEN 3
        WHEN 'low' THEN 4
        ELSE 5
      END ASC,
      created_at DESC;
  `;
  const { rows } = await pool.query(query, [officerId]);
  return rows;
}

/**
 * Updates the status of a specific complaint.
 * Automatically bumps updated_at to now().
 * @param {string} id - UUID of the complaint
 * @param {string} status - The new status ('submitted', 'acknowledged', 'in_progress', 'resolved')
 * @returns {Promise<Object|null>} The updated complaint object or null if not found
 */
export async function updateComplaintStatus(id, status) {
  const query = `
    UPDATE complaints
    SET status = $1, updated_at = now()
    WHERE id = $2
    RETURNING 
      id, 
      title, 
      description, 
      category, 
      priority, 
      status, 
      image_url AS "imageUrl", 
      location_address AS "locationAddress", 
      location_lat AS "locationLat", 
      location_lng AS "locationLng", 
      reported_by AS "reportedBy", 
      assigned_to AS "assignedTo", 
      created_at AS "createdAt", 
      updated_at AS "updatedAt",
      ai_category AS "aiCategory",
      ai_confidence AS "aiConfidence",
      is_duplicate AS "isDuplicate",
      duplicate_of AS "duplicateOf";
  `;
  const { rows } = await pool.query(query, [status, id]);
  return rows[0] || null;
}

/**
 * Reassigns a specific complaint to a different officer (or unassigns it).
 * Automatically bumps updated_at to now().
 * @param {string} id - UUID of the complaint
 * @param {string|null} newAssigneeId - UUID of the new officer or null to unassign
 * @returns {Promise<Object|null>} The updated complaint object or null if not found
 */
export async function reassignComplaint(id, newAssigneeId) {
  const query = `
    UPDATE complaints
    SET assigned_to = $1, updated_at = now()
    WHERE id = $2
    RETURNING 
      id, 
      title, 
      description, 
      category, 
      priority, 
      status, 
      image_url AS "imageUrl", 
      location_address AS "locationAddress", 
      location_lat AS "locationLat", 
      location_lng AS "locationLng", 
      reported_by AS "reportedBy", 
      assigned_to AS "assignedTo", 
      created_at AS "createdAt", 
      updated_at AS "updatedAt",
      ai_category AS "aiCategory",
      ai_confidence AS "aiConfidence",
      is_duplicate AS "isDuplicate",
      duplicate_of AS "duplicateOf";
  `;
  const { rows } = await pool.query(query, [newAssigneeId, id]);
  return rows[0] || null;
}
