import axios from 'axios';

export const AUTH_TOKEN_KEY = 'tenantsaas.token';
export const AUTH_CSRF_KEY = 'tenantsaas.csrf';
export const AUTH_SESSION_KEY = 'tenantsaas.session';

export const API_BASE_URL = import.meta.env.API_BASE_URL;

export function getAuthToken() {
  return sessionStorage.getItem(AUTH_TOKEN_KEY);
}

export function setAuthToken(token) {
  if (token) sessionStorage.setItem(AUTH_TOKEN_KEY, token);
  else sessionStorage.removeItem(AUTH_TOKEN_KEY);
}

export function getCsrfToken() {
  return sessionStorage.getItem(AUTH_CSRF_KEY);
}

export function setCsrfToken(token) {
  if (token) sessionStorage.setItem(AUTH_CSRF_KEY, token);
  else sessionStorage.removeItem(AUTH_CSRF_KEY);
}

export function clearAuthStorage() {
  sessionStorage.removeItem(AUTH_TOKEN_KEY);
  sessionStorage.removeItem(AUTH_CSRF_KEY);
  sessionStorage.removeItem(AUTH_SESSION_KEY);
}

export function getApiErrorMessage(error, fallback = 'Request failed') {
  const payload = error?.response?.data;
  if (payload?.error?.message) return payload.error.message;
  if (payload?.error?.details?.[0]?.message) return payload.error.details[0].message;
  if (payload?.message) return payload.message;
  if (!error?.response) return 'Unable to reach the auth API.';
  return error?.message || fallback;
}

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = getAuthToken();
  const csrfToken = getCsrfToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  if (csrfToken) {
    config.headers['x-csrf-token'] = csrfToken;
  }

  return config;
});

let refreshPromise = null;

async function refreshAccessToken() {
  const csrfToken = getCsrfToken();
  const { data } = await axios.post(
    `${API_BASE_URL}/auth/refresh`,
    null,
    {
      withCredentials: true,
      headers: {
        'Content-Type': 'application/json',
        ...(csrfToken ? { 'x-csrf-token': csrfToken } : {}),
      },
    },
  );

  const payload = data?.data ?? data ?? {};
  if (payload.accessToken) setAuthToken(payload.accessToken);
  if (payload.csrfToken) setCsrfToken(payload.csrfToken);
  return payload.accessToken || getAuthToken();
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const status = error.response?.status;
    const original = error.config || {};
    const requestUrl = original.url || '';
    const skipRefresh = ['/auth/login', '/auth/refresh', '/auth/logout', '/auth/password/reset'].some((path) =>
      requestUrl.includes(path),
    );

    if (status === 401 && !original._retry && !skipRefresh) {
      original._retry = true;
      try {
        refreshPromise = refreshPromise || refreshAccessToken();
        const nextToken = await refreshPromise;
        refreshPromise = null;
        if (nextToken) {
          original.headers = original.headers || {};
          original.headers.Authorization = `Bearer ${nextToken}`;
          return api(original);
        }
      } catch {
        refreshPromise = null;
      }

      clearAuthStorage();
      if (!window.location.pathname.startsWith('/login') && !window.location.pathname.startsWith('/forgot-password') && !window.location.pathname.startsWith('/reset-password')) {
        window.location.assign('/login');
      }
    }

    return Promise.reject(new Error(getApiErrorMessage(error)));
  },
);

export default api;
