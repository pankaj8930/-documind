import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // The browser only talks to Vite, which forwards /api to Express.
    // Same origin for the browser, so no CORS setup is needed in development.
    proxy: { '/api': process.env.API_URL || 'http://localhost:5000' },
  },
});
