import { defineConfig } from 'vitest/config';
import { defineVitestProject } from '@nuxt/test-utils/config';

export default defineConfig({
  test: {
    outputFile: 'gitlab-vitest-report.xml',
    reporters: ['junit'],
    projects: [
      await defineVitestProject({
        test: {
          name: 'nuxt',
          include: ['test/nuxt/**/*.{test,spec}.ts'],
          environment: 'nuxt',
          setupFiles: ['./test/nuxt/env.setup.ts', './test/nuxt/auth.setup.ts'],
        },
      }),
    ],
  },
});
