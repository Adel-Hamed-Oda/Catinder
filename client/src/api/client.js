import { translateCurrent } from '../i18n/useLanguage';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem('catinder_token');

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  let response;
  try {
    response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers,
    });
  } catch {
    throw new Error(translateCurrent('errors.serverUnreachable'));
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(
      data.message
        ? data.message
        : translateCurrent('errors.requestFailed', { status: response.status })
    );
    error.status = response.status;
    throw error;
  }

  return data;
}
