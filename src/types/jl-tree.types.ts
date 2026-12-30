import type { Tone } from './options.types';
import type { PressButton } from './press.types';

export type TreeItem = {
  id: string;
  label: string;
  /** An icon name; folders get a folder and the rest a file when absent. */
  icon?: string;
  /** The icon's colour; the muted default when absent. */
  iconTone?: Tone;
  /** A short code before the label, in monospace: a reference, a status. */
  code?: string;
  /** Present, even empty, the item is a folder that opens. */
  children?: TreeItem[];
  /** A folder whose children the tree's `loader` brings, the first time it opens. */
  lazy?: boolean;
  /** An address: the row is a link, which a middle click opens in a new tab, and it fires no `select`. */
  href?: string;
  /** The row's tooltip, such as the whole name of an item whose label is short. */
  hint?: string;
  /** A secondary text after the label, in muted type: a date, a path. */
  secondary?: string;
  /** A count or a short word after the label: how many items a folder holds. */
  badge?: string | number;
};

/** What the page draws in an item's row, after its chevron; null for the item's own parts. */
export type TreeItemContent = (item: TreeItem) => Node | null;

/**
 * A press on an item: which one, with which button, and the browser's event. The main button is a pointer's or the
 * keyboard's (Enter, Space); the others are always a pointer's event, which says where it is (`clientX`,
 * `clientY`). Cancelling the event (`event.preventDefault()`) refuses the press: the item is not selected, its
 * folder stays as it is, a link is not followed, and the browser's menu does not show.
 */
export type TreePress = { id: string; item: TreeItem } & (
  | { button: Extract<PressButton, 'main'>; event: MouseEvent | KeyboardEvent }
  | { button: Exclude<PressButton, 'main'>; event: MouseEvent }
);

/** One page of a level, as a loader answers it: some of its items, and how many the level has in all. */
export type TreePage = {
  items: TreeItem[];
  total: number;
};

/** Loads a page of a level, from `offset` on: the roots when `parent` is null. */
export type TreeLoader = (parent: string | null, offset: number) => Promise<TreePage>;

/** A level the tree loads: how many items it has in all, the page on its way, and the last load's error. */
export type TreeLevel = {
  total: number;
  pending: Promise<void> | null;
  error: string;
};

/**
 * The row that ends a level of the tree: its page on the way, the error of its last load, the button for its next
 * page, the text of an empty tree, or none.
 */
export type TreeLevelEnd = 'loading' | 'error' | 'more' | 'empty' | 'none';

/** An item as listed: its depth from 1 at the roots, and its parent's id. */
export type VisibleTreeItem = {
  item: TreeItem;
  level: number;
  parent: string | null;
};

/** How a press changes the selection: the item alone, the item added or taken away, the range from the anchor. */
export type TreeSelectionMode = 'single' | 'toggle' | 'range';

/** What the selection holds, and the item a Shift press counts from. */
export type TreeSelection = { ids: readonly string[]; anchor: string };

/** An item chosen, and how. */
export type TreeChoice = { id: string; mode: TreeSelectionMode };

/** What a key does in the tree: move the focus, open or close a folder, or select an item. */
export type TreeAction =
  | { kind: 'focus'; id: string }
  | { kind: 'toggle'; id: string; open: boolean }
  | { kind: 'select'; id: string };
