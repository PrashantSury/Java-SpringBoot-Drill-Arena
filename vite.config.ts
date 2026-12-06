import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

// GitHub Pages serves the app from /<repo>/. Override with BASE_PATH=/ for Vercel/Netlify.
const base = process.env.BASE_PATH ?? '/Java-SpringBoot-Drill-Arena/';

export default defineConfig({
  base,
  plugins: [react()],
  build: {
    outDir: 'dist',
    sourcemap: false,
  },
  test: {
    include: ['scripts/**/*.test.ts', 'src/**/*.test.ts'],
    environment: 'node',
  },
});
