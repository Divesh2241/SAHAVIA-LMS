import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          'charts-vendor': ['recharts'],
          'forms-utils': ['react-hook-form', '@hookform/resolvers', 'zod', 'date-fns', 'qrcode.react'],
        },
      },
    },
  },
  server: {
    port: 5173,
    host: true,
  },
});
