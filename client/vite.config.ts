import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import path from 'path';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],

  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
      '@components': path.resolve(import.meta.dirname, './src/components'),
      '@pages': path.resolve(import.meta.dirname, './src/pages'),
      '@layouts': path.resolve(import.meta.dirname, './src/layouts'),
      '@hooks': path.resolve(import.meta.dirname, './src/hooks'),
      '@context': path.resolve(import.meta.dirname, './src/context'),
      '@services': path.resolve(import.meta.dirname, './src/services'),
      '@store': path.resolve(import.meta.dirname, './src/store'),
      '@utils': path.resolve(import.meta.dirname, './src/utils'),
      '@types': path.resolve(import.meta.dirname, './src/types'),
      '@constants': path.resolve(import.meta.dirname, './src/constants'),
      '@lib': path.resolve(import.meta.dirname, './src/lib'),
      '@assets': path.resolve(import.meta.dirname, './src/assets'),
    },
  },

  server: {
    port: 5173,
    host: true,
    allowedHosts: true,

    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
      '/socket.io': {
        target: 'http://localhost:5000',
        ws: true,
      },
    },
  },

  build: {
    outDir: 'dist',
    sourcemap: true,
  },
});