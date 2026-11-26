import { defineConfig } from 'vite';
import { resolve } from 'node:path';
export default defineConfig({
  build: {
    target: 'es2020', assetsInlineLimit: 0, cssMinify: true,
    rollupOptions: { input: { zh: resolve(import.meta.dirname, 'index.html'), en: resolve(import.meta.dirname, 'en/index.html') } },
  },
  server: { host: '127.0.0.1' },
});
