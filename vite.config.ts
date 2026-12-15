import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // This install is missing its ESM entry; point Vite at the package's intact CJS build.
      'framer-motion': fileURLToPath(new URL('./node_modules/framer-motion/dist/cjs/index.js', import.meta.url)),
    },
  },
  optimizeDeps: { include: ['framer-motion'] },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/three/')) return 'three';
          if (id.includes('/node_modules/@react-three/')) return 'react-three';
          if (id.includes('/node_modules/react-dom/') || id.includes('/node_modules/react/')) return 'react-vendor';
          if (id.includes('/node_modules/framer-motion/')) return 'motion';
        },
      },
    },
  },
});
