import apiClient from '../lib/apiClient';

/**
 * Registers a new user.
 * @param {Object} userData
 * @param {string} userData.full_name
 * @param {string} userData.email
 * @param {string} userData.password
 * @param {string} userData.phone
 * @returns {Promise<Object>} Response data from the API
 */
export const registerUser = async ({ full_name, email, password, phone }) => {
  const response = await apiClient.post('/auth/register', {
    full_name,
    email,
    password,
    phone,
  });
  return response.data;
};

/**
 * Logs in an existing user.
 * @param {Object} credentials
 * @param {string} credentials.email
 * @param {string} credentials.password
 * @returns {Promise<Object>} Response data containing token and user info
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
 * @returns {Promise<Object>} Current user details
 */
export const fetchCurrentUser = async () => {
  const response = await apiClient.get('/auth/me');
  return response.data;
};
