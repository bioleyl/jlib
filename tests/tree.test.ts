import { describe, expect, it } from 'vitest';

import {
  ancestorsOf,
  childrenOf,
  isFolder,
  isSelectAll,
  nextSelection,
  selectionInTreeOrder,
  selectionModeOf,
  treeKeyAction,
  visibleItems,
  visibleRange,
  withExpanded,
  withExtraRows,
  withPage,
} from '../src/lib/tree';

import type { TreeItem } from '../src/types/jl-tree.types';

const TREE: TreeItem[] = [
  {
    children: [
      { children: [{ id: 'button', label: 'jl-button.tsx' }], id: 'atoms', label: 'atoms' },
      { id: 'index', label: 'index.ts' },
    ],
    id: 'src',
    label: 'src',
  },
  { children: [], id: 'empty', label: 'empty' },
  { id: 'readme', label: 'README.md' },
];

const visibleIds = (expanded: string[]): string[] =>
  visibleItems(TREE, new Set(expanded)).map((entry) => entry.item.id);

describe('visibleItems', () => {
  it('lists the roots and the children of open folders, with their depth and parent', () => {
    expect(visibleIds([])).toEqual(['src', 'empty', 'readme']);
    expect(visibleIds(['src'])).toEqual(['src', 'atoms', 'index', 'empty', 'readme']);
    // A child folder open inside a closed one stays hidden.
    expect(visibleIds(['atoms'])).toEqual(['src', 'empty', 'readme']);
    const nested = visibleItems(TREE, new Set(['src', 'atoms']));
    expect(nested.find((entry) => entry.item.id === 'button')).toMatchObject({ level: 3, parent: 'atoms' });
  });
});

describe('ancestorsOf', () => {
  it('gives the folders around an item, from the root', () => {
    expect(ancestorsOf(TREE, 'button')).toEqual(['src', 'atoms']);
    expect(ancestorsOf(TREE, 'readme')).toEqual([]);
    expect(ancestorsOf(TREE, 'missing')).toEqual([]);
  });
});

describe('withExpanded', () => {
  it('opens and closes a folder once', () => {
    expect(withExpanded(['a'], 'b', true)).toEqual(['a', 'b']);
    expect(withExpanded(['a', 'b'], 'a', false)).toEqual(['b']);
    expect(withExpanded(['a'], 'a', true)).toEqual(['a']);
  });
});

describe('treeKeyAction', () => {
  const open = new Set(['src']);

  it('moves up and down the visible items, and stops at the ends', () => {
    expect(treeKeyAction(TREE, open, 'src', 'ArrowDown')).toEqual({ id: 'atoms', kind: 'focus' });
    expect(treeKeyAction(TREE, open, 'empty', 'ArrowUp')).toEqual({ id: 'index', kind: 'focus' });
    expect(treeKeyAction(TREE, open, 'readme', 'ArrowDown')).toBeNull();
    expect(treeKeyAction(TREE, open, 'src', 'ArrowUp')).toBeNull();
  });

  it('opens a closed folder with Right, then enters it', () => {
    expect(treeKeyAction(TREE, open, 'atoms', 'ArrowRight')).toEqual({ id: 'atoms', kind: 'toggle', open: true });
    expect(treeKeyAction(TREE, open, 'src', 'ArrowRight')).toEqual({ id: 'atoms', kind: 'focus' });
    expect(treeKeyAction(TREE, new Set(['empty']), 'empty', 'ArrowRight')).toBeNull();
    expect(treeKeyAction(TREE, open, 'readme', 'ArrowRight')).toBeNull();
  });

  it('closes an open folder with Left, otherwise goes to the parent', () => {
    expect(treeKeyAction(TREE, open, 'src', 'ArrowLeft')).toEqual({ id: 'src', kind: 'toggle', open: false });
    expect(treeKeyAction(TREE, open, 'index', 'ArrowLeft')).toEqual({ id: 'src', kind: 'focus' });
    expect(treeKeyAction(TREE, open, 'readme', 'ArrowLeft')).toBeNull();
  });

  it('jumps with Home and End, selects with Enter and Space, ignores other keys', () => {
    expect(treeKeyAction(TREE, open, 'index', 'Home')).toEqual({ id: 'src', kind: 'focus' });
    expect(treeKeyAction(TREE, open, 'src', 'End')).toEqual({ id: 'readme', kind: 'focus' });
    expect(treeKeyAction(TREE, open, 'index', 'Enter')).toEqual({ id: 'index', kind: 'select' });
    expect(treeKeyAction(TREE, open, 'index', ' ')).toEqual({ id: 'index', kind: 'select' });
    expect(treeKeyAction(TREE, open, 'index', 'a')).toBeNull();
  });
});

describe('selectionInTreeOrder', () => {
  it('gives the ids held, in the order the tree gives them, whatever order they were chosen in', () => {
    expect(selectionInTreeOrder(TREE, new Set(['readme', 'button', 'src']))).toEqual(['src', 'button', 'readme']);
    expect(selectionInTreeOrder(TREE, new Set())).toEqual([]);
    expect(selectionInTreeOrder(TREE, new Set(['gone']))).toEqual([]);
  });
});

describe('visibleRange', () => {
  const opened = new Set(['src']);

  it('takes the items that show from the anchor to the item, both included, in the order they show', () => {
    expect(visibleRange(TREE, opened, 'src', 'empty')).toEqual(['src', 'atoms', 'index', 'empty']);
    expect(visibleRange(TREE, opened, 'readme', 'atoms')).toEqual(['atoms', 'index', 'empty', 'readme']);
    expect(visibleRange(TREE, opened, 'index', 'index')).toEqual(['index']);
  });

  it('ends at a folder, closed or open, without its children', () => {
    expect(visibleRange(TREE, opened, 'readme', 'empty')).toEqual(['empty', 'readme']);
    expect(visibleRange(TREE, opened, 'index', 'atoms')).toEqual(['atoms', 'index']);
    expect(visibleRange(TREE, new Set(), 'readme', 'src')).toEqual(['src', 'empty', 'readme']);
  });

  it('counts a hidden anchor from the closed folder around it, and a missing one as the item alone', () => {
    expect(visibleRange(TREE, new Set(), 'button', 'empty')).toEqual(['src', 'empty']);
    expect(visibleRange(TREE, opened, 'button', 'readme')).toEqual(['atoms', 'index', 'empty', 'readme']);
    expect(visibleRange(TREE, opened, 'missing', 'index')).toEqual(['index']);
    expect(visibleRange(TREE, opened, '', 'index')).toEqual(['index']);
  });

  it('gives nothing for an item that does not show', () => {
    expect(visibleRange(TREE, new Set(), 'src', 'index')).toEqual([]);
  });
});

describe('selectionModeOf', () => {
  const press = { ctrlKey: false, metaKey: false, shiftKey: false };

  it('takes a range with Shift, adds or removes with Ctrl or Cmd, and the item alone otherwise', () => {
    expect(selectionModeOf(press)).toBe('single');
    expect(selectionModeOf({ ...press, ctrlKey: true })).toBe('toggle');
    expect(selectionModeOf({ ...press, metaKey: true })).toBe('toggle');
    expect(selectionModeOf({ ...press, shiftKey: true })).toBe('range');
    expect(selectionModeOf({ ...press, ctrlKey: true, shiftKey: true })).toBe('range');
  });
});

describe('isSelectAll', () => {
  it('is Ctrl+A or Cmd+A, whatever the case, and no other key', () => {
    expect(isSelectAll({ ctrlKey: true, key: 'a', metaKey: false })).toBe(true);
    expect(isSelectAll({ ctrlKey: false, key: 'A', metaKey: true })).toBe(true);
    expect(isSelectAll({ ctrlKey: false, key: 'a', metaKey: false })).toBe(false);
    expect(isSelectAll({ ctrlKey: true, key: 'b', metaKey: false })).toBe(false);
  });
});

describe('nextSelection', () => {
  const opened = new Set(['src']);
  const held = { anchor: 'atoms', ids: ['readme', 'atoms'] };

  it('holds the item alone after a plain press', () => {
    expect(nextSelection(TREE, opened, held, { id: 'index', mode: 'single' })).toEqual(['index']);
  });

  it('adds an item with Ctrl, or takes it away, keeping tree order', () => {
    expect(nextSelection(TREE, opened, held, { id: 'src', mode: 'toggle' })).toEqual(['src', 'atoms', 'readme']);
    expect(nextSelection(TREE, opened, held, { id: 'readme', mode: 'toggle' })).toEqual(['atoms']);
    expect(nextSelection(TREE, opened, { anchor: '', ids: [] }, { id: 'index', mode: 'toggle' })).toEqual([
      'index',
    ]);
  });

  it('replaces the selection with the range from the anchor with Shift', () => {
    expect(nextSelection(TREE, opened, held, { id: 'empty', mode: 'range' })).toEqual(['atoms', 'index', 'empty']);
    expect(nextSelection(TREE, opened, held, { id: 'src', mode: 'range' })).toEqual(['src', 'atoms']);
  });
});

describe('isFolder', () => {
  it('takes an item with children, even none, and a lazy one whose children are not loaded', () => {
    expect(isFolder({ children: [], id: 'a', label: 'a' })).toBe(true);
    expect(isFolder({ id: 'b', label: 'b', lazy: true })).toBe(true);
    expect(isFolder({ id: 'c', label: 'c' })).toBe(false);
  });
});

describe('childrenOf', () => {
  it('gives the roots for no parent, a folder its children, and nothing for a file or an unknown id', () => {
    expect(childrenOf(TREE, null).map((item) => item.id)).toEqual(['src', 'empty', 'readme']);
    expect(childrenOf(TREE, 'atoms').map((item) => item.id)).toEqual(['button']);
    expect(childrenOf(TREE, 'readme')).toEqual([]);
    expect(childrenOf(TREE, 'missing')).toEqual([]);
  });
});

describe('withPage', () => {
  it('adds a page at the end of the roots, or of a folder at any depth', () => {
    const page = [{ id: 'more', label: 'more.ts' }];
    expect(withPage(TREE, null, page).map((item) => item.id)).toEqual(['src', 'empty', 'readme', 'more']);
    expect(childrenOf(withPage(TREE, 'atoms', page), 'atoms').map((item) => item.id)).toEqual(['button', 'more']);
  });

  it('gives a lazy folder its first children, and leaves the tree it was given as it was', () => {
    const lazy = [{ id: 'object', label: 'object', lazy: true }];
    expect(withPage(lazy, 'object', [{ id: 'file', label: 'file' }])).toEqual([
      { children: [{ id: 'file', label: 'file' }], id: 'object', label: 'object', lazy: true },
    ]);
    expect(lazy).toEqual([{ id: 'object', label: 'object', lazy: true }]);
  });
});

describe('withExtraRows', () => {
  it('ends the levels that have one with their extra row, which the keyboard then reaches', () => {
    const extra = (parent: string | null) => (parent === null || parent === 'src' ? `end:${parent ?? ''}` : null);
    const items = withExtraRows(TREE, extra);
    expect(childrenOf(items, null).map((item) => item.id)).toEqual(['src', 'empty', 'readme', 'end:']);
    expect(childrenOf(items, 'src').map((item) => item.id)).toEqual(['atoms', 'index', 'end:src']);
    expect(treeKeyAction(items, new Set(), 'readme', 'ArrowDown')).toEqual({ id: 'end:', kind: 'focus' });
  });
});
