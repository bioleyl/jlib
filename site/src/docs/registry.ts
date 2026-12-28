import { registerIcons } from '@syware/jlib';
import { ScrollText } from 'lucide';

import componentIndex from '../generated/components.json';

import type { ComponentDoc, ComponentEntry, Job, Level } from '../types/docs.types';
import type { GuideLink } from '../types/site.types';

// The icon of the guide's pages that the common set lacks.
registerIcons({ 'scroll-text': ScrollText });

// Every file in ./components that exports `doc` becomes a page (`npm run generate` adds it to the index). A page's doc
// loads when the page opens: the lists, the search and the pager need only what the generated index holds.
const loaders = import.meta.glob<ComponentDoc>('./components/*.doc.ts', { import: 'doc' });

export const LEVEL_SINGULAR: Record<Level, string> = {
  atom: 'Atom',
  molecule: 'Molecule',
  organism: 'Organism',
  template: 'Template',
};

/** What components are for, in the order an interface is made: the groups of the navigation and of the list. */
export const JOBS: readonly Job[] = ['actions', 'forms', 'data', 'navigation', 'overlays', 'feedback', 'layout'];

export const JOB_LABELS: Record<Job, string> = {
  actions: 'Actions',
  data: 'Showing data',
  feedback: 'States and feedback',
  forms: 'Fields and choices',
  layout: 'Layout',
  navigation: 'Navigation',
  overlays: 'Over the page',
};

const ENTRIES = componentIndex as readonly ComponentEntry[];

export const docsOfJob = (job: Job): ComponentEntry[] => ENTRIES.filter((component) => component.job === job);

/** Every documented component, by job then by level and name, as the navigation and the pager go through them. */
export const COMPONENTS: readonly ComponentEntry[] = JOBS.flatMap(docsOfJob);

export const slugOf = (component: ComponentEntry): string => component.tag.replace(/^jl-/, '');

/** The route of a component's page: `/components/button`. */
export const docRoute = (component: ComponentEntry): string => `/components/${slugOf(component)}`;

export const componentBySlug = (slug: string): ComponentEntry | undefined =>
  COMPONENTS.find((component) => slugOf(component) === slug);

/** A component's whole doc, loaded on demand; none for a slug that is no component's. */
export const loadDoc = (slug: string): Promise<ComponentDoc | undefined> =>
  loaders[`./components/jl-${slug}.doc.ts`]?.() ?? Promise.resolve(undefined);

export const GUIDES: readonly GuideLink[] = [
  {
    icon: 'house',
    keywords: ['home', 'about'],
    label: 'Introduction',
    path: '/',
    summary: 'What jlib is and the ideas behind it.',
  },
  {
    icon: 'rocket',
    keywords: ['install', 'setup', 'npm', 'import', 'define', 'typescript', 'jsx', 'cdn'],
    label: 'Getting started',
    path: '/getting-started',
    summary: 'Install jlib and use it from HTML, JSX or TypeScript.',
  },
  {
    icon: 'package',
    keywords: ['bundle', 'size', 'unused', 'sideEffects'],
    label: 'Tree-shaking',
    path: '/tree-shaking',
    summary: 'Ship only the components a page uses.',
  },
  {
    icon: 'palette',
    keywords: [
      'dark mode',
      'dark theme',
      'light mode',
      'colours',
      'colors',
      'tokens',
      'css variables',
      'custom properties',
    ],
    label: 'Theming',
    path: '/theming',
    summary: 'Design tokens, dark mode and your own colours.',
  },
  {
    icon: 'list',
    keywords: ['form', 'FormData', 'validation', 'reset', 'leave', 'unsaved', 'canLeave', 'guardLeave'],
    label: 'Submitting forms',
    path: '/forms',
    summary: 'Fields that submit with a form like native ones.',
  },
  {
    icon: 'sparkles',
    keywords: ['ai', 'agent', 'claude', 'codex', 'cursor', 'skill', 'plugin'],
    label: 'Vibe coding',
    path: '/vibe-coding',
    summary: "Build apps on jlib with a coding agent and jlib's skills.",
  },
  {
    icon: 'layout-grid',
    keywords: ['list', 'index', 'atoms', 'molecules', 'organisms', 'templates'],
    label: 'All components',
    path: '/components',
    summary: 'Every component, by what it is for.',
  },
  {
    icon: 'scroll-text',
    keywords: ['versions', 'releases', 'upgrade', 'update', 'breaking changes'],
    label: 'Changelog',
    path: '/changelog',
    summary: 'What changed in each version, and what to look at when you update.',
  },
];
