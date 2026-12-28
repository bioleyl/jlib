import { resolve } from 'node:path';

import { defineConfig } from 'vitest/config';

const SRC = resolve(import.meta.dirname, 'src');

// Unit tests for the pure helpers in src/lib and site/src/lib, and a few components in a DOM of a file's own
// (`@vitest-environment`): the render budget in happy-dom, jl-table in jsdom as apps' tests meet it. What the
// components do in a real browser is checked by the e2e suite.
export default defineConfig({
  oxc: { jsx: { importSource: '@jadis/core', runtime: 'automatic' } },
  // The site's helpers import the library by its name, as in development (site/vite.config.ts, tsconfig.json).
  resolve: { alias: [{ find: /^@syware\/jlib\/(.*)$/, replacement: `${SRC}/$1` }] },
  test: {
    css: true,
    include: ['tests/**/*.test.ts'],
  },
});
