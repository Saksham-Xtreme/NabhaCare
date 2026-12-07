import api from '../lib/api';

const API_BASE = import.meta.env.VITE_API_URL || '';

/**
 * Register a new PATIENT or DOCTOR account.
 * POST /auth/register
 */
export async function registerUser(payload) {
  // Axios baseURL already includes '/api', so we only use the route after that.
  const { data } = await api.post('/auth/register', payload);
  return data;
}

/**
 * Log in with email and password.
 * POST /auth/login
 */
export async function loginUser(credentials) {
  const { data } = await api.post('/auth/login', credentials);
  return data;
}

/**
 * Fetch the currently authenticated user.
 * GET /auth/me
 */
export async function fetchCurrentUser() {
  const { data } = await api.get('/auth/me');
  return data;
}

/**
 * Complete profile for a Google OAuth user.
 * PATCH /auth/complete-profile
 */
export async function completeUserProfile(payload) {
  const { data } = await api.patch('/auth/complete-profile', payload);
  return data;
}

/**
 * Build the backend Google OAuth start URL for the selected role.
 * GET /auth/google?role=PATIENT|DOCTOR
 */
export function getGoogleAuthUrl(role) {
  // API_BASE already ends with '/api', so we append the route without another '/api'.
  return `${API_BASE}/auth/google?role=${encodeURIComponent(role)}`;
}

export function saveOAuthRedirect(nextPath) {
  if (typeof window === 'undefined') return;
  const safePath = getSafeInternalPath(nextPath);
  if (safePath) window.sessionStorage.setItem('oauth_next_path', safePath);
  else window.sessionStorage.removeItem('oauth_next_path');
}

/** Only accept a same-origin app path as an authentication destination. */
export function getSafeInternalPath(candidate) {
  if (typeof candidate !== 'string' || !candidate.startsWith('/') || candidate.startsWith('//') || candidate.includes('\\')) {
    return null;
  }

  try {
    const url = new URL(candidate, window.location.origin);
    if (url.origin !== window.location.origin) return null;
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return null;
  }
}
