import { Bus } from '@jadis/core';

import { DESIGN_PAGES } from '../docs/design-pages';
import { GUIDES } from '../docs/registry';
import { goesBy, searchPages } from '../lib/page-search';
import { foundCommand, namesOfPage } from '../lib/search-commands';

import type { PaletteCommand } from '@syware/jlib';
import type { FoundPlace, SearchEntry } from '../types/search.types';

const MAX_FOUND = 8;

/** Asks the shell to open the search, from a page: one that found nothing at its address. */
export const searchBus = new Bus<{ open: undefined }>();

/** The guide's and the design system's pages by their summaries: what they say is in their code, not in a doc. */
const GUIDE_ENTRIES: readonly SearchEntry[] = [...GUIDES, ...DESIGN_PAGES].map((page) => ({
  page: page.label,
  path: page.path,
  places: [{ hash: '', kind: 'summary', words: [page.summary] }],
}));

// Loaded the first time something is searched for: a visitor who never searches does not download it. The JSON's kinds
// are the generator's (scripts/search-index.mjs).
const loadEntries = async (): Promise<readonly SearchEntry[]> => [
  ...((await import('../generated/search.json')).default as readonly SearchEntry[]),
  ...GUIDE_ENTRIES,
];

/** The places inside the pages where the words searched for are written, as results of the palette. */
export async function commandsFound(query: string): Promise<PaletteCommand[]> {
  if (query.trim() === '') {
    return [];
  }
  // A page that goes by the words is listed by its name already: its summary would say it twice.
  const isListed = (found: FoundPlace): boolean =>
    found.kind === 'summary' && goesBy(namesOfPage(found.path), query);
  return searchPages(await loadEntries(), query)
    .filter((found) => !isListed(found))
    .slice(0, MAX_FOUND)
    .map(foundCommand);
}
