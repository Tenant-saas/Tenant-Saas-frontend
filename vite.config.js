import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  envPrefix: ['VITE_', 'API_'],
  server: {
    port: 5000,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'https://tenantsaasapi.vercel.app',
        changeOrigin: true,
      },
    },
  },
});
