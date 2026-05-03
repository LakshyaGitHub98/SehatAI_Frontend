/* ============================================================
   SehatAI – api.js
   Base API configuration and shared fetch helper
   ============================================================ */

const API_BASE = 'http://localhost:5000'; // ← Update to your backend URL

/**
 * Generic API request helper.
 * Automatically attaches JWT from localStorage when available.
 */
async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('sehat_token');

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...(options.headers || {}),
  };

  const config = {
    ...options,
    headers,
  };

  const response = await fetch(`${API_BASE}${endpoint}`, config);

  // Handle 401 – token expired / invalid
  if (response.status === 401) {
    localStorage.removeItem('sehat_token');
    localStorage.removeItem('sehat_user');
    window.location.href = 'login.html';
    return;
  }

  return response;
}