import { DESIGN_PAGES } from '../docs/design-pages';
import { FORM_PAGES, FORMS_SECTION } from '../docs/form-pages';
import { PATTERN_PAGES, PATTERNS_SECTION } from '../docs/patterns';
import { COMPONENTS, docRoute, GUIDES, JOB_LABELS } from '../docs/registry';
import { REPOSITORY_URL } from './project';

import type { PaletteCommand } from '@syware/jlib';
import type { FoundPlace, PageNames, SearchAction, SearchPlaceKind } from '../types/search.types';
import type { ThemeMode } from '../types/site.types';

const GO_PREFIX = 'go:';
const OPEN_ID = 'open:repository';
const THEME_PREFIX = 'theme:';
const FOUND_GROUP = 'In the pages';
const KEYWORDS_SEPARATOR = ', ';

const PLACE_LABELS: Record<SearchPlaceKind, string> = {
  event: 'event',
  example: 'example',
  method: 'method',
  property: 'property',
  section: 'section',
  slot: 'slot',
  summary: 'page',
};

/** The command that opens a page: its id says where it goes. */
export const commandIdOf = (path: string): string => `${GO_PREFIX}${path}`;

const THEMES: readonly { mode: ThemeMode; label: string; icon: string }[] = [
  { icon: 'sun', label: 'Light theme', mode: 'light' },
  { icon: 'moon', label: 'Dark theme', mode: 'dark' },
  { icon: 'monitor', label: 'System theme', mode: 'system' },
];

/** What the site's command palette lists: the guide, the forms, the design system, the UX patterns, every component, and the themes. */
export function searchCommands(): PaletteCommand[] {
  const guides = GUIDES.map((guide) => ({
    group: 'Guide',
    icon: guide.icon,
    id: commandIdOf(guide.path),
    keywords: guide.keywords,
    label: guide.label,
  }));
  const forms = FORM_PAGES.map((page) => ({
    group: FORMS_SECTION,
    icon: page.icon,
    id: commandIdOf(page.path),
    keywords: page.keywords,
    label: page.label,
  }));
  const design = DESIGN_PAGES.map((page) => ({
    group: 'Design system',
    icon: page.icon,
    id: commandIdOf(page.path),
    keywords: page.keywords,
    label: page.label,
  }));
  const patterns = PATTERN_PAGES.map((page) => ({
    group: PATTERNS_SECTION,
    icon: page.icon,
    id: commandIdOf(page.path),
    keywords: ['ux', 'pattern'],
    label: page.label,
  }));
  const components = COMPONENTS.map((doc) => ({
    group: JOB_LABELS[doc.job],
    id: commandIdOf(docRoute(doc)),
    keywords: [doc.tag, doc.className, ...doc.keywords.split(KEYWORDS_SEPARATOR)],
    label: doc.name,
  }));
  const themes = THEMES.map((theme) => ({
    group: 'Theme',
    icon: theme.icon,
    id: `${THEME_PREFIX}${theme.mode}`,
    keywords: [`${theme.mode} mode`, 'appearance'],
    label: theme.label,
  }));
  const links = [
    {
      group: 'Links',
      icon: 'external-link',
      id: OPEN_ID,
      keywords: ['github', 'source', 'code'],
      label: 'GitHub repository',
    },
  ];
  return [...guides, ...forms, ...design, ...patterns, ...components, ...themes, ...links];
}

const COMMANDS_BY_ID = new Map(searchCommands().map((command) => [command.id, command]));

/** The names a page goes by in the search: its label and its other words. */
export function namesOfPage(path: string): string[] {
  const command = COMMANDS_BY_ID.get(commandIdOf(path));
  return command === undefined ? [] : [command.label, ...(command.keywords ?? [])];
}

/** Every page with the names it goes by, its address's last word included, for an address that is near one of them. */
export const pageNames = (): PageNames[] =>
  searchCommands().flatMap((command) => {
    const action = actionOf(command.id);
    return action.kind === 'go'
      ? [
          {
            label: command.label,
            names: [action.path.split('/').at(-1) ?? '', ...namesOfPage(action.path)].filter(
              (name) => name !== ''
            ),
            path: action.path,
          },
        ]
      : [];
  });

/** A place found inside a page, as a result of the palette: chosen, it opens the page there. */
export const foundCommand = (found: FoundPlace): PaletteCommand => ({
  description: found.kind === 'summary' ? '' : `${found.page} · ${PLACE_LABELS[found.kind]}`,
  group: FOUND_GROUP,
  id: commandIdOf(found.hash === '' ? found.path : `${found.path}#${found.hash}`),
  label: found.kind === 'summary' ? `${found.page}: ${found.text}` : found.text,
  result: true,
});

/** What choosing a command does, from its id. */
export function actionOf(id: string): SearchAction {
  if (id.startsWith(GO_PREFIX)) {
    return { kind: 'go', path: id.slice(GO_PREFIX.length) };
  }
  if (id === OPEN_ID) {
    return { kind: 'open', url: REPOSITORY_URL };
  }
  const mode = THEMES.find((theme) => `${THEME_PREFIX}${theme.mode}` === id)?.mode;
  return mode === undefined ? { kind: 'none' } : { kind: 'theme', mode };
}
