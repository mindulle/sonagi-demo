import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  publicDir: 'public',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        motion: resolve(import.meta.dirname, 'motion/index.html'),
        scroll: resolve(import.meta.dirname, 'scroll/index.html'),
        compare: resolve(import.meta.dirname, 'compare/index.html'),
        preference: resolve(import.meta.dirname, 'preference/index.html'),
      },
    },
  },
});
