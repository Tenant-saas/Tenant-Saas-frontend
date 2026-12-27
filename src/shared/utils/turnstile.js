const SCRIPT_ID = 'cloudflare-turnstile';
const DEV_TEST_SITE_KEY = '1x00000000000000000000AA';

export const TURNSTILE_SITE_KEY =
  import.meta.env.VITE_TURNSTILE_SITE_KEY || (import.meta.env.DEV ? DEV_TEST_SITE_KEY : '');

function waitForTurnstile() {
  return new Promise((resolve, reject) => {
    const started = Date.now();
    const tick = () => {
      if (window.turnstile?.render) {
        resolve();
        return;
      }
      if (Date.now() - started > 10000) {
        reject(new Error('CAPTCHA failed to load.'));
        return;
      }
      window.setTimeout(tick, 50);
    };
    tick();
  });
}

export function loadTurnstile() {
  if (!TURNSTILE_SITE_KEY) {
    return Promise.reject(new Error('CAPTCHA site key is missing.'));
  }

  if (window.turnstile?.render) return Promise.resolve();

  const existing = document.getElementById(SCRIPT_ID);
  if (existing) return waitForTurnstile();

  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.id = SCRIPT_ID;
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    script.async = true;
    script.defer = true;
    script.onload = () => waitForTurnstile().then(resolve).catch(reject);
    script.onerror = () => reject(new Error('CAPTCHA failed to load.'));
    document.head.appendChild(script);
  });
}

export async function renderTurnstile(container, callbacks = {}) {
  await loadTurnstile();
  return window.turnstile.render(container, {
    sitekey: TURNSTILE_SITE_KEY,
    theme: 'light',
    callback: callbacks.onChange,
    'expired-callback': () => callbacks.onChange?.(''),
    'error-callback': () => callbacks.onError?.(new Error('CAPTCHA could not be verified.')),
  });
}

export function resetTurnstile(widgetId) {
  if (widgetId == null || !window.turnstile?.reset) return;
  try {
    window.turnstile.reset(widgetId);
  } catch {
    // Widget may already be gone after a remount.
  }
}

export function removeTurnstile(widgetId) {
  if (widgetId == null || !window.turnstile?.remove) return;
  try {
    window.turnstile.remove(widgetId);
  } catch {
    // Widget may already be gone after a remount.
  }
}
