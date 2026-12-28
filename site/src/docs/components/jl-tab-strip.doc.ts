import tabStripCode from '../typing/jl-tab-strip.code.ts?raw';
import tabStripJsx from '../typing/jl-tab-strip.jsx.tsx?raw';

import type { JlTabStrip, TabStripItem } from '@syware/jlib';
import type { ComponentDoc } from '../../types/docs.types';

const ITEMS = JSON.stringify([
  { href: '#readme', icon: 'file-text', id: 'readme', label: 'README' },
  { description: 'Shop', href: '#invoice', icon: 'file-text', id: 'invoice', label: 'Invoice CH-2026-0160' },
  { description: 'Team', href: '#notes', icon: 'file-text', id: 'notes', label: 'Meeting notes of Tuesday' },
]);

const MANY = JSON.stringify(
  Array.from({ length: 12 }, (_, index) => ({
    href: `#doc-${index + 1}`,
    id: `doc-${index + 1}`,
    label: `Draft ${index + 1}`,
  }))
);

const FRAME = 'border: 1px solid var(--jl-line); border-radius: var(--jl-radius-lg); overflow: hidden';

export const doc: ComponentDoc = {
  className: 'JlTabStrip',
  description: `A row of tabs over a page, one per page people opened and keep coming back to: documents, records,
conversations, as an editor or a browser keeps them. The one shown, value, joins the page under it; the others wait
in the row. It is not jl-tabs, which switches panels of one page, nor jl-tab-bar, a phone's main places.

Tabs with an href are real links (a middle click without closable opens one in a new browser tab); the others are
buttons. Both fire select and become the value; set value yourself when the page changes some other way. A tab can
carry an icon (its kind, or its state), a quieter description after its label (where it is), and a hint that it
says on hover and to screen readers in place of both, for what the icon shows by colour alone or the keys that
reach it.

closable gives each tab a close button, which fires close with the tab's id, as a middle click does. The strip takes
nothing out by itself: the app removes the tab from items, and shows another page when it was the one shown. More
tabs than fit scroll sideways, the one shown kept in view. On a phone, there is no room for it: list the open pages
on a page of their own.`,
  events: [
    { description: 'A tab was pressed: its id. It is now the value.', detail: 'Id', name: 'select' },
    {
      description: "A tab's close button or a middle click on it: its id. The app takes it out of items.",
      detail: 'Id',
      name: 'close',
    },
  ],
  examples: [
    {
      description: 'Open documents, the one shown joining the page under it; each says where it is.',
      html: `
        <div style="${FRAME}">
          <jl-tab-strip value="invoice" items='${ITEMS}'></jl-tab-strip>
          <div style="padding: 24px" class="muted">The invoice shows here.</div>
        </div>`,
      title: 'Open pages',
    },
    {
      description:
        'With closable, × and a middle click fire close; the page takes the tab out, and shows the next.',
      html: `
        <div style="${FRAME}">
          <jl-tab-strip class="demo-close" closable value="readme" items='${ITEMS}'></jl-tab-strip>
          <div style="padding: 24px" class="muted demo-said">Close a tab.</div>
        </div>`,
      script: `
        const strip = root.querySelector('.demo-close');
        strip.events.register('close', (id) => {
          const tabs = strip.items.get();
          const index = tabs.findIndex((tab) => tab.id === id);
          const next = tabs[index + 1] ?? tabs[index - 1];
          strip.items.set(tabs.filter((tab) => tab.id !== id));
          if (id === strip.value.get()) strip.value.set(next?.id ?? '');
          root.querySelector('.demo-said').textContent = \`Closed \${id}.\`;
        });`,
      setup: (root) => {
        const strip = root.querySelector<JlTabStrip>('.demo-close');
        strip?.events.register('close', (id) => {
          const tabs: TabStripItem[] = strip.items.get();
          const index = tabs.findIndex((tab) => tab.id === id);
          const next = tabs[index + 1] ?? tabs[index - 1];
          strip.items.set(tabs.filter((tab) => tab.id !== id));
          if (id === strip.value.get()) {
            strip.value.set(next?.id ?? '');
          }
          const said = root.querySelector('.demo-said');
          if (said !== null) {
            said.textContent = `Closed ${id}.`;
          }
        });
      },
      title: 'Closable',
    },
    {
      description: 'More tabs than fit scroll sideways; the one shown is kept in view.',
      html: `
        <div style="${FRAME}; max-width: 560px">
          <jl-tab-strip value="doc-11" closable items='${MANY}'></jl-tab-strip>
        </div>`,
      title: 'Many tabs',
    },
  ],
  job: 'navigation',
  keywords: 'open documents, editor tabs, browser tabs',
  level: 'molecule',
  name: 'Tab strip',
  playground: {
    attributes: { closable: '', items: ITEMS, value: 'readme' },
    width: 720,
  },
  props: [
    {
      attribute: 'items',
      control: { kind: 'json' },
      default: '[]',
      description:
        'The open pages: id, label, and an optional href, icon, description (quieter words after the label) and hint (what it says on hover and to screen readers instead).',
      name: 'items',
      type: 'TabStripItem<Id>[]',
    },
    {
      attribute: 'value',
      control: { kind: 'text' },
      default: "''",
      description: 'The id of the tab shown.',
      name: 'value',
      type: "Id | ''",
    },
    {
      attribute: 'closable',
      control: { kind: 'boolean' },
      default: 'false',
      description: 'Each tab gets a close button, which fires close, as a middle click does.',
      name: 'closable',
      type: 'boolean',
    },
    {
      attribute: 'label',
      control: { kind: 'text' },
      default: "''",
      description: "The name of the row for screen readers. Empty: jlib's own text, in the language shown.",
      name: 'label',
      type: 'string',
    },
  ],
  styling: [{ description: 'The row, with its line under the tabs.', name: 'base' }],
  summary: 'A row of tabs over a page, one per page people opened: documents, records, conversations.',
  tag: 'jl-tab-strip',
  typing: {
    code: tabStripCode,
    description:
      "Typed by its ids, JlTabStrip<'readme' | 'invoice'> takes tabs of those ids only, and gives select, close and value as one of them.",
    jsx: tabStripJsx,
  },
};
