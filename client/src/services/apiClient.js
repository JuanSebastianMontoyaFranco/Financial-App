const TOKEN_STORAGE_KEY = 'pb-auth-token';

const API_BASE_URL = normalizeEnvBase(import.meta.env.VITE_API_BASE_URL, 'http://localhost:4000/api/v1');
const ASSET_BASE_URL =
  typeof import.meta.env.VITE_ASSETS_BASE_URL === 'string'
    ? normalizeEnvBase(import.meta.env.VITE_ASSETS_BASE_URL, '')
    : isAbsoluteUrl(API_BASE_URL)
      ? new URL(API_BASE_URL).origin
      : '';

function buildUrl(path) {
  if (path.startsWith('http')) return path;
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  if (!API_BASE_URL) {
    return normalizedPath;
  }

  if (isAbsoluteUrl(API_BASE_URL)) {
    return `${API_BASE_URL}${normalizedPath}`;
  }

  return `${API_BASE_URL}${normalizedPath}`;
}

function getStoredToken() {
  return localStorage.getItem(TOKEN_STORAGE_KEY) ?? sessionStorage.getItem(TOKEN_STORAGE_KEY);
}

function persistToken(token, remember = true) {
  if (token) {
    if (remember) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token);
      sessionStorage.removeItem(TOKEN_STORAGE_KEY);
    } else {
      sessionStorage.setItem(TOKEN_STORAGE_KEY, token);
      localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  }
}

async function apiRequest(path, options = {}) {
  const {
    method = 'GET',
    body,
    headers = {},
    token,
    skipAuth = false,
    signal
  } = options;

  const isFormData = body instanceof FormData;
  const requestHeaders = new Headers(headers);

  if (!isFormData && body && !requestHeaders.has('Content-Type')) {
    requestHeaders.set('Content-Type', 'application/json');
  }

  if (!skipAuth) {
    const authToken = token ?? getStoredToken();
    if (authToken) {
      requestHeaders.set('Authorization', `Bearer ${authToken}`);
    }
  }

  const response = await fetch(buildUrl(path), {
    method,
    headers: requestHeaders,
    body: body && !isFormData ? JSON.stringify(body) : body,
    signal
  });

  let payload = null;
  try {
    payload = await response.json();
  } catch (_error) {
    payload = null;
  }

  if (!response.ok) {
    console.error('[apiRequest] request failed', {
      url: buildUrl(path),
      status: response.status,
      payload
    });
    const message = payload?.message || 'Ocurrió un error al comunicarse con el servidor';
    throw new Error(message);
  }

  return payload?.data ?? null;
}

export function getAssetUrl(path) {
  if (!path) return '';
  if (path.startsWith('http')) return path;
  const normalized = path.startsWith('/') ? path : `/${path}`;
  if (!ASSET_BASE_URL) {
    return normalized;
  }

  if (isAbsoluteUrl(ASSET_BASE_URL)) {
    return `${ASSET_BASE_URL}${normalized}`;
  }

  if (normalized.startsWith(ASSET_BASE_URL)) {
    return normalized;
  }

  return `${ASSET_BASE_URL}${normalized}`;
}

function normalizeEnvBase(value, fallback) {
  if (typeof value !== 'string') {
    return fallback;
  }

  return value.replace(/\/$/, '');
}

function isAbsoluteUrl(value) {
  return /^https?:\/\//i.test(value);
}

export { apiRequest, persistToken, getStoredToken, TOKEN_STORAGE_KEY, API_BASE_URL, ASSET_BASE_URL };
