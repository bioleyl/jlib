import type {
  ColourFamily,
  Elevation,
  KeyPattern,
  MotionUse,
  RadiusStep,
  SpaceStep,
  TypeStep,
  WritingRule,
} from '../types/design.types';

export const PRINCIPLES: readonly { title: string; text: string }[] = [
  {
    text: 'Content comes first and the frame stays quiet: dark ink on white, or light ink on near-black, and greys that step back.',
    title: 'Ink and white',
  },
  {
    text: 'The accent marks what is live, selected, or waiting for a person: the primary action, the current page, a running job. Nothing else is blue.',
    title: 'One blue',
  },
  {
    text: 'Surfaces are flat and separated by one-pixel lines. Only what floats over the page (menus, dialogs, toasts) casts a shadow.',
    title: 'Lines, not shadows',
  },
  {
    text: 'Green says done, amber a real warning, red a failure or what destroys. A colour is never the only sign: an icon or a word says it too.',
    title: 'Colour means something',
  },
  {
    text: 'Dense enough for work, calm enough to read: 14px text, 36px controls, generous line height, and one weight step between levels.',
    title: 'Dense and calm',
  },
  {
    text: 'Every colour has a dark value tuned for its contrast, and any part of a page can be light or dark on its own.',
    title: 'The same in the dark',
  },
];

export const COLOUR_FAMILIES: readonly ColourFamily[] = [
  {
    description: 'Five steps of ink, from the text of a page to the decorations around it.',
    label: 'Ink',
    roles: [
      { against: '--jl-surface', name: 'Text', token: '--jl-text', use: 'Body text and headings.' },
      {
        against: '--jl-surface',
        name: 'Text 2',
        token: '--jl-text-2',
        use: 'Secondary text that still reads easily.',
      },
      {
        against: '--jl-surface',
        name: 'Muted',
        token: '--jl-muted',
        use: 'Hints, captions, labels.',
      },
      {
        against: '--jl-surface',
        name: 'Placeholder',
        token: '--jl-placeholder',
        use: 'What an empty field says, in thinner letters on white.',
      },
      {
        against: '--jl-surface',
        name: 'Faint',
        token: '--jl-faint',
        use: 'Icons and decorations only: too light for text.',
      },
    ],
  },
  {
    description: 'White or near-black grounds, a step darker for what sits behind, and lines to separate them.',
    label: 'Surfaces and lines',
    roles: [
      { name: 'Background', token: '--jl-bg', use: 'The page.' },
      { name: 'Surface', token: '--jl-surface', use: 'Cards, fields, panels.' },
      { name: 'Surface 2', token: '--jl-surface-2', use: 'Hover, sunken areas, read-only fields.' },
      { name: 'Surface 3', token: '--jl-surface-3', use: 'Pressed states, tracks, neutral badges.' },
      { name: 'Line', token: '--jl-line', use: 'The lines between things.' },
      { name: 'Line strong', token: '--jl-line-strong', use: 'Around buttons and chips.' },
      {
        against: '--jl-surface',
        name: 'Line control',
        token: '--jl-line-control',
        use: 'Around fields, checkboxes, radios and switches.',
      },
    ],
  },
  {
    description: "The logo's blue for marks, and a deeper blue that can carry text.",
    label: 'Accent',
    roles: [
      {
        against: '--jl-surface',
        name: 'Brand',
        token: '--jl-brand',
        use: 'The mark, focus rings, progress. Never small text.',
      },
      {
        against: '--jl-surface',
        name: 'Accent',
        token: '--jl-accent',
        use: 'Primary buttons, links, the selection.',
      },
      {
        against: '--jl-surface',
        name: 'Accent strong',
        token: '--jl-accent-strong',
        use: 'Hover and pressed accent.',
      },
      { against: '--jl-accent', name: 'On accent', token: '--jl-on-accent', use: 'Text on the accent.' },
      { name: 'Accent soft', token: '--jl-accent-soft', use: 'Selected rows, the current page, ghost hovers.' },
      { name: 'Accent line', token: '--jl-accent-line', use: 'Borders of accented areas.' },
    ],
  },
  {
    description: 'Each status has a colour for text and icons, and a soft one for the ground it sits on.',
    label: 'Status',
    roles: [
      { against: '--jl-ok-soft', name: 'Ok', token: '--jl-ok', use: 'Done, healthy, saved.' },
      { against: '--jl-warn-soft', name: 'Warn', token: '--jl-warn', use: 'Real warnings only.' },
      { against: '--jl-danger-soft', name: 'Danger', token: '--jl-danger', use: 'Errors and what destroys data.' },
      { against: '--jl-info-soft', name: 'Info', token: '--jl-info', use: 'Information: the accent.' },
    ],
  },
];

/** The scale as the components draw it; a step without a token is one component's own. */
export const TYPE_SCALE: readonly TypeStep[] = [
  {
    lineHeight: 1.08,
    name: 'Display',
    sample: 'Just the platform.',
    size: 46,
    use: 'The one headline of a landing page or a sign-in.',
    weight: 800,
  },
  {
    lineHeight: 1.2,
    name: 'Figure',
    sample: '1,284',
    size: 28,
    token: '--jl-font-2xl',
    use: 'The number of a stat.',
    weight: 700,
  },
  {
    lineHeight: 1.25,
    name: 'Title',
    sample: 'Production deploy',
    size: 26,
    use: 'The title of a page.',
    weight: 700,
  },
  {
    lineHeight: 1.3,
    name: 'Heading',
    sample: 'Environment variables',
    size: 20,
    token: '--jl-font-xl',
    use: 'The sections of a page.',
    weight: 700,
  },
  {
    lineHeight: 1.3,
    name: 'Window title',
    sample: 'Invite people',
    size: 17,
    use: 'Dialogs and drawers.',
    weight: 650,
  },
  {
    lineHeight: 1.4,
    name: 'Subheading',
    sample: 'Payment method',
    size: 16,
    token: '--jl-font-lg',
    use: 'Cards, empty states, groups.',
    weight: 650,
  },
  {
    lineHeight: 1.55,
    name: 'Body',
    sample: 'Changes are saved as you type.',
    size: 14,
    token: '--jl-font-md',
    use: 'Text, controls, tables, the sentence under a title.',
    weight: 400,
  },
  {
    lineHeight: 1.5,
    name: 'Small',
    sample: 'Last edited 2 minutes ago',
    size: 13,
    token: '--jl-font-sm',
    use: 'Secondary text, hints, menus.',
    weight: 400,
  },
  {
    lineHeight: 1.4,
    name: 'Caption',
    sample: '12 of 48 selected',
    size: 12,
    token: '--jl-font-xs',
    use: 'Badges, captions, small buttons.',
    weight: 600,
  },
  {
    caps: true,
    lineHeight: 1.4,
    muted: true,
    name: 'Label',
    sample: 'Atoms',
    size: 11,
    token: '--jl-font-2xs',
    use: 'The small capitals over a group, keycaps, counts.',
    weight: 650,
  },
  {
    lineHeight: 1.7,
    mono: true,
    name: 'Code',
    sample: 'npm install @syware/jlib',
    size: 12.5,
    use: 'Code, ids, hashes, keys, data.',
    weight: 400,
  },
];

export const FONT_WEIGHTS: readonly { weight: number; use: string }[] = [
  { use: 'Body text', weight: 400 },
  { use: 'File names, quiet emphasis', weight: 500 },
  { use: 'Controls and labels', weight: 600 },
  { use: 'Titles of cards, dialogs, alerts', weight: 650 },
  { use: 'Titles of pages, figures', weight: 700 },
  { use: 'The headline', weight: 800 },
];

export const SPACE_SCALE: readonly SpaceStep[] = [
  { px: 4, token: '--jl-space-1', use: 'Between an icon and its badge count.' },
  { px: 8, token: '--jl-space-2', use: 'Between an icon and its label, buttons in a row.' },
  { px: 12, token: '--jl-space-3', use: 'Inside a chip or a menu item, between cards in a grid.' },
  { px: 16, token: '--jl-space-4', use: 'Between fields, inside small cards.' },
  { px: 20, token: '--jl-space-5', use: 'Inside cards and panels.' },
  { px: 24, token: '--jl-space-6', use: 'Inside dialogs, between groups of fields.' },
  { px: 32, token: '--jl-space-8', use: 'Between the sections of a form.' },
  { px: 40, token: '--jl-space-10', use: 'The side padding of a page.' },
  { px: 48, token: '--jl-space-12', use: 'Between the sections of a page.' },
  { px: 64, token: '--jl-space-16', use: 'Between the bands of a landing page.' },
];

export const RADII: readonly RadiusStep[] = [
  { token: '--jl-radius-xs', use: 'Keycaps, inline code, small inner buttons.' },
  { token: '--jl-radius-sm', use: 'Buttons and fields.' },
  { token: '--jl-radius', use: 'Menus, popovers, alerts, tables, code blocks.' },
  { token: '--jl-radius-lg', use: 'Cards, dialogs, toasts.' },
  { token: '--jl-radius-xl', use: 'The top of a drawer that rises from the bottom.' },
  { token: '--jl-radius-pill', use: 'Badges, chips, switches, avatars.' },
];

export const ELEVATIONS: readonly Elevation[] = [
  {
    level: '0',
    name: 'Flat',
    token: 'border: 1px solid var(--jl-line)',
    use: 'Cards, panels, tables, fields: most of an interface.',
  },
  {
    level: '1',
    name: 'Raised',
    token: '--jl-shadow-sm',
    use: 'A part lifted from its track: the thumb of a segmented control, a step of a flow.',
  },
  { level: '2', name: 'Hint', token: '--jl-shadow', use: 'Tooltips.' },
  {
    level: '3',
    name: 'Floating',
    token: '--jl-shadow-lg',
    use: 'Menus, popovers, lists of options, dialogs, drawers, toasts, the command palette.',
  },
];

export const MOTION_USES: readonly MotionUse[] = [
  { duration: '--jl-fast', how: 'Colour, border and halo.', what: 'Hover, press and focus' },
  { duration: '--jl-fast', how: 'Fade in from 98%, dropping 2px into place.', what: 'Menus, popovers, tooltips' },
  { duration: '--jl-fast', how: 'Fade in from 98%, dropping 6px.', what: 'The command palette' },
  { duration: '--jl-fast', how: 'Slide to the other side.', what: 'The thumb of a switch' },
  { duration: '--jl-slow', how: 'Fade in from 98%, rising 8px.', what: 'Dialogs' },
  { duration: '--jl-slow', how: 'Slide from their edge.', what: 'Drawers and toasts' },
  { duration: '--jl-slow', how: 'Slide to the chosen item.', what: 'Tab and segment indicators' },
  { duration: '--jl-slow', how: 'Height grows with the content.', what: 'Accordion panels' },
  {
    duration: 'endless',
    how: 'Turns or travels until the work is done.',
    what: 'Spinners, unknown progress, skeletons',
  },
];

export const KEY_PATTERNS: readonly KeyPattern[] = [
  { components: 'Button, chip, card, list item', keys: 'Enter or Space presses.' },
  {
    components: 'Tabs, segmented control, radio group, rating',
    keys: 'Arrows move and choose, Home and End jump to the ends.',
  },
  {
    components: 'Menu, combobox, command palette',
    keys: 'Arrows move, Enter chooses, Escape closes and gives the focus back, letters jump.',
  },
  {
    components: 'Dialog, drawer, popover',
    keys: 'Focus moves in and stays inside; Escape closes (unless persistent).',
  },
  {
    components: 'Tree, side navigation',
    keys: 'Up and Down move, Right opens or enters, Left closes or goes to the parent.',
  },
  { components: 'Calendar', keys: 'Arrows by day and week, Page Up and Down by month, Enter chooses.' },
  { components: 'Table', keys: 'Enter or Space on a heading sorts; Space on a row checkbox selects.' },
  {
    components: 'Slider, number input, split view',
    keys: 'Arrows step, Page Up and Down step by ten, Home and End go to the bounds.',
  },
];

export const WRITING_RULES: readonly WritingRule[] = [
  {
    bad: 'OK',
    good: 'Save changes',
    text: 'A button says what happens when it is pressed, with a verb.',
    title: 'Buttons say what they do',
  },
  {
    bad: 'Create New Project',
    good: 'Create a project',
    text: 'Titles, buttons and labels start with a capital and continue in lower case, like a sentence.',
    title: 'Sentence case',
  },
  {
    bad: 'Invalid input.',
    good: 'Enter an email address, like name@example.com.',
    text: 'An error says what is wrong and how to put it right, in the field it is about.',
    title: 'Errors say how to fix them',
  },
  {
    bad: 'Are you sure?',
    good: 'Delete the 24 files of this project? It cannot be undone.',
    text: 'A confirmation names what will happen, and to what, so the answer is a real choice.',
    title: 'Confirmations name the consequence',
  },
  {
    bad: 'No data.',
    good: 'No invoices yet. They show here once you send one.',
    text: 'An empty state says what would be here, and how to get it there.',
    title: 'Empty states say what comes next',
  },
  {
    bad: 'Oops! Something went wrong, sorry!',
    good: 'The file could not be uploaded: it is larger than 10 MB.',
    text: 'Plain and calm: no exclamation marks, no jokes in errors, no apologies that say nothing.',
    title: 'Plain words',
  },
];
