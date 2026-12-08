// @vitest-environment jsdom
// What this release adds, as an app's tests meet it in jsdom: a side nav's marks, lines and row actions, the outline
// of a long page, the tabs of open pages, and the app shell's status bar.
import { afterEach, beforeAll, describe, expect, it } from 'vitest';

import { JlOutline } from '../src/molecules/jl-outline';
import { JlTabStrip } from '../src/molecules/jl-tab-strip';
import { JlSideNav } from '../src/organisms/jl-side-nav';
import { JlAppShell } from '../src/templates/jl-app-shell';
import { fillBrowserGaps, settle } from './support/jsdom';

const rootOf = (element: Element): ShadowRoot => element.shadowRoot as ShadowRoot;

async function mount<T extends HTMLElement>(element: T): Promise<T> {
  document.body.append(element);
  await settle();
  return element;
}

describe('jl-side-nav, a project row', () => {
  beforeAll(fillBrowserGaps);
  afterEach(() => document.body.replaceChildren());

  const projectNav = async (href?: string): Promise<JlSideNav> => {
    const nav = new JlSideNav();
    nav.sections.set([
      {
        items: [
          {
            action: { icon: 'plus', label: 'New session in swcode', ...(href === undefined ? {} : { href }) },
            color: '#0c72b0',
            description: '1 working',
            id: 'swcode',
            label: 'swcode',
            mark: 'SW',
            meta: '4m',
          },
        ],
        label: 'Projects',
      },
    ]);
    return mount(nav);
  };

  it('draws its mark in its colour, its name apart from the line under it, and its age', async () => {
    const nav = await projectNav();
    const row = rootOf(nav).querySelector<HTMLElement>('.item[data-id="swcode"]');
    expect(row?.querySelector('.item-mark')?.textContent).toBe('SW');
    expect(row?.style.getPropertyValue('--jl-mark-color')).toBe('#0c72b0');
    expect(row?.querySelector('.item-text')?.textContent).toBe('swcode');
    expect(row?.querySelector('.item-description')?.textContent).toBe('1 working');
    expect(row?.querySelector('.item-meta')?.textContent).toBe('4m');
  });

  it('fires action with the row’s id from its own button, without choosing the row', async () => {
    const nav = await projectNav();
    const heard: string[] = [];
    nav.events.register('action', (id) => heard.push(`action:${id}`));
    nav.events.register('select', (id) => heard.push(`select:${id}`));
    const action = rootOf(nav).querySelector<HTMLButtonElement>('button.action[data-id="swcode"]');
    expect(action?.getAttribute('aria-label')).toBe('New session in swcode');
    action?.click();
    expect(heard).toEqual(['action:swcode']);
  });

  it('makes an action with an address a link, which follows itself', async () => {
    const nav = await projectNav('#/new/swcode');
    const heard: string[] = [];
    nav.events.register('action', (id) => heard.push(id));
    const action = rootOf(nav).querySelector<HTMLAnchorElement>('a.action[data-id="swcode"]');
    expect(action?.getAttribute('href')).toBe('#/new/swcode');
    action?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    expect(heard).toEqual([]);
  });
});

describe('jl-outline', () => {
  afterEach(() => document.body.replaceChildren());

  it('lists the sections, marks the one shown, and fires select for the one pressed', async () => {
    const outline = new JlOutline<'one' | 'two'>();
    outline.items.set([
      { id: 'one', label: 'One' },
      { href: '#two', id: 'two', label: 'Two' },
    ]);
    outline.value.set('one');
    await mount(outline);
    const entries = [...rootOf(outline).querySelectorAll<HTMLElement>('.entry')];
    expect(entries.map((entry) => entry.textContent)).toEqual(['One', 'Two']);
    expect(entries[0]?.getAttribute('aria-current')).toBe('location');
    expect(entries[1]?.tagName).toBe('A');

    const heard: string[] = [];
    outline.events.register('select', (id) => heard.push(id));
    entries[1]?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    expect(heard).toEqual(['two']);
    expect(outline.value.get()).toBe('two');
    expect(entries[0]?.hasAttribute('aria-current')).toBe(false);
    expect(rootOf(outline).querySelector('nav')?.getAttribute('aria-label')).toBe('On this page');
  });
});

describe('jl-outline, following the scroll', () => {
  afterEach(() => document.body.replaceChildren());

  // jsdom has no IntersectionObserver: a stand-in that lets the test say which sections passed the read line.
  type Seen = (
    entries: { target: Element; isIntersecting: boolean; boundingClientRect: { top: number } }[]
  ) => void;
  let seen: Seen = () => undefined;
  beforeAll(() => {
    class StandIn {
      constructor(callback: Seen) {
        seen = callback;
      }
      observe(): void {}
      disconnect(): void {}
    }
    Reflect.set(window, 'IntersectionObserver', StandIn);
  });

  it('keeps an entry the app chose until the person scrolls, then marks the section read', async () => {
    const outline = new JlOutline<'one' | 'two' | 'three'>();
    outline.items.set([
      { id: 'one', label: 'One' },
      { id: 'two', label: 'Two' },
      { id: 'three', label: 'Three' },
    ]);
    await mount(outline);
    const sections = new Map(
      ['one', 'two', 'three'].map((id) => [id as 'one' | 'two' | 'three', document.createElement('section')])
    );
    outline.watch(sections);
    const changes: string[] = [];
    outline.events.register('change', (id) => changes.push(id));
    const passed = (...ids: string[]) =>
      seen(
        [...sections].map(([id, target]) => ({
          boundingClientRect: { top: 1 },
          isIntersecting: ids.includes(id),
          target,
        }))
      );

    outline.value.set('three');
    passed('one', 'two');
    expect(outline.value.get()).toBe('three');
    expect(changes).toEqual([]);

    window.dispatchEvent(new Event('wheel'));
    passed('one');
    expect(outline.value.get()).toBe('one');
    expect(changes).toEqual(['one']);
  });
});

describe('jl-tab-strip', () => {
  afterEach(() => document.body.replaceChildren());

  it('selects a tab pressed, and closes one from its × or a middle click when closable', async () => {
    const strip = new JlTabStrip<'a' | 'b'>();
    strip.items.set([
      { id: 'a', label: 'A' },
      { id: 'b', label: 'B' },
    ]);
    strip.closable.set(true);
    await mount(strip);
    const heard: string[] = [];
    strip.events.register('select', (id) => heard.push(`select:${id}`));
    strip.events.register('close', (id) => heard.push(`close:${id}`));
    const tab = (id: string) => rootOf(strip).querySelector<HTMLElement>(`.tab[data-id="${id}"]`);

    tab('b')?.querySelector<HTMLElement>('.open')?.click();
    tab('a')?.querySelector<HTMLElement>('.close')?.click();
    tab('b')?.dispatchEvent(new MouseEvent('auxclick', { bubbles: true, button: 1, cancelable: true }));
    expect(heard).toEqual(['select:b', 'close:a', 'close:b']);
    expect(strip.value.get()).toBe('b');
  });
});

describe('jl-app-shell, its status bar', () => {
  afterEach(() => document.body.replaceChildren());

  it('takes room only once something is put in its status slot', async () => {
    const shell = await mount(new JlAppShell());
    expect(shell.hasAttribute('has-status')).toBe(false);
    const status = document.createElement('span');
    status.slot = 'status';
    status.textContent = 'swcode 0.21';
    shell.append(status);
    await settle();
    expect(shell.hasAttribute('has-status')).toBe(true);
  });
});
