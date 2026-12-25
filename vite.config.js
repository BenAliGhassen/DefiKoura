import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/DefiKoura/', // the name of the repository: GitHub Pages serves the game there
  plugins: [react()],
  server: { port: 3000, open: true },
  build: { chunkSizeWarningLimit: 2000 }, // the questions are inside the bundle until the API is ready
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: './src/setupTests.js',
  },
});
