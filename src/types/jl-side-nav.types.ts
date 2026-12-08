/**
 * One entry of a side navigation; with `children`, it opens and closes to show them. Typed by its ids
 * (`SideNavItem<'jobs' | 'people'>`), `id` is one of them.
 */
export type SideNavItem<Id extends string = string> = {
  id: Id;
  label: string;
  /** An icon name; the collapsed rail shows only the icons. */
  icon?: string;
  /** A link to follow; without it the item is a button that fires `select`. */
  href?: string;
  /** Where the link opens: `_blank` for a new tab (the API's documentation beside the app). */
  target?: string;
  /** A count or a short word beside the label: `3`, `New`. */
  badge?: string | number;
  /**
   * A quieter second line under the label: where the item is, or its state (`Shop · Needs you`). Read with the label
   * by screen readers; the rail leaves it out.
   */
  description?: string;
  /**
   * Short letters drawn in a square of `color` in place of an icon (`SW` for a project): what tells many look-alike
   * items apart at a glance. The rail shows it too.
   */
  mark?: string;
  /** The colour of the mark, any CSS colour dark enough to carry white letters; the accent when left out. */
  color?: string;
  /** Quiet words at the row's end, such as how long ago: `2m`, `yesterday`. The rail leaves them out. */
  meta?: string;
  /** A button of the row's own at its end, shown while the row is pointed at or focused (always on a touch screen). */
  action?: SideNavAction;
  children?: SideNavItem<Id>[];
};

/**
 * What a row's own button does: follows `href`, or fires the side nav's `action` with the row's id. Its `label` names
 * it for screen readers and as its tooltip (`New session in Shop`).
 */
export type SideNavAction = {
  icon: string;
  label: string;
  href?: string;
};

/**
 * What people fold a side nav with: `none` (it folds only as the app sets `collapsed`), a quiet icon `button` at its
 * bottom, a `handle` along its edge, or a round `knob` on its edge line, under its header.
 */
export type SideNavCollapsible = 'none' | 'button' | 'handle' | 'knob';

/** A group of items under an optional heading. */
export type SideNavSection<Id extends string = string> = {
  label?: string;
  items: SideNavItem<Id>[];
};
