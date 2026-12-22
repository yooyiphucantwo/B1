import { defineConfig } from 'vite';

export default defineConfig({
  // Relative paths allow the same build to work at a GitHub Pages project URL.
  base: './',
  build: {
    outDir: 'docs',
    assetsDir: 'assets',
    emptyOutDir: true,
    sourcemap: true,
  },
});
