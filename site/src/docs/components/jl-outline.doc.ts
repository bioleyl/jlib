import outlineCode from '../typing/jl-outline.code.ts?raw';
import outlineJsx from '../typing/jl-outline.jsx.tsx?raw';

import type { JlOutline } from '@syware/jlib';
import type { ComponentDoc } from '../../types/docs.types';

const ITEMS = JSON.stringify([
  { id: 'general', label: 'General' },
  { id: 'access', label: 'Access' },
  { id: 'billing', label: 'Billing' },
  { id: 'danger', label: 'Danger zone' },
]);

const SECTION_STYLE = 'min-height: 220px; padding: 16px 0; border-bottom: 1px solid var(--jl-line)';

export const doc: ComponentDoc = {
  className: 'JlOutline',
  description: `The outline of a long page, beside it: one entry per section, the one read marked. It takes the place
of tabs on a settings page whose parts are short: everything stays on one page, one scroll or one search away, and
the outline jumps to a part.

Pressed, an entry fires select with its id, and the app scrolls that section into view (an entry with an href is a
link instead). Give it the sections with watch(map of id to element): it then marks the one read as the page scrolls,
and fires change, which an app can use to keep the section in its address.`,
  events: [
    {
      description: 'An entry was pressed: its id. The app scrolls its section into view.',
      detail: 'Id',
      name: 'select',
    },
    {
      description: 'Another section is the one read, as the page scrolled: its id.',
      detail: 'Id',
      name: 'change',
    },
  ],
  examples: [
    {
      description:
        'Beside a page of sections: pressing an entry scrolls to it, and scrolling marks the section read.',
      html: `
        <div style="display: grid; grid-template-columns: 160px 1fr; gap: 24px; height: 320px">
          <jl-outline class="demo-outline" value="general" items='${ITEMS}' style="align-self: start"></jl-outline>
          <div class="demo-sections" style="overflow: auto">
            <section data-id="general" style="${SECTION_STYLE}"><h3>General</h3></section>
            <section data-id="access" style="${SECTION_STYLE}"><h3>Access</h3></section>
            <section data-id="billing" style="${SECTION_STYLE}"><h3>Billing</h3></section>
            <section data-id="danger" style="${SECTION_STYLE}"><h3>Danger zone</h3></section>
          </div>
        </div>`,
      script: `
        const outline = root.querySelector('.demo-outline');
        const sections = new Map([...root.querySelectorAll('section')].map((section) => [section.dataset.id, section]));
        outline.watch(sections);
        outline.events.register('select', (id) => sections.get(id).scrollIntoView({ behavior: 'smooth' }));`,
      setup: (root) => {
        const outline = root.querySelector<JlOutline>('.demo-outline');
        const sections = new Map(
          [...root.querySelectorAll<HTMLElement>('section')].map((section) => [section.dataset.id ?? '', section])
        );
        outline?.watch(sections);
        outline?.events.register('select', (id) => sections.get(id)?.scrollIntoView({ behavior: 'smooth' }));
      },
      title: 'A page of sections',
    },
  ],
  job: 'navigation',
  keywords: 'table of contents, toc, on this page, scrollspy',
  level: 'molecule',
  name: 'Outline',
  playground: {
    attributes: { items: ITEMS, value: 'access' },
    width: 240,
  },
  props: [
    {
      attribute: 'items',
      control: { kind: 'json' },
      default: '[]',
      description: 'The sections: id, label, and an optional href that makes the entry a link.',
      name: 'items',
      type: 'OutlineItem<Id>[]',
    },
    {
      attribute: 'value',
      control: { kind: 'text' },
      default: "''",
      description: 'The id of the section read.',
      name: 'value',
      type: "Id | ''",
    },
    {
      attribute: 'label',
      control: { kind: 'text' },
      default: "''",
      description:
        "The outline's name for screen readers. Empty: jlib's own text (On this page), in the language shown.",
      name: 'label',
      type: 'string',
    },
  ],
  styling: [{ description: 'The outline, a nav.', name: 'base' }],
  summary: 'The outline of a long page: one entry per section, the one read marked.',
  tag: 'jl-outline',
  typing: {
    code: outlineCode,
    description:
      "Typed by its ids, JlOutline<'general' | 'access'> takes entries of those ids only, and gives select, change and value as one of them.",
    jsx: outlineJsx,
  },
};
