const TOKEN_KEY = 'crowndrive_token';

/** Read the stored JWT from localStorage, returning null if missing or blocked. */
export function getAuthToken() {
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

/** Persist the JWT in localStorage for Authorization: Bearer requests. */
export function setAuthToken(token) {
  if (!token) return;
  try {
    window.localStorage.setItem(TOKEN_KEY, token);
  } catch {
    // Ignore storage quota or private-mode access errors.
  }
}

/** Remove any stored JWT from localStorage. */
export function clearAuthToken() {
  try {
    window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    // Ignore storage access errors.
  }
}
