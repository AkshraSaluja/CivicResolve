import apiClient from '../lib/apiClient';

/**
 * Registers a new user (Citizen or Officer).
 */
export const registerUser = async ({ full_name, email, password, phone, role = 'citizen', department = null }) => {
  const response = await apiClient.post('/auth/register', {
    full_name,
    email,
    password,
    phone,
    role,
    department,
  });
  return response.data;
};

/**
 * Logs in an existing user.
 */
export const loginUser = async ({ email, password }) => {
  const response = await apiClient.post('/auth/login', {
    email,
    password,
  });
  return response.data;
};

/**
 * Fetches the currently authenticated user details.
 */
export const fetchCurrentUser = async () => {
  const response = await apiClient.get('/auth/me');
  return response.data;
};

/**
 * Admin: Fetches officers awaiting approval.
 */
export const fetchPendingOfficers = async () => {
  const response = await apiClient.get('/users/pending-officers');
  return response.data;
};

/**
 * Admin: Approves an officer account.
 */
export const approveOfficer = async (id) => {
  const response = await apiClient.patch(`/users/${id}/approve`);
  return response.data;
};

/**
 * Admin: Rejects an officer request.
 */
export const rejectOfficer = async (id) => {
  const response = await apiClient.patch(`/users/${id}/reject`);
  return response.data;
};

/**
 * Admin: Fetches all registered users.
 */
export const fetchAllUsers = async () => {
  const response = await apiClient.get('/users');
  return response.data;
};

/**
 * Admin: Direct status change for any user.
 */
export const updateUserStatus = async (id, status) => {
  const response = await apiClient.patch(`/users/${id}/status`, { status });
  return response.data;
};
