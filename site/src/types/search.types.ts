import type { ThemeMode } from './site.types';

/** Where a word of the search was found in a page. */
export type SearchPlaceKind = 'property' | 'event' | 'method' | 'slot' | 'example' | 'section' | 'summary';

/** A place of a page (`''` for its top) and what is written there: names of the API, a title, a summary. */
export type SearchPlace = { kind: SearchPlaceKind; hash: string; words: readonly string[] };

/** A page as the search reads it, from the generated index (`generated/search.json`). */
export type SearchEntry = { path: string; page: string; places: readonly SearchPlace[] };

/** A place the search found, with the words that matched. */
export type FoundPlace = { kind: SearchPlaceKind; path: string; hash: string; page: string; text: string };

/** What a search result does when chosen. */
export type SearchAction =
  | { kind: 'go'; path: string }
  | { kind: 'open'; url: string }
  | { kind: 'theme'; mode: ThemeMode }
  | { kind: 'none' };

/** A page an unknown address may have meant, by the names it goes by. */
export type ClosestCandidate = { names: readonly string[] };

/** A page of the site with the names it goes by. */
export type PageNames = ClosestCandidate & { path: string; label: string };
