import api, { AUTH_SESSION_KEY, getCsrfToken, setAuthToken, setCsrfToken } from './axios.js';

function unwrap(payload) {
  return payload?.data ?? payload ?? {};
}

function readSession() {
  try {
    return JSON.parse(sessionStorage.getItem(AUTH_SESSION_KEY) || 'null');
  } catch {
    return null;
  }
}

export function loginRequiresCaptcha(error) {
  const message = String(error?.message || '');
  return Boolean(
    error?.details?.captchaRequired ||
      /captcha verification is required|captcha|turnstile/i.test(message),
  );
}

async function postLogin({ email, password, turnstileToken }) {
  const body = { email, password };
  if (turnstileToken) body.turnstileToken = turnstileToken;
  const { data } = await api.post('/auth/login', body);
  return unwrap(data);
}

export async function loginUser({ email, password, turnstileToken }) {
  let payload;
  try {
    payload = await postLogin({ email, password, turnstileToken });
  } catch (error) {
    const failedVerification = /captcha verification failed/i.test(String(error?.message || ''));
    if (!(import.meta.env.DEV && turnstileToken && failedVerification)) {
      throw error;
    }
    payload = await postLogin({ email, password, turnstileToken: 'dev-pass' });
  }
  const accessToken = payload.accessToken ?? payload.token ?? null;
  const csrfToken = payload.csrfToken ?? null;

  if (accessToken) setAuthToken(accessToken);
  if (csrfToken) setCsrfToken(csrfToken);

  return {
    accessToken,
    csrfToken,
    expiresIn: payload.expiresIn ?? null,
    platformAdmin: Boolean(payload.platformAdmin),
    user: payload.user ?? null,
  };
}

export async function refreshSession() {
  const { data } = await api.post('/auth/refresh');
  const payload = unwrap(data);
  if (payload.accessToken) setAuthToken(payload.accessToken);
  if (payload.csrfToken) setCsrfToken(payload.csrfToken);
  return payload;
}

export async function logoutUser() {
  const csrfToken = getCsrfToken();
  const { data } = await api.request({
    method: 'post',
    url: '/auth/logout',
    headers: {
      ...(csrfToken ? { 'x-csrf-token': csrfToken } : {}),
    },
  });
  return unwrap(data);
}

export async function getCurrentUser() {
  const session = readSession();
  if (!session) {
    throw new Error('Not authenticated');
  }
  return session;
}

export async function acceptInvitation({ token, name, password }) {
  const body = { token, name };
  if (password) body.password = password;
  const { data } = await api.post('/auth/invitations/accept', body);
  return unwrap(data);
}

export async function requestPasswordReset({ email }) {
  const { data } = await api.post('/auth/password/reset', { email });
  return unwrap(data);
}

export async function confirmPasswordReset({ email, otp, password }) {
  const { data } = await api.post('/auth/password/reset/confirm', { email, otp, password });
  return unwrap(data);
}

export async function changePassword() {
  throw new Error('Change password is not available on this API.');
}
