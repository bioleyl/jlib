import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

import { defineConfig } from 'vite';

import { defineWrittenTags } from '../scripts/define-written-tags.ts';

import type { Plugin } from 'vite';

const SITE = import.meta.dirname;
const SRC = resolve(SITE, '..', 'src');
const OUT = resolve(SITE, 'dist');
// Where GitHub Pages serves the site; SITE_BASE overrides it for another host. Development serves from the root.
const PAGES_BASE = process.env.SITE_BASE ?? '/jlib/';
const DEV_BASE = '/';
const ROUTE_PATH = /path: '(\/[^']*)'/g;
const DOC_FILE = /^jl-(.+)\.doc\.ts$/;

/** The routes a file of the site's sources writes as `path: '/…'`. */
const routesIn = (file: string): string[] =>
  [...readFileSync(join(SITE, 'src', file), 'utf8').matchAll(ROUTE_PATH)].map((match) => match[1] ?? '/');

/** Every route of the site: the guide, form, design and pattern pages, and a page per documented component. */
function routes(): string[] {
  const patterns = readdirSync(join(SITE, 'src', 'docs', 'patterns')).map((file) => `docs/patterns/${file}`);
  const listed = [
    'docs/registry.ts',
    'docs/form-pages.ts',
    'docs/design-pages.ts',
    'docs/patterns.ts',
    ...patterns,
  ].flatMap(routesIn);
  const components = readdirSync(join(SITE, 'src', 'docs', 'components'))
    .map((file) => DOC_FILE.exec(file)?.[1])
    .filter((slug): slug is string => slug !== undefined)
    .map((slug) => `/components/${slug}`);
  return [...new Set([...listed, ...components])].filter((route) => route !== '/');
}

/**
 * History routes on a static host: a copy of index.html for every route (`components/button.html`, which GitHub
 * Pages serves for `/components/button`), and 404.html for any other address, so the app opens wherever it starts.
 */
function staticRoutes(): Plugin {
  return {
    apply: 'build',
    closeBundle() {
      const index = readFileSync(join(OUT, 'index.html'), 'utf8');
      writeFileSync(join(OUT, '404.html'), index);
      for (const route of routes()) {
        const file = join(OUT, `${route.slice(1)}.html`);
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(file, index);
      }
    },
    name: 'jlib-static-routes',
  };
}

// The documentation site: a static build with history routes under the base it is served from.
export default defineConfig(({ command, isPreview }) => ({
  // The build, and its preview, under the Pages base; the development server at the root.
  base: command === 'build' || isPreview === true ? PAGES_BASE : DEV_BASE,
  // Each component's doc, each pattern page and each design page in a chunk of its own, loaded when it opens, with
  // the components it shows (defineWrittenTags); the main bundle holds the shell and the pages that load at once. The
  // limit warns when the main bundle grows past it.
  build: { chunkSizeWarningLimit: 600, emptyOutDir: true, outDir: OUT, target: 'es2024' },
  oxc: { jsx: { importSource: '@jadis/core', runtime: 'automatic' } },
  plugins: [defineWrittenTags(join(SITE, 'src', 'generated', 'components.json')), staticRoutes()],
  resolve: {
    alias: [
      { find: /^@syware\/jlib$/, replacement: resolve(SRC, 'index.ts') },
      { find: /^@syware\/jlib\/(.*)$/, replacement: `${SRC}/$1` },
    ],
  },
  root: SITE,
  // The library's sources and the fonts live above the site's root.
  server: { fs: { allow: [resolve(SITE, '..')] }, port: 5190 },
}));
