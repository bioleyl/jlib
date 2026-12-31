import type { JlBadge, JlButton, JlMenu, JlTree, TreeItem, TreePage } from '@syware/jlib';
import type { ComponentDoc } from '../../types/docs.types';

const PROJECT: TreeItem[] = [
  {
    children: [
      {
        children: [
          { id: 'src/atoms/jl-button.tsx', label: 'jl-button.tsx' },
          { id: 'src/atoms/jl-icon.tsx', label: 'jl-icon.tsx' },
        ],
        id: 'src/atoms',
        label: 'atoms',
      },
      {
        children: [
          { id: 'src/organisms/jl-dialog.tsx', label: 'jl-dialog.tsx' },
          { id: 'src/organisms/jl-tree.tsx', label: 'jl-tree.tsx' },
        ],
        id: 'src/organisms',
        label: 'organisms',
      },
      { icon: 'code', id: 'src/index.ts', label: 'index.ts' },
    ],
    id: 'src',
    label: 'src',
  },
  { children: [{ id: 'tests/tree.test.ts', label: 'tree.test.ts' }], id: 'tests', label: 'tests' },
  { icon: 'package', id: 'package.json', label: 'package.json' },
  { icon: 'file-text', id: 'README.md', label: 'README.md' },
];

const FOLDERS = ['src', 'src/atoms', 'src/organisms', 'tests'];

// The archive of the loader example: 120 boxes of 3 files, served 25 at a time, each page after a short wait.
const BOXES = 120;
const FILES_PER_BOX = 3;
const PAGE_SIZE = 25;
const LATENCY_MS = 400;

const archivePage = (parent: string | null, offset: number): TreePage => {
  if (parent === null) {
    const count = Math.min(PAGE_SIZE, BOXES - offset);
    const items = Array.from({ length: count }, (_, index) => {
      const box = String(offset + index + 1).padStart(3, '0');
      return { icon: 'package', id: `box-${box}`, label: `Box ${box}`, lazy: true };
    });
    return { items, total: BOXES };
  }
  const items = Array.from({ length: FILES_PER_BOX }, (_, index) => ({
    hint: `${parent}/scan-${index + 1}.tif`,
    id: `${parent}/scan-${index + 1}`,
    label: `scan-${index + 1}.tif`,
  }));
  return { items, total: FILES_PER_BOX };
};

const loadArchive = (parent: string | null, offset: number): Promise<TreePage> =>
  new Promise((resolve) => setTimeout(() => resolve(archivePage(parent, offset)), LATENCY_MS));

export const doc: ComponentDoc = {
  className: 'JlTree',
  description: `Nested items that open and close: files in folders, sections of settings, the parts of a document. Give
the items as nested objects (an item with children, even none, is a folder), the open folders in expanded, and the
selected item in value. Folders get a folder icon that opens with them, and the other items a file icon, unless an
item names its own.

A large tree loads itself instead: give it a loader, a function that answers a page of a level (the roots when the
parent is null) with its items and how many the level has in all. It loads the roots, the children of a lazy folder
when it first opens, and the next page of a level when its "Show 75 more" row is pressed; a level that failed ends
with a row that loads it again. reveal() opens the folders down to an item, loading what it needs on the way, and
selects it: a page calls it with the item in its address. Every text the tree shows can be set, for pages in other
languages.

An item with an href is a link: the address follows it, and a middle click opens it in a new tab. Its row selects it
without firing select, since the page that follows the address shows it.

The keyboard follows the tree pattern: Up and Down move, Right opens a folder then enters it, Left closes it or goes
to the parent, Home and End jump to the first and last items, Enter or Space selects (or follows the link, or loads
the next page). A press on a row selects it and opens or closes a folder; a press on the chevron only opens or
closes. Tab enters and leaves the tree as one stop.

Every press on an item fires press first, with the item, the button and the browser's event: a page that shows its
own menu on a right click, or keeps an item from being chosen, cancels that event.

With multiple, the tree holds several items, in selection, in tree order: a Ctrl press (Cmd on a Mac) adds an item
or takes it away, a Shift press takes the items that show from value (the anchor, which a plain or Ctrl press
moves) to the item, in place of the last range, and Ctrl+A every item that shows. On the keyboard, Shift with an
arrow extends the range and Ctrl+Space adds or takes away the focused item. Any other key held with Alt, Ctrl or Cmd
is left to the page. A press with Ctrl or Shift leaves a folder as it is. selection fires when the selection changes;
select only for a plain press, the item alone.

One item holds the Tab stop: focused names it, and a page sets it to move it there. The focused event tells the page
when the focus moves to another item, with the arrows, a press or Tab.

A row's line is made of parts: an icon, whose colour an iconTone gives, a code in monospace before the label, the
label, a secondary text after it (a date, a path), which gives way first when the row is narrow, and the count at
its end. A page that needs another line draws it itself: itemContent answers what a row shows after its chevron, or
null to keep the item's own parts. The page marks rows apart from the selection, a cut for instance: marked lists
them, drawn with a dashed outline, a faded icon and muted text.`,
  events: [
    {
      description: 'An item was chosen alone, by a plain press or Enter: its id. A link does not fire it.',
      detail: 'string',
      name: 'select',
    },
    {
      description:
        'The selection changed: the ids it holds, in tree order (the order the items have, whatever order they were chosen in).',
      detail: 'string[]',
      name: 'selection',
    },
    {
      description:
        'The focus moved to another item, with the arrows, a press or Tab: its id. Not fired for the row that loads the next page.',
      detail: 'string',
      name: 'focused',
    },
    { description: 'A folder opened or closed.', detail: '{ id: string; open: boolean }', name: 'toggle' },
    {
      description:
        "An item was pressed, before the tree acts on it: its id, the item, the button ('main' for a click, Enter or Space, 'auxiliary' for a middle click, 'secondary' for a right click, the keyboard's menu key or a long press) and the browser's event: a pointer's, which says where it is, or the keyboard's for Enter and Space. Cancel that event (event.preventDefault()) to refuse the press: the item is not selected, its folder stays as it is, a link is not followed, and the browser's menu stays away. A folder's chevron fires none.",
      detail:
        "{ id: string; item: TreeItem; button: 'main' | 'auxiliary' | 'secondary'; event: MouseEvent | KeyboardEvent }",
      name: 'press',
    },
  ],
  examples: [
    {
      description:
        'A project beside the file it shows. Click a file, or use the arrows once the tree has the focus.',
      html: `
        <div class="row" style="align-items: start">
          <jl-tree class="files" label="Project files" value="src/organisms/jl-tree.tsx"
            expanded='["src","src/organisms"]' style="width: 260px"></jl-tree>
          <div class="stack">
            <strong class="file-name">jl-tree.tsx</strong>
            <span class="muted file-path">src/organisms/jl-tree.tsx</span>
          </div>
        </div>`,
      script: `
        const tree = root.querySelector('jl-tree.files');
        tree.items.set(project);
        tree.events.register('select', (id) => {
          root.querySelector('.file-name').textContent = id.split('/').at(-1);
          root.querySelector('.file-path').textContent = id;
        });`,
      setup: (root) => {
        const tree = root.querySelector<JlTree>('jl-tree.files');
        const name = root.querySelector('.file-name');
        const path = root.querySelector('.file-path');
        tree?.items.set(PROJECT);
        tree?.events.register('select', (id) => {
          if (name !== null && path !== null) {
            name.textContent = id.split('/').at(-1) ?? id;
            path.textContent = id;
          }
        });
      },
      title: 'Project files',
    },
    {
      description: 'Items with their own icons: settings sections.',
      html: `
        <jl-tree class="narrow" label="Settings" value="profile" expanded='["account"]'
          items='[{"id":"account","label":"Account","icon":"user","children":[{"id":"profile","label":"Profile","icon":"pencil"},{"id":"security","label":"Security","icon":"shield-check"},{"id":"sessions","label":"Sessions","icon":"monitor"}]},{"id":"workspace","label":"Workspace","icon":"layers","children":[{"id":"members","label":"Members","icon":"users"},{"id":"billing","label":"Billing","icon":"credit-card"}]},{"id":"notifications","label":"Notifications","icon":"bell"}]'></jl-tree>`,
      title: 'With icons',
    },
    {
      description:
        "The parts of a line: an icon with a colour, a code before the label, a secondary text after it, the count at its end. marked shows the page's mark on a row, a cut.",
      html: `
        <jl-tree class="narrow" label="Invoices" expanded='["sent"]' marked='["inv-1042"]'
          items='[{"id":"sent","label":"Sent","icon":"folder","iconTone":"accent","badge":2,"children":[{"id":"inv-1041","label":"Acme Corp","code":"1041","icon":"file-text","iconTone":"ok","secondary":"12 Mar 2026","badge":3},{"id":"inv-1042","label":"Globex","code":"1042","icon":"file-text","iconTone":"warn","secondary":"9 Mar 2026"}]}]'></jl-tree>`,
      title: 'The parts of a line',
    },
    {
      description:
        'multiple: Ctrl-click (Cmd) adds an item or takes it away, Shift-click takes the range from the last item chosen, Ctrl+A takes them all. selection fires with the ids, in tree order; Cut marks them.',
      html: `
        <div class="stack narrow">
          <jl-tree class="multi" label="Messages" multiple value="m2"
            items='[{"id":"m1","label":"Welcome aboard","secondary":"9:12"},{"id":"m2","label":"Design review","secondary":"10:05"},{"id":"m3","label":"Sprint notes","secondary":"11:40"},{"id":"m4","label":"Release plan","secondary":"13:02"}]'></jl-tree>
          <div class="row">
            <jl-button class="cut" size="sm" label="Cut"></jl-button>
            <span class="muted chosen" aria-live="polite">1 item held: m2</span>
          </div>
        </div>`,
      script: `
        const tree = root.querySelector('jl-tree.multi');
        const told = root.querySelector('.chosen');
        tree.events.register('selection', (ids) => {
          told.textContent = ids.length + ' item' + (ids.length === 1 ? '' : 's') + ' held: ' + ids.join(', ');
        });
        root.querySelector('.cut').events.register('press', () => tree.marked.set(tree.selection.get()));`,
      setup: (root) => {
        const tree = root.querySelector<JlTree>('jl-tree.multi');
        const told = root.querySelector('.chosen');
        if (tree === null || told === null) {
          return;
        }
        tree.events.register('selection', (ids) => {
          told.textContent = `${ids.length} item${ids.length === 1 ? '' : 's'} held: ${ids.join(', ')}`;
        });
        root
          .querySelector<JlButton>('.cut')
          ?.events.register('press', () => tree.marked.set(tree.selection.get()));
      },
      title: 'Several items at once',
    },
    {
      description: 'expanded set from code: open or close every folder at once.',
      html: `
        <div class="stack narrow">
          <div class="row">
            <jl-button class="expand-all" size="sm" icon="chevrons-up-down" label="Expand all"></jl-button>
            <jl-button class="collapse-all" size="sm" label="Collapse all"></jl-button>
          </div>
          <jl-tree class="all" label="Project"></jl-tree>
        </div>`,
      script: `
        const tree = root.querySelector('jl-tree.all');
        tree.items.set(project);
        root.querySelector('.expand-all').events.register('press', () =>
          tree.expanded.set(['src', 'src/atoms', 'src/organisms', 'tests'])
        );
        root.querySelector('.collapse-all').events.register('press', () => tree.expanded.set([]));`,
      setup: (root) => {
        const tree = root.querySelector<JlTree>('jl-tree.all');
        tree?.items.set(PROJECT);
        root.querySelector<JlButton>('.expand-all')?.events.register('press', () => tree?.expanded.set(FOLDERS));
        root.querySelector<JlButton>('.collapse-all')?.events.register('press', () => tree?.expanded.set([]));
      },
      title: 'Opened from code',
    },
    {
      description:
        'A loader: 120 boxes come 25 at a time, and each box loads its files when it opens. reveal() finds box 087, loading the pages before it.',
      html: `
        <div class="stack narrow">
          <div class="row">
            <jl-button class="reveal" size="sm" icon="search" label="Show box 087"></jl-button>
            <jl-button class="reload" size="sm" label="Reload"></jl-button>
          </div>
          <jl-tree class="archive" label="Archive" empty-text="The archive holds no box yet."
            style="max-height: 320px; overflow: auto"></jl-tree>
        </div>`,
      script: `
        const tree = root.querySelector('jl-tree.archive');
        // A page of a level: the roots when parent is null. A lazy folder loads its children when it opens.
        tree.loader = async (parent, offset) => {
          const answer = await fetch(\`/api/boxes?parent=\${parent ?? ''}&offset=\${offset}\`);
          return answer.json(); // { items: [{ id, label, icon: 'package', lazy: true }], total: 120 }
        };
        root.querySelector('.reveal').events.register('press', () =>
          tree.reveal(['box-087', 'box-087/scan-2'])
        );
        root.querySelector('.reload').events.register('press', () => tree.reload());`,
      setup: (root) => {
        const tree = root.querySelector<JlTree>('jl-tree.archive');
        if (tree) {
          tree.loader = loadArchive;
        }
        root
          .querySelector<JlButton>('.reveal')
          ?.events.register('press', () => void tree?.reveal(['box-087', 'box-087/scan-2']));
        root.querySelector<JlButton>('.reload')?.events.register('press', () => void tree?.reload());
      },
      title: 'Loaded a page at a time',
    },
    {
      description: 'Items with an href are links: the address follows them, and a middle click opens a new tab.',
      html: `
        <jl-tree class="narrow" label="Documents" expanded='["reports"]'
          items='[{"id":"reports","label":"Reports","children":[{"id":"q3","label":"Q3 report.pdf","href":"#q3","hint":"Reports/Q3 report.pdf"},{"id":"q4","label":"Q4 report.pdf","href":"#q4","hint":"Reports/Q4 report.pdf"}]}]'></jl-tree>`,
      title: 'Links',
    },
    {
      description:
        "itemContent: the page draws the line itself, after the chevron, a status badge here. Null keeps the parts of an item. Set it again to draw the rows again. The line lives in the tree's shadow root, out of reach of the page's styles: draw it with jl-* components, or style it inline. It is for showing: a button in it would not work with the keyboard, whose keys are the tree's.",
      html: `
        <jl-tree class="narrow own" label="Servers" expanded='["eu"]'
          items='[{"id":"eu","label":"Europe","badge":2,"children":[{"id":"zrh","label":"Zurich"},{"id":"par","label":"Paris"}]}]'></jl-tree>`,
      script: `
        const tree = root.querySelector('jl-tree.own');
        const down = new Set(['par']);
        tree.itemContent = (item) => {
          if (item.children) {
            return null; // its own icon, label and badge
          }
          const line = document.createElement('span');
          const status = document.createElement('jl-badge');
          status.tone.set(down.has(item.id) ? 'danger' : 'ok');
          status.label.set(down.has(item.id) ? 'Down' : 'Up');
          line.append(item.label, ' ', status);
          return line;
        };`,
      setup: (root) => {
        const tree = root.querySelector<JlTree>('jl-tree.own');
        const down = new Set(['par']);
        if (tree === null) {
          return;
        }
        tree.itemContent = (item) => {
          if (item.children) {
            return null;
          }
          const line = document.createElement('span');
          const status = document.createElement('jl-badge') as JlBadge;
          status.tone.set(down.has(item.id) ? 'danger' : 'ok');
          status.label.set(down.has(item.id) ? 'Down' : 'Up');
          line.append(item.label, ' ', status);
          return line;
        };
      },
      title: 'A line of the page’s own',
    },
    {
      description:
        "press says which item was pressed and with which button, before the tree acts on it. A right click, the keyboard's menu key or a long press asks for the item's menu: cancel the event and open a jl-menu where the pointer is, with showAt. A press the page refuses selects nothing: here the archive cannot be chosen.",
      html: `
        <div class="stack">
          <jl-tree class="narrow pressed" label="Mailboxes" expanded='["inbox"]'
            items='[{"id":"inbox","label":"Inbox","children":[{"id":"todo","label":"To do"},{"id":"waiting","label":"Waiting"}]},{"id":"archive","label":"Archive"}]'></jl-tree>
          <jl-menu class="item-menu" label="Mailbox actions"
            items='[{"value":"rename","label":"Rename","icon":"pencil"},{"value":"empty","label":"Empty","icon":"trash","danger":true}]'></jl-menu>
          <span class="muted pressed-item" aria-live="polite">Press an item, with either button.</span>
        </div>`,
      script: `
        const tree = root.querySelector('jl-tree.pressed');
        const menu = root.querySelector('jl-menu.item-menu');
        tree.events.register('press', ({ button, event, item }) => {
          if (button === 'secondary') {
            event.preventDefault(); // the browser's menu stays away
            menu.showAt(event.clientX, event.clientY);
            return;
          }
          if (item.id === 'archive') {
            event.preventDefault(); // not selected
          }
        });`,
      setup: (root) => {
        const tree = root.querySelector<JlTree>('jl-tree.pressed');
        const menu = root.querySelector<JlMenu>('jl-menu.item-menu');
        const told = root.querySelector('.pressed-item');
        const say = (text: string): void => {
          if (told !== null) {
            told.textContent = text;
          }
        };
        // The mailbox whose menu shows: the action chosen is for it.
        const pressed = { label: '' };
        tree?.events.register('press', ({ button, event, item }) => {
          pressed.label = item.label;
          // The archive cannot be chosen; the secondary button opens the page's own menu, not the browser's.
          if (button === 'secondary' || item.id === 'archive') {
            event.preventDefault();
          }
          if (button === 'secondary') {
            menu?.showAt(event.clientX, event.clientY);
          }
          say(`${item.label}: the ${button} button${event.defaultPrevented ? ', refused' : ''}`);
        });
        menu?.events.register('select', (action) => say(`${pressed.label}: ${action}`));
      },
      title: 'A press on an item',
    },
  ],
  job: 'data',
  keywords: 'files, folders, hierarchy, nested, explorer',
  level: 'organism',
  methods: [
    {
      description: 'Opens or closes a folder, and emits toggle. A lazy folder loads its first page when it opens.',
      name: 'toggle',
      signature: 'toggle(id: string, open: boolean): void',
    },
    {
      description:
        'Opens the folders from the root down to the last id of the path, loading their levels and pages as needed, then selects it without firing select. False when an id is not where the path says.',
      name: 'reveal',
      signature: 'reveal(path: string[]): Promise<boolean>',
    },
    {
      description: 'Forgets what the loader gave and loads the roots again.',
      name: 'reload',
      signature: 'reload(): Promise<void>',
    },
  ],
  name: 'Tree',
  playground: {
    attributes: {
      expanded: '["src"]',
      items:
        '[{"id":"src","label":"src","children":[{"id":"main","label":"main.ts"},{"id":"lib","label":"lib","children":[{"id":"dates","label":"dates.ts"}]}]},{"id":"readme","label":"README.md"}]',
      label: 'Files',
      value: 'main',
    },
    width: 300,
  },
  props: [
    {
      attribute: 'items',
      control: { kind: 'json' },
      default: '[]',
      description:
        'The items: id, label, and optionally icon, iconTone (the icon colour: neutral, accent, ok, warn, danger, info), code (a short code in monospace before the label), children (which makes a folder), lazy (a folder the loader fills when it opens), href (a link), hint (a tooltip), secondary (a muted text after the label, a date, a path) and badge (a count at the row end). With a loader, the tree fills them itself.',
      name: 'items',
      type: 'TreeItem[]',
    },
    {
      attribute: 'expanded',
      control: { kind: 'json' },
      default: '[]',
      description: 'The ids of the open folders.',
      name: 'expanded',
      type: 'string[]',
    },
    {
      attribute: 'multiple',
      control: { kind: 'boolean' },
      default: 'false',
      description:
        'Whether the tree holds several items: a Ctrl press adds or takes away, a Shift press takes a range, Ctrl+A takes every item that shows. One at a time without it.',
      name: 'multiple',
      type: 'boolean',
    },
    {
      attribute: 'value',
      control: { kind: 'text' },
      default: "''",
      description:
        'The selected item: the one a press chose last, which a Shift press counts from. Set from outside, an id the selection does not hold is selected alone; emptied, it clears the selection.',
      name: 'value',
      type: 'string',
    },
    {
      attribute: 'selection',
      control: { kind: 'json' },
      default: '[]',
      description: 'The ids the selection holds, in tree order: value alone, or several with multiple.',
      name: 'selection',
      type: 'string[]',
    },
    {
      attribute: 'marked',
      control: { kind: 'json' },
      default: '[]',
      description:
        'The ids of the rows the page marks, a cut for instance: a dashed outline, a faded icon and muted text, apart from the selection.',
      name: 'marked',
      type: 'string[]',
    },
    {
      attribute: 'focused',
      control: { kind: 'text' },
      default: "''",
      description:
        'The item that holds the Tab stop, and the focus while the tree has it; set it to move it there. Empty: the selected item, else the first.',
      name: 'focused',
      type: 'string',
    },
    {
      attribute: 'label',
      control: { kind: 'text' },
      default: "''",
      description: 'The name of the tree for screen readers.',
      name: 'label',
      type: 'string',
    },
    {
      default: 'null',
      description:
        'Loads a page of a level: (parent, offset) => Promise<{ items, total }>, the roots when parent is null. Setting it loads the roots.',
      name: 'loader',
      type: 'TreeLoader | null',
    },
    {
      default: 'null',
      description:
        'Draws what the row of an item shows after its chevron, in place of its icon, code, label, secondary text and badge: (item) => Node | null, null keeping those. Its text names the item for screen readers. One line, cut when the row is narrow, for showing only (no button or field in it). Setting it draws the rows again.',
      name: 'itemContent',
      type: 'TreeItemContent | null',
    },
    {
      attribute: 'empty-text',
      control: { kind: 'text' },
      default: "''",
      description: 'What an empty tree says; nothing by default.',
      name: 'emptyText',
      type: 'string',
    },
    {
      attribute: 'loading-text',
      default: "''",
      description: "Said while a page loads. Empty: jlib's own text, in the language shown.",
      name: 'loadingText',
      type: 'string',
    },
    {
      attribute: 'more-text',
      default: "''",
      description:
        "The row that loads the next page of a level; {count} is how many items are left. Empty: jlib's own text, in the language shown.",
      name: 'moreText',
      type: 'string',
    },
    {
      attribute: 'error-text',
      default: "''",
      description:
        "Said where a page could not be loaded; the row's tooltip holds the error. Empty: jlib's own text, in the language shown.",
      name: 'errorText',
      type: 'string',
    },
    {
      attribute: 'retry-label',
      default: "''",
      description:
        "The action at the end of that row, which loads the page again. Empty: jlib's own text, in the language shown.",
      name: 'retryLabel',
      type: 'string',
    },
  ],
  styling: [
    { description: 'The tree element.', name: 'base' },
    { description: 'The indent of each level: 16px.', name: '--indent' },
    { description: 'The height of a row: 30px.', name: '--row-height' },
  ],
  summary:
    'Nested items that open and close, as files in folders, with the keyboard of a tree; loaded a page at a time for large ones.',
  tag: 'jl-tree',
};
