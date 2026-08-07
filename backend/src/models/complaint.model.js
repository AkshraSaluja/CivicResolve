import pool from '../config/db.js';

const SELECT_FIELDS = `
  c.id, 
  c.title, 
  c.description, 
  c.category, 
  c.priority, 
  c.status, 
  c.image_url AS "imageUrl", 
  c.location_address AS "locationAddress", 
  c.location_lat AS "locationLat", 
  c.location_lng AS "locationLng", 
  c.reported_by AS "reportedBy", 
  c.assigned_to AS "assignedTo", 
  c.created_at AS "createdAt", 
  c.updated_at AS "updatedAt",
  c.ai_category AS "aiCategory",
  c.ai_confidence AS "aiConfidence",
  c.is_duplicate AS "isDuplicate",
  c.duplicate_of AS "duplicateOf",
  c.resolution_image_url AS "resolutionImageUrl",
  c.resolution_notes AS "resolutionNotes",
  u_rep.full_name AS "reporterName",
  u_ass.full_name AS "officerName"
`;

const JOIN_CLAUSE = `
  FROM complaints c
  LEFT JOIN users u_rep ON c.reported_by = u_rep.id
  LEFT JOIN users u_ass ON c.assigned_to = u_ass.id
`;

/**
 * Creates a new complaint in the database.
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
      duplicate_of AS "duplicateOf",
      resolution_image_url AS "resolutionImageUrl",
      resolution_notes AS "resolutionNotes";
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
 */
export async function findComplaintsByUser(userId) {
  const query = `
    SELECT ${SELECT_FIELDS}
    ${JOIN_CLAUSE}
    WHERE c.reported_by = $1
    ORDER BY c.created_at DESC;
  `;
  const { rows } = await pool.query(query, [userId]);
  return rows;
}

/**
 * Finds a specific complaint by its ID.
 */
export async function findComplaintById(id) {
  const query = `
    SELECT ${SELECT_FIELDS}
    ${JOIN_CLAUSE}
    WHERE c.id = $1;
  `;
  const { rows } = await pool.query(query, [id]);
  return rows[0] || null;
}

/**
 * Retrieves all complaints in the database.
 */
export async function findAllComplaints() {
  const query = `
    SELECT ${SELECT_FIELDS}
    ${JOIN_CLAUSE}
    ORDER BY c.created_at DESC;
  `;
  const { rows } = await pool.query(query);
  return rows;
}

/**
 * Finds all complaints assigned to a specific officer.
 */
export async function findComplaintsAssignedTo(officerId) {
  const query = `
    SELECT ${SELECT_FIELDS}
    ${JOIN_CLAUSE}
    WHERE c.assigned_to = $1
    ORDER BY 
      CASE c.priority
        WHEN 'critical' THEN 1
        WHEN 'high' THEN 2
        WHEN 'medium' THEN 3
        WHEN 'low' THEN 4
        ELSE 5
      END ASC,
      c.created_at DESC;
  `;
  const { rows } = await pool.query(query, [officerId]);
  return rows;
}

/**
 * Updates the status of a specific complaint, with optional resolution image & notes.
 */
export async function updateComplaintStatus(id, status, resolutionImageUrl = null, resolutionNotes = null) {
  const query = `
    UPDATE complaints
    SET 
      status = $1, 
      resolution_image_url = COALESCE($2, resolution_image_url),
      resolution_notes = COALESCE($3, resolution_notes),
      updated_at = now()
    WHERE id = $4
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
      duplicate_of AS "duplicateOf",
      resolution_image_url AS "resolutionImageUrl",
      resolution_notes AS "resolutionNotes";
  `;
  const { rows } = await pool.query(query, [status, resolutionImageUrl, resolutionNotes, id]);
  return rows[0] || null;
}

/**
 * Reassigns a specific complaint to a different officer (or unassigns it).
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
      duplicate_of AS "duplicateOf",
      resolution_image_url AS "resolutionImageUrl",
      resolution_notes AS "resolutionNotes";
  `;
  const { rows } = await pool.query(query, [newAssigneeId, id]);
  return rows[0] || null;
}
