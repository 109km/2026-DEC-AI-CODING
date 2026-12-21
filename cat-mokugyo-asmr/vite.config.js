import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  define: {
    __XHS_MINITOOL__: 'false',
  },
  server: {
    host: true,
    port: 5174,
  },
  build: {
    target: 'es2020',
  },
});
