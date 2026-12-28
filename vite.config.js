import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function apiOriginFromEnv(apiBaseUrl) {
  try {
    return new URL(apiBaseUrl || 'https://tenantsaasapi.vercel.app/api/v1').origin;
  } catch {
    return 'https://tenantsaasapi.vercel.app';
  }
}

function rewriteAuthCookies(proxyRes) {
  const setCookie = proxyRes.headers['set-cookie'];
  if (!setCookie) return;

  const cookies = Array.isArray(setCookie) ? setCookie : [setCookie];
  proxyRes.headers['set-cookie'] = cookies.map((cookie) =>
    cookie
      .replace(/;\s*Domain=[^;]*/gi, '')
      .replace(/;\s*Secure/gi, '')
      .replace(/;\s*SameSite=None/gi, '; SameSite=Lax')
      .replace(/;\s*Partitioned/gi, ''),
  );
}

function createApiProxy(apiOrigin) {
  return {
    '/api': {
      target: apiOrigin,
      changeOrigin: true,
      secure: true,
      configure(proxy) {
        proxy.on('proxyRes', rewriteAuthCookies);
      },
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), ['VITE_', 'API_']);
  const apiProxy = createApiProxy(apiOriginFromEnv(env.API_BASE_URL));

  return {
    plugins: [react(), tailwindcss()],
    envPrefix: ['VITE_', 'API_'],
    server: {
      port: 8080,
      strictPort: true,
      proxy: apiProxy,
    },
    preview: {
      port: 8080,
      strictPort: true,
      proxy: apiProxy,
    },
  };
});
