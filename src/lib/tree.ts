import type {
  TreeAction,
  TreeChoice,
  TreeItem,
  TreeSelection,
  TreeSelectionMode,
  VisibleTreeItem,
} from '../types/jl-tree.types';

/** An item with `children`, even empty, is a folder; so is a `lazy` one, whose children are not loaded yet. */
export const isFolder = (item: TreeItem): boolean => Array.isArray(item.children) || item.lazy === true;

/** The items of a level: the roots when `parent` is null, otherwise that folder's children (none when unknown). */
export function childrenOf(items: readonly TreeItem[], parent: string | null): readonly TreeItem[] {
  if (parent === null) {
    return items;
  }
  return allItems(items).find((entry) => entry.item.id === parent)?.item.children ?? [];
}

/** The tree with a page of items added at the end of a level: the roots when `parent` is null. */
export function withPage(
  items: readonly TreeItem[],
  parent: string | null,
  page: readonly TreeItem[]
): TreeItem[] {
  if (parent === null) {
    return [...items, ...page];
  }
  return items.map((item) => {
    if (item.id === parent) {
      return { ...item, children: [...(item.children ?? []), ...page] };
    }
    return item.children === undefined ? item : { ...item, children: withPage(item.children, parent, page) };
  });
}

/**
 * The tree with one more row at the end of the levels that have one (`extraRow` gives its id, or null): the row
 * that loads a level's next page, or loads it again after an error. The keyboard then reaches it as an item.
 */
export function withExtraRows(
  items: readonly TreeItem[],
  extraRow: (parent: string | null) => string | null,
  parent: string | null = null
): TreeItem[] {
  const own = items.map((item) =>
    isFolder(item) ? { ...item, children: withExtraRows(item.children ?? [], extraRow, item.id) } : item
  );
  const extra = extraRow(parent);
  return extra === null ? own : [...own, { id: extra, label: '' }];
}

/** The items a person sees, in order: the roots, and the children of every open folder, with their depth. */
export function visibleItems(
  items: readonly TreeItem[],
  expanded: ReadonlySet<string>,
  level = 1,
  parent: string | null = null
): VisibleTreeItem[] {
  return items.flatMap((item) => {
    const own: VisibleTreeItem = { item, level, parent };
    if (!(isFolder(item) && expanded.has(item.id))) {
      return [own];
    }
    return [own, ...visibleItems(item.children ?? [], expanded, level + 1, item.id)];
  });
}

/** Every item of the tree with its parent, open or not. */
export function allItems(items: readonly TreeItem[], level = 1, parent: string | null = null): VisibleTreeItem[] {
  return items.flatMap((item) => [{ item, level, parent }, ...allItems(item.children ?? [], level + 1, item.id)]);
}

/** The ids a selection holds, in tree order: the order `items` gives them, whatever order they were chosen in. */
export function selectionInTreeOrder(items: readonly TreeItem[], selected: ReadonlySet<string>): string[] {
  return allItems(items)
    .map((entry) => entry.item.id)
    .filter((id) => selected.has(id));
}

/**
 * The ids of the items that show from the anchor to an item, both included, in the order they show. An anchor
 * hidden in a closed folder counts from that folder; one the tree no longer holds gives the item alone.
 */
export function visibleRange(
  items: readonly TreeItem[],
  expanded: ReadonlySet<string>,
  anchor: string,
  to: string
): string[] {
  const visible = visibleItems(items, expanded).map((entry) => entry.item.id);
  const end = visible.indexOf(to);
  if (end === -1) {
    return [];
  }
  const shownAnchor = [anchor, ...ancestorsOf(items, anchor).reverse()].find((id) => visible.includes(id));
  const start = shownAnchor === undefined ? end : visible.indexOf(shownAnchor);
  return visible.slice(Math.min(start, end), Math.max(start, end) + 1);
}

/** How a press changes the selection: Shift takes a range from the anchor, Ctrl (Cmd) adds or removes the item. */
export function selectionModeOf(event: Pick<MouseEvent, 'ctrlKey' | 'metaKey' | 'shiftKey'>): TreeSelectionMode {
  if (event.shiftKey) {
    return 'range';
  }
  return event.ctrlKey || event.metaKey ? 'toggle' : 'single';
}

/** Ctrl+A (Cmd+A): every item that shows. */
export const isSelectAll = (event: Pick<KeyboardEvent, 'ctrlKey' | 'metaKey' | 'key'>): boolean =>
  (event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'a';

const SELECTING_KEYS: ReadonlySet<string> = new Set([' ', 'Enter']);

/**
 * Whether a key is the tree's to read: the tree pattern's keys are the plain ones, or held with Shift. One held with
 * Alt, Ctrl or Cmd is the page's, but for Ctrl (Cmd) with Space or Enter in a tree of several items, which adds or
 * removes the focused one.
 */
export function isTreeKey(
  event: Pick<KeyboardEvent, 'altKey' | 'ctrlKey' | 'key' | 'metaKey'>,
  multiple: boolean
): boolean {
  if (event.altKey) {
    return false;
  }
  return !(event.ctrlKey || event.metaKey) || (multiple && SELECTING_KEYS.has(event.key));
}

const withToggled = (ids: readonly string[], id: string): Set<string> =>
  new Set(ids.includes(id) ? ids.filter((held) => held !== id) : [...ids, id]);

const NEXT_SELECTION: Record<
  TreeSelectionMode,
  (items: readonly TreeItem[], expanded: ReadonlySet<string>, current: TreeSelection, id: string) => string[]
> = {
  // The range replaces what the selection held: a second Shift press from the same anchor makes it shorter too.
  range: (items, expanded, current, id) => visibleRange(items, expanded, current.anchor, id),
  single: (_items, _expanded, _current, id) => [id],
  toggle: (items, _expanded, current, id) => selectionInTreeOrder(items, withToggled(current.ids, id)),
};

/** The ids the selection holds once an item is chosen in a mode, in tree order. */
export function nextSelection(
  items: readonly TreeItem[],
  expanded: ReadonlySet<string>,
  current: TreeSelection,
  choice: TreeChoice
): string[] {
  return NEXT_SELECTION[choice.mode](items, expanded, current, choice.id);
}

/** The ids of the folders around an item, from the root down: open them to show it. */
export function ancestorsOf(items: readonly TreeItem[], id: string): string[] {
  const byId = new Map(allItems(items).map((entry) => [entry.item.id, entry]));
  const ancestors: string[] = [];
  const cursor = { parent: byId.get(id)?.parent ?? null };
  while (cursor.parent !== null && !ancestors.includes(cursor.parent)) {
    ancestors.unshift(cursor.parent);
    cursor.parent = byId.get(cursor.parent)?.parent ?? null;
  }
  return ancestors;
}

/** The open folders after one is opened or closed. */
export function withExpanded(expanded: readonly string[], id: string, open: boolean): string[] {
  const others = expanded.filter((candidate) => candidate !== id);
  return open ? [...others, id] : others;
}

type KeyHandler = (visible: VisibleTreeItem[], index: number, expanded: ReadonlySet<string>) => TreeAction | null;

const focusAt = (visible: VisibleTreeItem[], index: number): TreeAction | null => {
  const target = visible[index];
  return target === undefined ? null : { id: target.item.id, kind: 'focus' };
};

/** Right: opens a closed folder, enters an open one; nothing on a file. */
function moveRight(visible: VisibleTreeItem[], index: number, expanded: ReadonlySet<string>): TreeAction | null {
  const current = visible[index];
  if (current === undefined || !isFolder(current.item)) {
    return null;
  }
  if (!expanded.has(current.item.id)) {
    return { id: current.item.id, kind: 'toggle', open: true };
  }
  const child = visible[index + 1];
  return child?.parent === current.item.id ? focusAt(visible, index + 1) : null;
}

/** Left: closes an open folder, otherwise goes to the parent. */
function moveLeft(visible: VisibleTreeItem[], index: number, expanded: ReadonlySet<string>): TreeAction | null {
  const current = visible[index];
  if (current === undefined) {
    return null;
  }
  if (isFolder(current.item) && expanded.has(current.item.id)) {
    return { id: current.item.id, kind: 'toggle', open: false };
  }
  return current.parent === null ? null : { id: current.parent, kind: 'focus' };
}

const selectAt: KeyHandler = (visible, index) => {
  const current = visible[index];
  return current === undefined ? null : { id: current.item.id, kind: 'select' };
};

const KEY_HANDLERS: ReadonlyMap<string, KeyHandler> = new Map<string, KeyHandler>([
  [' ', selectAt],
  ['ArrowDown', (visible, index) => focusAt(visible, index + 1)],
  ['ArrowLeft', moveLeft],
  ['ArrowRight', moveRight],
  ['ArrowUp', (visible, index) => focusAt(visible, index - 1)],
  ['End', (visible) => focusAt(visible, visible.length - 1)],
  ['Enter', selectAt],
  ['Home', (visible) => focusAt(visible, 0)],
]);

/**
 * What a key does on the focused item, by the tree pattern: Up and Down move, Right opens or enters, Left closes
 * or goes to the parent, Home and End jump, Enter and Space select. `null` for a key the tree leaves alone.
 */
export function treeKeyAction(
  items: readonly TreeItem[],
  expanded: ReadonlySet<string>,
  focused: string,
  key: string
): TreeAction | null {
  const handler = KEY_HANDLERS.get(key);
  if (handler === undefined) {
    return null;
  }
  const visible = visibleItems(items, expanded);
  const index = visible.findIndex((entry) => entry.item.id === focused);
  return handler(visible, Math.max(0, index), expanded);
}
