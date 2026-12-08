/**
 * One open page in a tab strip: what people opened and may come back to (a document, a record, a conversation).
 * Typed by its ids (`TabStripItem<'a' | 'b'>`), `id` is one of them.
 */
export type TabStripItem<Id extends string = string> = {
  id: Id;
  label: string;
  /** An icon name before the label: its kind, or its state. */
  icon?: string;
  /** A link to follow; without it the tab is a button that fires `select`. */
  href?: string;
  /** Quieter words after the label: where it is (`Shop`). */
  description?: string;
  /** What the tab says on hover and to screen readers, in place of its label and description: its state, its keys. */
  hint?: string;
};
