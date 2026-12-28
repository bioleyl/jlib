import type { JlButton } from '@syware/jlib';
import type { ComponentDoc } from '../../types/docs.types';

export const doc: ComponentDoc = {
  className: 'JlButton',
  description: `Use primary for the one action a view is about, secondary (the default) for the others, ghost for
quiet actions in toolbars and lists, and danger for what destroys data.

Listen to press rather than click: it only fires while the button can be pressed, so a disabled or loading
button never runs its action. In a form, type="submit" and type="reset" act on the form around the button, even
across shadow roots.

Give it an href when it goes somewhere rather than does something: it becomes a real link with the same look, so a
middle click or Ctrl+click opens a new tab and the address shows on hover. press still fires. With download as
well, it saves what the address points to as a file of that name instead of opening it: an address of the page's own
site, or a data: or blob: URL, since browsers open the others.`,
  events: [
    { description: 'The button was pressed while enabled and not loading.', detail: 'undefined', name: 'press' },
  ],
  examples: [
    {
      html: `
        <div class="row">
          <jl-button variant="primary" label="Save changes"></jl-button>
          <jl-button label="Cancel"></jl-button>
          <jl-button variant="ghost" label="Learn more"></jl-button>
          <jl-button variant="danger" label="Delete"></jl-button>
        </div>`,
      title: 'Variants',
    },
    {
      description: 'sm in dense panels, md by default, lg where a thumb presses it.',
      html: `
        <div class="row">
          <jl-button size="sm" label="Small"></jl-button>
          <jl-button label="Medium"></jl-button>
          <jl-button size="lg" label="Large"></jl-button>
        </div>`,
      title: 'Sizes',
    },
    {
      description: 'An icon before or after the label; with an icon alone, the hint names the button.',
      html: `
        <div class="row">
          <jl-button variant="primary" icon="plus" label="New project"></jl-button>
          <jl-button icon-end="arrow-right" label="Continue"></jl-button>
          <jl-button variant="ghost" icon="settings" hint="Settings"></jl-button>
          <jl-button icon="trash" hint="Delete" variant="danger"></jl-button>
        </div>`,
      title: 'With icons',
    },
    {
      description: 'While loading, a spinner replaces the icon and presses are ignored.',
      html: `
        <div class="row">
          <jl-button variant="primary" label="Saving" loading></jl-button>
          <jl-button label="Disabled" disabled></jl-button>
          <jl-button class="demo-load" icon="refresh" label="Press to load"></jl-button>
        </div>`,
      script: `
        const button = root.querySelector('.demo-load');
        button.events.register('press', () => {
          button.loading.set(true);
          setTimeout(() => button.loading.set(false), 1500);
        });`,
      setup: (root) => {
        const button = root.querySelector<JlButton>('.demo-load');
        button?.events.register('press', () => {
          button.loading.set(true);
          setTimeout(() => button.loading.set(false), 1500);
        });
      },
      title: 'Loading and disabled',
    },
    {
      description: 'With an href, a link that looks like a button. Disabled, it loses its address.',
      html: `
        <div class="row">
          <jl-button variant="primary" icon="plus" label="New order" href="#new-order"></jl-button>
          <jl-button icon-end="external-link" label="Documentation" href="https://bioleyl.github.io/jlib/" target="_blank"></jl-button>
          <jl-button label="Archived" href="#archived" disabled></jl-button>
        </div>`,
      title: 'As a link',
    },
    {
      description:
        'With download, the link saves the file under that name. A file the server takes a while to make, or that can fail, takes download() of the toaster: its progress and errors show in a toast.',
      html: `
        <div class="row">
          <jl-button icon="download" label="Export as CSV" download="stock.csv"
            href="data:text/csv;charset=utf-8,sku%2Cstock%0AKB-104%2C12%0AMS-220%2C3"></jl-button>
        </div>`,
      title: 'Saving a file',
    },
    {
      html: `<jl-button variant="primary" label="Create account" block></jl-button>`,
      title: 'Full width',
    },
  ],
  job: 'actions',
  keywords: 'action, submit, cta, icon button, press',
  level: 'atom',
  methods: [
    {
      description: 'Focuses the button, or the link when it has an href.',
      name: 'focus',
      signature: 'focus(options?: FocusOptions): void',
    },
  ],
  name: 'Button',
  playground: {
    attributes: { label: 'Save changes', variant: 'primary' },
  },
  props: [
    {
      attribute: 'label',
      control: { kind: 'text' },
      default: "''",
      description: 'The text.',
      name: 'label',
      type: 'string',
    },
    {
      attribute: 'variant',
      control: { kind: 'select', options: ['secondary', 'primary', 'ghost', 'danger'] },
      default: "'secondary'",
      description: 'The look, by importance.',
      name: 'variant',
      type: "'secondary' | 'primary' | 'ghost' | 'danger'",
    },
    {
      attribute: 'size',
      control: { kind: 'select', options: ['sm', 'md', 'lg'] },
      default: "'md'",
      description: 'The height: 30, 36 or 44 pixels.',
      name: 'size',
      type: "'sm' | 'md' | 'lg'",
    },
    {
      attribute: 'icon',
      control: { kind: 'icon' },
      default: "''",
      description: 'An icon name, drawn before the label.',
      name: 'icon',
      type: 'string',
    },
    {
      attribute: 'icon-end',
      control: { kind: 'icon' },
      default: "''",
      description: 'An icon name, drawn after the label.',
      name: 'iconEnd',
      type: 'string',
    },
    {
      attribute: 'hint',
      control: { kind: 'text' },
      default: "''",
      description: 'The tooltip, and the accessible name of a button with only an icon.',
      name: 'hint',
      type: 'string',
    },
    {
      attribute: 'disabled',
      control: { kind: 'boolean' },
      default: 'false',
      description: 'Cannot be pressed.',
      name: 'disabled',
      type: 'boolean',
    },
    {
      attribute: 'loading',
      control: { kind: 'boolean' },
      default: 'false',
      description: 'Shows a spinner and ignores presses.',
      name: 'loading',
      type: 'boolean',
    },
    {
      attribute: 'block',
      control: { kind: 'boolean' },
      default: 'false',
      description: 'Takes the whole width.',
      name: 'block',
      type: 'boolean',
    },
    {
      attribute: 'href',
      control: { kind: 'text' },
      default: "''",
      description: 'An address to open: the button becomes a link with the same look.',
      name: 'href',
      type: 'string',
    },
    {
      attribute: 'target',
      control: { kind: 'text' },
      default: "''",
      description: 'Where the link opens, with an href: _blank for a new tab.',
      name: 'target',
      type: 'string',
    },
    {
      attribute: 'download',
      control: { kind: 'text' },
      default: "''",
      description:
        "With an href, saves what it points to as a file of this name instead of opening it: an address of the page's own site, data: or blob:.",
      name: 'download',
      type: 'string',
    },
    {
      attribute: 'type',
      control: { kind: 'select', options: ['button', 'submit', 'reset'] },
      default: "'button'",
      description: 'What it does in a form (not with an href).',
      name: 'type',
      type: "'button' | 'submit' | 'reset'",
    },
  ],
  slots: [{ description: 'Rich content for the label, when text is not enough.', name: '' }],
  styling: [{ description: 'The native button inside, or the link with an href.', name: 'base' }],
  summary: 'A button for actions, from the main one of a page to quiet ones in a toolbar.',
  tag: 'jl-button',
};
