import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ command, mode }) => {
  const backend = loadEnv(mode, process.cwd(), '').VITE_API_BASE_URL || '';
  const isLink = /^https?:\/\//.test(backend);
  const dev = command === 'serve';

  if (dev && isLink) process.env.VITE_API_BASE_URL = '/api/v1';

  return {
    plugins: [react(), tailwindcss()],
    server: {
      proxy: {
        '/api': {
          target: isLink ? new URL(backend).origin : 'http://localhost:5000',
          changeOrigin: true,
        },
      },
    },
  };
});