import axios from 'axios';

export const AUTH_SESSION_KEY = 'tenantsaas.session';
export const TENANT_ID_KEY = 'tenantsaas.tenantId';
export const BRANCH_ID_KEY = 'tenantsaas.branchId';

const configuredApiBaseUrl = import.meta.env.API_BASE_URL;
const usesAbsoluteApiUrl = /^https?:\/\//i.test(String(configuredApiBaseUrl || ''));

// Local Vite talks to the live API through a same-origin proxy so refresh/CSRF cookies are first-party.
export const API_BASE_URL =
  import.meta.env.DEV && usesAbsoluteApiUrl ? '/api/v1' : configuredApiBaseUrl;

const AUTH_COOKIE_NAMES = {
  token: 'access_token',
  csrf: 'tenantsaas_csrf',
  apiCsrf: 'csrf_token',
};

function getCookie(name) {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp(`(?:^|;\\s*)${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

function setCookie(name, value) {
  if (typeof document === 'undefined') return;
  if (value) {
    const secure = window.location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${name}=${encodeURIComponent(value)}; path=/; SameSite=Lax${secure}`;
  } else {
    document.cookie = `${name}=; path=/; Max-Age=0`;
  }
}

export function getAuthToken() {
  return getCookie(AUTH_COOKIE_NAMES.token);
}

export function setAuthToken(token) {
  setCookie(AUTH_COOKIE_NAMES.token, token);
}

export function getCsrfToken() {
  return getCookie(AUTH_COOKIE_NAMES.apiCsrf) || getCookie(AUTH_COOKIE_NAMES.csrf);
}

export function getCsrfCookie() {
  return getCsrfToken();
}

export function setCsrfToken(token) {
  setCookie(AUTH_COOKIE_NAMES.csrf, token);
}

export function getTenantId() {
  return sessionStorage.getItem(TENANT_ID_KEY) || '';
}

export function setTenantId(tenantId) {
  if (tenantId) sessionStorage.setItem(TENANT_ID_KEY, tenantId);
  else sessionStorage.removeItem(TENANT_ID_KEY);
}

export function getBranchId() {
  return sessionStorage.getItem(BRANCH_ID_KEY) || '';
}

export function setBranchId(branchId) {
  if (branchId) sessionStorage.setItem(BRANCH_ID_KEY, branchId);
  else sessionStorage.removeItem(BRANCH_ID_KEY);
}

export function clearAuthStorage() {
  setCookie(AUTH_COOKIE_NAMES.token, null);
  setCookie(AUTH_COOKIE_NAMES.csrf, null);
  setCookie(AUTH_COOKIE_NAMES.apiCsrf, null);
  sessionStorage.removeItem(AUTH_SESSION_KEY);
  sessionStorage.removeItem(TENANT_ID_KEY);
  sessionStorage.removeItem(BRANCH_ID_KEY);
  localStorage.clear();
}

export function getApiErrorMessage(error, fallback = 'Request failed') {
  const payload = error?.response?.data;
  if (payload?.error?.message) return payload.error.message;
  if (payload?.error?.details?.[0]?.message) return payload.error.details[0].message;
  if (payload?.message) return payload.message;
  if (!error?.response) return 'Unable to reach the API.';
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

  const requestUrl = String(config.url || '');
  if (requestUrl.includes('/tenant')) {
    const tenantId = getTenantId();
    const branchId = getBranchId();
    if (tenantId) config.headers['x-tenant-id'] = tenantId;
    if (branchId) config.headers['x-branch-id'] = branchId;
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

    const apiError = new Error(getApiErrorMessage(error));
    apiError.status = error.response?.status;
    apiError.code = error.response?.data?.error?.code;
    apiError.details = error.response?.data?.error?.details;
    return Promise.reject(apiError);
  },
);

export default api;
