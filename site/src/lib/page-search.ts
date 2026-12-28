import { foldText } from '@syware/jlib/lib/option-filter';

import type { FoundPlace, SearchEntry, SearchPlace, SearchPlaceKind } from '../types/search.types';

// Shorter, a search would find a place on nearly every page.
const MIN_QUERY = 3;
const NOT_A_WORD = /[^\p{Letter}\p{Number}]+/u;

/** What people most likely look for comes first: a name of the API, then a section, an example, a page's summary. */
const RANKS: Record<SearchPlaceKind, number> = {
  event: 1,
  example: 3,
  method: 1,
  property: 0,
  section: 2,
  slot: 1,
  summary: 4,
};

const wordsOf = (text: string): string[] =>
  foldText(text)
    .split(NOT_A_WORD)
    .filter((word) => word !== '');

/** Whether every word of the search starts a word of the text. */
const matches = (terms: readonly string[], text: string): boolean => {
  const words = wordsOf(text);
  return terms.every((term) => words.some((word) => word.startsWith(term)));
};

/** Whether a page goes by the words typed: its name, its tag, or one of the other words people know it by. */
export const goesBy = (names: readonly string[], query: string): boolean =>
  matches(wordsOf(query), names.join(' '));

function foundIn(entry: SearchEntry, place: SearchPlace, terms: readonly string[]): FoundPlace[] {
  const text = place.words.find((word) => matches(terms, word));
  return text === undefined
    ? []
    : [{ hash: place.hash, kind: place.kind, page: entry.page, path: entry.path, text }];
}

/** The places of the pages where every word of the search is written, the likeliest first. */
export function searchPages(entries: readonly SearchEntry[], query: string): FoundPlace[] {
  const terms = wordsOf(query);
  if (terms.join('').length < MIN_QUERY) {
    return [];
  }
  return entries
    .flatMap((entry) => entry.places.flatMap((place) => foundIn(entry, place, terms)))
    .sort((a, b) => RANKS[a.kind] - RANKS[b.kind]);
}
