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
 * Accepts either a status string OR FormData with status, resolution_notes, resolutionImage.
 * @param {string|number} id - The complaint ID
 * @param {string|FormData} payload - The status string or FormData
 * @returns {Promise<Object>} The updated complaint response
 */
export const updateComplaintStatus = async (id, payload) => {
  let response;
  if (payload instanceof FormData) {
    response = await apiClient.patch(`/complaints/${id}/status`, payload, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  } else if (typeof payload === 'object') {
    response = await apiClient.patch(`/complaints/${id}/status`, payload);
  } else {
    response = await apiClient.patch(`/complaints/${id}/status`, {
      status: payload,
    });
  }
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
