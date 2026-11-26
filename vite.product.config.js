import { defineConfig } from 'vite';
import { resolve } from 'node:path';
const id = process.env.PRODUCT || 'pickup';
const dir = resolve(import.meta.dirname, 'products', id);
export default defineConfig({
  root: dir,
  publicDir: resolve(dir, 'public'),
  resolve: { alias: [{ find: /^\/src\//, replacement: resolve(import.meta.dirname, 'src') + '/' }] },
  build: {
    outDir: resolve(import.meta.dirname, 'dist-products', id), emptyOutDir: true,
    target: 'es2020', assetsInlineLimit: 0,
    rollupOptions: { input: { zh: resolve(dir, 'index.html'), en: resolve(dir, 'en/index.html') } },
  },
  server: { host: '127.0.0.1', fs: { allow: [import.meta.dirname] } },
});
