import axios from 'axios';
import FormData from 'form-data';
import config from '../config/env.js';

/**
 * Sends a complaint's details and image to the AI service for analysis.
 * 
 * @param {Object} params
 * @param {Buffer} params.imageBuffer - The raw buffer of the uploaded image
 * @param {string} params.filename - The filename for the image upload
 * @param {string} params.description - The user-provided text description
 * @param {string} params.category - The user-provided category
 * @param {number} params.lat - Latitude coordinate
 * @param {number} params.lng - Longitude coordinate
 * @returns {Promise<Object>} The combined analysis results
 */
export async function analyzeComplaint({
  imageBuffer,
  filename,
  description,
  category,
  lat,
  lng
}) {
  const safeDefaults = {
    ai_category: null,
    ai_confidence: null,
    priority: 'medium',
    is_duplicate: false,
    duplicate_of: null
  };

  try {
    const form = new FormData();
    
    if (imageBuffer) {
      form.append('image', imageBuffer, { filename: filename || 'image.jpg' });
    }
    
    form.append('description', description || '');
    form.append('category', category || '');
    form.append('lat', String(lat !== undefined && lat !== null ? lat : 0.0));
    form.append('lng', String(lng !== undefined && lng !== null ? lng : 0.0));

    const baseUrl = (config.aiServiceUrl || 'http://localhost:8000').replace(/\/+$/, '');
    const response = await axios.post(`${baseUrl}/analyze`, form, {
      headers: {
        ...form.getHeaders()
      },
      timeout: 5000 // 5 seconds timeout
    });

    const data = response.data;
    
    return {
      ai_category: data.ai_category !== undefined ? data.ai_category : null,
      ai_confidence: data.ai_confidence !== undefined ? data.ai_confidence : null,
      priority: data.priority || 'medium',
      is_duplicate: !!data.is_duplicate,
      duplicate_of: data.duplicate_of || null
    };
  } catch (error) {
    console.error('AI service analysis failed, returning safe defaults:', error.message || error);
    return safeDefaults;
  }
}
