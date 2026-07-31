import apiClient from '../lib/apiClient';

/**
 * Creates a new complaint.
 * @param {FormData} formData - The multipart form data containing complaint details and image file
 * @returns {Promise<Object>} The response data of the created complaint
 */
export const createComplaint = async (formData) => {
  const response = await apiClient.post('/complaints', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
  return response.data;
};

/**
 * Fetches complaints created by the currently logged-in user.
 * @returns {Promise<Object>} The list of user's complaints
 */
export const fetchMyComplaints = async () => {
  const response = await apiClient.get('/complaints/my');
  return response.data;
};

/**
 * Fetches dashboard complaints (all/assigned depending on the logged-in user's role).
 * @returns {Promise<Object>} The list of complaints for dashboard display
 */
export const fetchDashboardComplaints = async () => {
  const response = await apiClient.get('/complaints/all');
  return response.data;
};

/**
 * Fetches detailed information of a single complaint by its ID.
 * @param {string|number} id - The unique identifier of the complaint
 * @returns {Promise<Object>} Detailed complaint object
 */
export const fetchComplaintById = async (id) => {
  const response = await apiClient.get(`/complaints/${id}`);
  return response.data;
};

/**
 * Updates the status of a specific complaint.
 * @param {string|number} id - The complaint ID
 * @param {string} status - The new status value
 * @returns {Promise<Object>} The updated complaint response
 */
export const updateComplaintStatus = async (id, status) => {
  const response = await apiClient.patch(`/complaints/${id}/status`, {
    status,
  });
  return response.data;
};

/**
 * Reassigns a complaint to another officer/department.
 * @param {string|number} id - The complaint ID
 * @param {string} assignedTo - The ID of the assignee
 * @returns {Promise<Object>} The updated complaint response
 */
export const reassignComplaint = async (id, assignedTo) => {
  const response = await apiClient.patch(`/complaints/${id}/reassign`, {
    assigned_to: assignedTo,
  });
  return response.data;
};
