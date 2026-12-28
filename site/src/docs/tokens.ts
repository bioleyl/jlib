import type { TokenGroup } from '../types/site.types';

/** The design tokens, as the Theming page lists them. The values come from the page itself, live. */
export const TOKEN_GROUPS: readonly TokenGroup[] = [
  {
    label: 'Text',
    tokens: [
      { description: 'Body text and headings.', kind: 'colour', name: '--jl-text' },
      { description: 'Secondary text that still reads easily.', kind: 'colour', name: '--jl-text-2' },
      { description: 'Hints, captions, labels: 6:1 on white.', kind: 'colour', name: '--jl-muted' },
      { description: 'What an empty field says.', kind: 'colour', name: '--jl-placeholder' },
      {
        description: 'Its weight: thin on white, where the grey alone is loud.',
        kind: 'text',
        name: '--jl-placeholder-weight',
      },
      { description: 'Icons and decorations only, never text.', kind: 'colour', name: '--jl-faint' },
    ],
  },
  {
    label: 'Surfaces and lines',
    tokens: [
      { description: 'The page.', kind: 'colour', name: '--jl-bg' },
      { description: 'Cards, fields, panels.', kind: 'colour', name: '--jl-surface' },
      { description: 'Hover, sunken areas, read-only fields.', kind: 'colour', name: '--jl-surface-2' },
      { description: 'Pressed states, tracks, neutral badges.', kind: 'colour', name: '--jl-surface-3' },
      { description: 'Inline code.', kind: 'colour', name: '--jl-code-bg' },
      { description: 'The lines between things.', kind: 'colour', name: '--jl-line' },
      { description: 'Quieter lines, inside tables.', kind: 'colour', name: '--jl-line-soft' },
      { description: 'The borders of buttons, chips and keycaps.', kind: 'colour', name: '--jl-line-strong' },
      { description: 'The edge of what people fill in or tick.', kind: 'colour', name: '--jl-line-control' },
    ],
  },
  {
    label: 'Accent',
    tokens: [
      {
        description: "The logo's blue: marks, focus rings, progress. Never small text.",
        kind: 'colour',
        name: '--jl-brand',
      },
      {
        description: 'The blue that carries text: primary buttons, links, selection.',
        kind: 'colour',
        name: '--jl-accent',
      },
      { description: 'Hover and pressed accent.', kind: 'colour', name: '--jl-accent-strong' },
      { description: 'Selected rows, active navigation, ghost hovers.', kind: 'colour', name: '--jl-accent-soft' },
      { description: 'Borders of accented areas.', kind: 'colour', name: '--jl-accent-line' },
      { description: 'Text on the accent.', kind: 'colour', name: '--jl-on-accent' },
      { description: "Glyphs on the brand's blue, such as an app's icon.", kind: 'colour', name: '--jl-on-brand' },
    ],
  },
  {
    label: 'Status',
    tokens: [
      { description: 'Done, healthy, saved.', kind: 'colour', name: '--jl-ok' },
      { description: 'Background of ok states.', kind: 'colour', name: '--jl-ok-soft' },
      { description: 'Real warnings only.', kind: 'colour', name: '--jl-warn' },
      { description: 'Background of warnings.', kind: 'colour', name: '--jl-warn-soft' },
      { description: 'Errors and destructive actions.', kind: 'colour', name: '--jl-danger' },
      { description: 'Background of errors.', kind: 'colour', name: '--jl-danger-soft' },
      { description: 'Text on the danger colour.', kind: 'colour', name: '--jl-on-danger' },
      { description: 'Information: the accent by default.', kind: 'colour', name: '--jl-info' },
      { description: 'Background of information.', kind: 'colour', name: '--jl-info-soft' },
    ],
  },
  {
    label: 'Shape',
    tokens: [
      { description: 'Small inner elements: keycaps, chips.', kind: 'radius', name: '--jl-radius-xs' },
      { description: 'Controls: buttons, fields.', kind: 'radius', name: '--jl-radius-sm' },
      { description: 'Panels and menus.', kind: 'radius', name: '--jl-radius' },
      { description: 'Cards and dialogs.', kind: 'radius', name: '--jl-radius-lg' },
      { description: 'Sheets.', kind: 'radius', name: '--jl-radius-xl' },
      { description: 'Pills: badges, switches.', kind: 'radius', name: '--jl-radius-pill' },
    ],
  },
  {
    label: 'Sizes',
    tokens: [
      { description: 'Dense controls.', kind: 'length', name: '--jl-control-sm' },
      { description: 'Controls by default.', kind: 'length', name: '--jl-control-md' },
      { description: 'Controls a thumb presses.', kind: 'length', name: '--jl-control-lg' },
      {
        description: 'The text people type in fields: 16px on touch screens.',
        kind: 'length',
        name: '--jl-control-font',
      },
      { description: 'The fade of what cannot be used.', kind: 'text', name: '--jl-disabled-opacity' },
      { description: 'Capitals over a group, keycaps, counts.', kind: 'length', name: '--jl-font-2xs' },
      { description: 'Captions, badges.', kind: 'length', name: '--jl-font-xs' },
      { description: 'Secondary text.', kind: 'length', name: '--jl-font-sm' },
      { description: 'Body text.', kind: 'length', name: '--jl-font-md' },
      { description: 'Titles of cards and groups.', kind: 'length', name: '--jl-font-lg' },
      { description: 'Titles of sections.', kind: 'length', name: '--jl-font-xl' },
      { description: 'Figures.', kind: 'length', name: '--jl-font-2xl' },
    ],
  },
  {
    label: 'Space',
    tokens: [
      { description: 'A glyph and its count.', kind: 'length', name: '--jl-space-1' },
      { description: 'An icon and its label, buttons in a row.', kind: 'length', name: '--jl-space-2' },
      { description: 'Cards in a grid.', kind: 'length', name: '--jl-space-3' },
      { description: 'Fields.', kind: 'length', name: '--jl-space-4' },
      { description: 'Inside cards and panels.', kind: 'length', name: '--jl-space-5' },
      { description: 'Inside dialogs, groups of fields.', kind: 'length', name: '--jl-space-6' },
      { description: 'Sections of a form.', kind: 'length', name: '--jl-space-8' },
      { description: 'The sides of a page.', kind: 'length', name: '--jl-space-10' },
      { description: 'Sections of a page.', kind: 'length', name: '--jl-space-12' },
      { description: 'Bands of a landing page.', kind: 'length', name: '--jl-space-16' },
    ],
  },
  {
    label: 'Fonts',
    tokens: [
      { description: 'The interface and its text.', kind: 'text', name: '--jl-font-sans' },
      { description: 'Code, ids, data.', kind: 'text', name: '--jl-font-mono' },
    ],
  },
  {
    label: 'Code',
    tokens: [
      { description: 'Keywords.', kind: 'colour', name: '--jl-code-keyword' },
      { description: 'Tags.', kind: 'colour', name: '--jl-code-tag' },
      { description: 'Attributes.', kind: 'colour', name: '--jl-code-attribute' },
      { description: 'Texts.', kind: 'colour', name: '--jl-code-string' },
      { description: 'Numbers.', kind: 'colour', name: '--jl-code-number' },
      { description: 'Functions.', kind: 'colour', name: '--jl-code-function' },
      { description: 'Properties and keys.', kind: 'colour', name: '--jl-code-property' },
      { description: 'Comments: the lightest ink text may have.', kind: 'colour', name: '--jl-code-comment' },
    ],
  },
  {
    label: 'Page widths',
    tokens: [
      { description: 'A page that is one column of fields.', kind: 'length', name: '--jl-page-form' },
      { description: 'Most pages.', kind: 'length', name: '--jl-page-standard' },
      { description: 'Tables and grids that need the room.', kind: 'length', name: '--jl-page-wide' },
    ],
  },
  {
    label: 'Depth and motion',
    tokens: [
      { description: 'A part lifted from its track: a segment, a step.', kind: 'shadow', name: '--jl-shadow-sm' },
      { description: 'Tooltips.', kind: 'shadow', name: '--jl-shadow' },
      {
        description: 'All that floats: menus, popovers, dialogs, toasts.',
        kind: 'shadow',
        name: '--jl-shadow-lg',
      },
      { description: 'What covers the page under a dialog or a drawer.', kind: 'colour', name: '--jl-scrim' },
      { description: 'The thumb of a scrollbar.', kind: 'colour', name: '--jl-scrollbar' },
      { description: 'The ring of what has the focus.', kind: 'shadow', name: '--jl-focus-ring' },
      {
        description: 'The same ring inside the edge, where something would cut it.',
        kind: 'shadow',
        name: '--jl-focus-ring-inset',
      },
      { description: 'The halo of a focused text field.', kind: 'shadow', name: '--jl-focus-halo' },
      { description: 'The same on a field marked invalid.', kind: 'shadow', name: '--jl-focus-halo-danger' },
      { description: 'The curve of every transition.', kind: 'text', name: '--jl-ease' },
      { description: 'Hovers and presses.', kind: 'text', name: '--jl-fast' },
      { description: 'Opening and sliding.', kind: 'text', name: '--jl-slow' },
    ],
  },
];

/** Accent colours to try on the Theming page. */
export const ACCENT_PRESETS: readonly { label: string; colour: string }[] = [
  { colour: '#0c72b0', label: 'Blue' },
  { colour: '#6d4ed8', label: 'Violet' },
  { colour: '#0f766e', label: 'Teal' },
  { colour: '#be123c', label: 'Rose' },
  { colour: '#b45309', label: 'Amber' },
  { colour: '#2b3036', label: 'Ink' },
];
