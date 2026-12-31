import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';
import { pictureNames } from './scripts/picture-names.mjs';

const path = (name: string) => fileURLToPath(new URL(name, import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@': path('src') } },
  test: {
    env: pictureNames,
    restoreMocks: true,
    unstubGlobals: true,
    projects: [
      {
        extends: true,
        test: { name: 'rules', environment: 'node', include: ['tests/{rules,repo}/*.test.ts'] },
      },
      {
        extends: true,
        test: {
          name: 'ui',
          environment: 'jsdom',
          include: ['tests/ui/*.test.tsx'],
          setupFiles: 'tests/ui/setup.ts',
        },
      },
    ],
  },
});
