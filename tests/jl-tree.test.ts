// @vitest-environment jsdom
// jl-tree as an app's tests meet it, in jsdom: the parts of a row, one selected item or several (`multiple`), the
// rows the page marks, and the item that holds the focus.
import { beforeEach, describe, expect, it } from 'vitest';

// biome-ignore lint/style/useImportType: the module registers the element the test creates
import { JlTree } from '../src/organisms/jl-tree';
import { settle } from './support/jsdom';

import type { TreeItem } from '../src/types/jl-tree.types';

const TREE: TreeItem[] = [
  {
    badge: 2,
    children: [
      { code: 'A1', id: 'atoms', label: 'jl-button.tsx', secondary: '12 Mar 2026' },
      { id: 'icon', label: 'jl-icon.tsx' },
    ],
    icon: 'folder',
    iconTone: 'accent',
    id: 'src',
    label: 'src',
  },
  { id: 'readme', label: 'README.md' },
  { href: '#docs', id: 'docs', label: 'Docs' },
];

const mount = async (multiple = false): Promise<{ root: ShadowRoot; tree: JlTree }> => {
  const tree = document.createElement('jl-tree') as JlTree;
  tree.multiple.set(multiple);
  document.body.append(tree);
  tree.items.set(TREE);
  tree.expanded.set(['src']);
  await settle();
  return { root: tree.shadowRoot as ShadowRoot, tree };
};

const rowOf = (root: ShadowRoot, id: string): HTMLElement =>
  root.querySelector<HTMLElement>(`[role="treeitem"][data-id="${CSS.escape(id)}"]`) as HTMLElement;

const press = (root: ShadowRoot, id: string, init: MouseEventInit = {}): void => {
  rowOf(root, id)
    .querySelector('.label')
    ?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, composed: true, ...init }));
};

/** Presses a key on the focused row; whether the tree took it from the browser. */
const key = (root: ShadowRoot, init: KeyboardEventInit): boolean => {
  const event = new KeyboardEvent('keydown', { bubbles: true, cancelable: true, ...init });
  root.activeElement?.dispatchEvent(event);
  return event.defaultPrevented;
};

const selectedRows = (root: ShadowRoot): string[] =>
  [...root.querySelectorAll<HTMLElement>('[aria-selected="true"]')].map((row) => row.dataset.id ?? '');

describe('jl-tree', () => {
  beforeEach(() => {
    document.body.replaceChildren();
  });

  it('draws the parts of a row: the icon with its tone, the code, the label, the secondary text, the count', async () => {
    const { root } = await mount();
    const row = rowOf(root, 'atoms');
    expect(row.querySelector('.code')?.textContent).toBe('A1');
    expect(row.querySelector('.label')?.textContent).toBe('jl-button.tsx');
    expect(row.querySelector('.secondary')?.textContent).toBe('12 Mar 2026');
    const folder = rowOf(root, 'src');
    expect(folder.dataset.iconTone).toBe('accent');
    expect(folder.querySelector('.badge')?.textContent).toBe('2');
  });

  it('draws the content the page gives an item, which names it, and the parts of the items it leaves', async () => {
    const { root, tree } = await mount();
    tree.itemContent = (item) => {
      if (item.id !== 'atoms') {
        return null;
      }
      const line = document.createElement('em');
      line.textContent = `Our own ${item.label}`;
      return line;
    };
    const row = rowOf(root, 'atoms');
    const name = row.getAttribute('aria-labelledby') ?? '';
    expect(row.querySelector('.chevron')).not.toBeNull();
    expect(row.querySelector(`#${name}`)?.textContent).toBe('Our own jl-button.tsx');
    expect(row.querySelector('.label, .code, .secondary, .icon')).toBeNull();
    expect(rowOf(root, 'readme').querySelector('.label')?.textContent).toBe('README.md');
    expect(tree.expanded.get()).toEqual(['src']);
  });

  it('keeps the selection and the focus when the content changes, and draws the parts again without it', async () => {
    const { root, tree } = await mount();
    press(root, 'icon');
    tree.itemContent = () => document.createElement('em');
    expect(selectedRows(root)).toEqual(['icon']);
    expect(root.activeElement).toBe(rowOf(root, 'icon'));
    rowOf(root, 'atoms')
      .querySelector('em')
      ?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, composed: true }));
    expect(tree.selection.get()).toEqual(['atoms']);
    tree.itemContent = null;
    expect(rowOf(root, 'icon').querySelector('.label')?.textContent).toBe('jl-icon.tsx');
  });

  it('draws the content of the rows a loader brings', async () => {
    const { root, tree } = await mount();
    const drawn: string[] = [];
    tree.itemContent = (item) => {
      drawn.push(item.id);
      return document.createElement('em');
    };
    drawn.length = 0;
    tree.loader = async () => ({ items: [{ id: 'one', label: 'One' }], total: 1 });
    await settle();
    expect(drawn).toEqual(['one']);
    expect(rowOf(root, 'one').querySelector('.content em')).not.toBeNull();
  });

  it('holds one item without multiple: a Ctrl or Shift press selects it alone', async () => {
    const { root, tree } = await mount();
    press(root, 'readme');
    press(root, 'icon', { ctrlKey: true });
    press(root, 'atoms', { shiftKey: true });
    expect(tree.selection.get()).toEqual(['atoms']);
    expect(selectedRows(root)).toEqual(['atoms']);
    expect(root.querySelector('[role="tree"]')?.hasAttribute('aria-multiselectable')).toBe(false);
  });

  it('selects the value a page sets alone, and nothing when it is emptied', async () => {
    const { root, tree } = await mount(true);
    tree.value.set('icon');
    expect(selectedRows(root)).toEqual(['icon']);
    tree.value.set('');
    expect(selectedRows(root)).toEqual([]);
  });

  it('keeps a selection set before the tree connects', async () => {
    const tree = document.createElement('jl-tree') as JlTree;
    tree.multiple.set(true);
    tree.items.set(TREE);
    tree.selection.set(['atoms', 'readme']);
    document.body.append(tree);
    await settle();
    expect(selectedRows(tree.shadowRoot as ShadowRoot)).toEqual(['atoms', 'readme']);
  });

  it('a Ctrl press adds an item to the selection, and takes it away again, in tree order', async () => {
    const { root, tree } = await mount(true);
    const told: string[][] = [];
    const selected: string[] = [];
    tree.events.register('selection', (ids) => told.push(ids));
    tree.events.register('select', (id) => selected.push(id));
    press(root, 'readme');
    press(root, 'icon', { ctrlKey: true });
    press(root, 'atoms', { metaKey: true });
    press(root, 'icon', { ctrlKey: true });
    expect(told).toEqual([['readme'], ['icon', 'readme'], ['atoms', 'icon', 'readme'], ['atoms', 'readme']]);
    expect(selected).toEqual(['readme']);
    expect(root.querySelector('[role="tree"]')?.getAttribute('aria-multiselectable')).toBe('true');
  });

  it('a Shift press takes the range from the anchor, replacing the last one, and leaves folders as they are', async () => {
    const { root, tree } = await mount(true);
    press(root, 'readme');
    press(root, 'src', { shiftKey: true });
    expect(tree.selection.get()).toEqual(['src', 'atoms', 'icon', 'readme']);
    expect(tree.expanded.get()).toEqual(['src']);
    press(root, 'icon', { shiftKey: true });
    expect(tree.selection.get()).toEqual(['icon', 'readme']);
    expect(tree.value.get()).toBe('readme');
  });

  it('a plain press on a link selects it without select', async () => {
    const { root, tree } = await mount(true);
    const selected: string[] = [];
    tree.events.register('select', (id) => selected.push(id));
    rowOf(root, 'docs')
      .querySelector('a')
      ?.addEventListener('click', (event) => event.preventDefault());
    press(root, 'docs');
    expect(tree.selection.get()).toEqual(['docs']);
    expect(selected).toEqual([]);
  });

  it('marks the rows the page names, rows drawn later too', async () => {
    const { root, tree } = await mount();
    tree.marked.set(['atoms', 'readme']);
    const marked = (): string[] =>
      [...root.querySelectorAll<HTMLElement>('[data-marked]')].map((row) => row.dataset.id ?? '');
    expect(marked()).toEqual(['atoms', 'readme']);
    tree.items.set([...TREE, { id: 'later', label: 'Later' }]);
    tree.marked.set(['later']);
    expect(marked()).toEqual(['later']);
  });

  it('moves the focus with the arrows, one item holding the Tab stop, and tells the page with focused', async () => {
    const { root, tree } = await mount();
    const told: string[] = [];
    tree.events.register('focused', (id) => told.push(id));
    rowOf(root, 'src').focus();
    key(root, { key: 'ArrowDown' });
    key(root, { key: 'ArrowDown' });
    key(root, { key: 'ArrowUp' });
    expect(told).toEqual(['src', 'atoms', 'icon', 'atoms']);
    expect(tree.focused.get()).toBe('atoms');
    expect(rowOf(root, 'atoms').getAttribute('tabindex')).toBe('0');
    expect(rowOf(root, 'src').getAttribute('tabindex')).toBe('-1');
    expect(tree.selection.get()).toEqual([]);
  });

  it.each(['altKey', 'ctrlKey', 'metaKey'] as const)(
    'leaves the keys held with %s to the page',
    async (modifier) => {
      for (const multiple of [false, true]) {
        const { root, tree } = await mount(multiple);
        rowOf(root, 'atoms').focus();
        for (const name of ['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Home', 'End']) {
          expect(key(root, { key: name, [modifier]: true })).toBe(false);
        }
        expect(tree.focused.get()).toBe('atoms');
        expect(tree.expanded.get()).toEqual(['src']);
      }
    }
  );

  it('moves the Tab stop to the item a page sets as focused', async () => {
    const { root, tree } = await mount();
    tree.focused.set('readme');
    expect(rowOf(root, 'readme').getAttribute('tabindex')).toBe('0');
    expect(rowOf(root, 'src').getAttribute('tabindex')).toBe('-1');
  });

  it('extends the selection with Shift and an arrow, and takes every item that shows with Ctrl+A', async () => {
    const { root, tree } = await mount(true);
    press(root, 'atoms');
    key(root, { key: 'ArrowDown', shiftKey: true });
    key(root, { key: 'ArrowDown', shiftKey: true });
    expect(tree.selection.get()).toEqual(['atoms', 'icon', 'readme']);
    key(root, { ctrlKey: true, key: 'a' });
    expect(tree.selection.get()).toEqual(['src', 'atoms', 'icon', 'readme', 'docs']);
    key(root, { ctrlKey: true, key: ' ' });
    expect(tree.selection.get()).toEqual(['src', 'atoms', 'icon', 'docs']);
  });
});
