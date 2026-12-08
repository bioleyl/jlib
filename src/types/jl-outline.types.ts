/**
 * One section of a long page, in its outline: its id (what `value` and `select` name) and its heading. Typed by its
 * ids (`OutlineItem<'general' | 'access'>`), `id` is one of them.
 */
export type OutlineItem<Id extends string = string> = {
  id: Id;
  label: string;
  /** A link to follow; without it the entry is a button that fires `select`, and the app scrolls. */
  href?: string;
};
