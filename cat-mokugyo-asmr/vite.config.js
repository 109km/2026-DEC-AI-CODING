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
    chunkSizeWarningLimit: 650,
    rolldownOptions: {
      output: {
        // Isolate Three.js into a long-term cached vendor chunk while each travel world splits automatically via dynamic import()
        codeSplitting: {
          groups: [
            {
              name: 'three-vendor',
              test: /node_modules[\\/]three[\\/]/,
            },
          ],
        },
      },
    },
  },
});
