import { translateCurrent } from '../i18n/useLanguage';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export const SERVER_ORIGIN = API_URL.replace(/\/api\/?$/, '');

export function resolveImageUrl(imageUrl) {
  if (!imageUrl || typeof imageUrl !== 'string') return '';
  if (
    imageUrl.startsWith('blob:') ||
    imageUrl.startsWith('data:') ||
    imageUrl.startsWith('http://') ||
    imageUrl.startsWith('https://')
  ) {
    return imageUrl;
  }
  if (imageUrl.startsWith('/')) {
    return `${SERVER_ORIGIN}${imageUrl}`;
  }
  return imageUrl;
}

export async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem('catinder_token');
  const isFormData = options.body instanceof FormData;

  const headers = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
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
