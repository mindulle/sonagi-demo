import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        motion: resolve(import.meta.dirname, 'motion/index.html'),
        scroll: resolve(import.meta.dirname, 'scroll/index.html'),
      },
    },
  },
});
