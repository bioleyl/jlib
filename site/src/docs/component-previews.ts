// A small picture of each component, for its card in the list of components: the component itself, or, for what opens
// over a page or lays one out, a sketch of where it goes. The module loads with every component it writes, once the
// list shows. The cards hold them inert: they are to look at.

/** How a box of a sketch is drawn: the page's own parts, the part the component is, and lines of text. */
type SketchKind = 'part' | 'self' | 'text';

/** A box of a sketch: its left, top, width and height in percent, and what it is. */
type SketchBox = readonly [left: number, top: number, width: number, height: number, kind: SketchKind];

const sketch = (...boxes: SketchBox[]): string =>
  `<span class="sketch">${boxes
    .map(
      ([left, top, width, height, kind]) =>
        `<span class="${kind}" style="left: ${left}%; top: ${top}%; width: ${width}%; height: ${height}%"></span>`
    )
    .join('')}</span>`;

const OPTIONS = `options='[{"label":"Day","value":"day"},{"label":"Week","value":"week"}]' value="week"`;
const COLUMNS = `columns='[{"key":"article","label":"Article"},{"key":"stock","label":"Stock","align":"end"}]'`;
const ROWS = `rows='[{"article":"Espresso cups","stock":48},{"article":"Filter paper","stock":12}]'`;

/** By the slug of the component: `button` for `jl-button`. */
export const COMPONENT_PREVIEWS: Record<string, string> = {
  accordion:
    '<jl-accordion class="wide"><jl-accordion-item heading="Delivery"></jl-accordion-item><jl-accordion-item heading="Returns"></jl-accordion-item></jl-accordion>',
  'accordion-item':
    '<jl-accordion-item class="wide" heading="Delivery" open><span class="note-text">Two to four days.</span></jl-accordion-item>',
  'account-button': '<jl-account-button name="Ada Lovelace" description="Owner"></jl-account-button>',
  alert: '<jl-alert class="wide" tone="ok" heading="Order sent"></jl-alert>',
  'app-icon': '<jl-app-icon icon="rocket"></jl-app-icon><jl-app-icon icon="package"></jl-app-icon>',
  'app-shell': sketch(
    [0, 0, 100, 18, 'self'],
    [0, 18, 26, 82, 'self'],
    [34, 32, 40, 8, 'text'],
    [34, 48, 56, 8, 'text']
  ),
  'auth-layout': sketch(
    [0, 0, 42, 100, 'self'],
    [54, 26, 34, 10, 'text'],
    [54, 44, 34, 12, 'part'],
    [54, 64, 34, 12, 'self']
  ),
  avatar: '<jl-avatar name="Ada Lovelace"></jl-avatar><jl-avatar name="Alan Turing"></jl-avatar>',
  'avatar-group':
    '<jl-avatar-group items=\'[{"name":"Ada Lovelace"},{"name":"Alan Turing"},{"name":"Grace Hopper"}]\'></jl-avatar-group>',
  badge:
    '<jl-badge label="Paid" tone="ok" dot></jl-badge><jl-badge label="Late" tone="danger" dot></jl-badge><jl-badge label="Draft"></jl-badge>',
  breadcrumb: '<jl-breadcrumb items=\'[{"label":"Orders","href":"#"},{"label":"Order 1042"}]\'></jl-breadcrumb>',
  button: '<jl-button variant="primary" label="Save"></jl-button><jl-button label="Cancel"></jl-button>',
  calendar: '<jl-calendar value="2026-03-12"></jl-calendar>',
  card: '<jl-card><strong>Order 1042</strong><br><span class="note-text">3 articles</span></jl-card>',
  checkbox: '<jl-checkbox label="Remember me" checked></jl-checkbox>',
  chip: '<jl-chip label="In stock" selected></jl-chip><jl-chip label="Sold out"></jl-chip>',
  'chip-group':
    '<jl-chip-group class="wide" label="Status" value="open" options=\'[{"label":"Open","value":"open"},{"label":"Sent","value":"sent"},{"label":"Paid","value":"paid"}]\'></jl-chip-group>',
  'code-block': '<jl-code-block class="wide" language="ts" code="const total = 42;"></jl-code-block>',
  combobox:
    '<jl-combobox class="wide" label="Country" placeholder="Find a country" options=\'[{"label":"Switzerland","value":"ch"}]\'></jl-combobox>',
  'command-palette': sketch(
    [16, 10, 68, 80, 'part'],
    [22, 18, 40, 9, 'text'],
    [16, 34, 68, 18, 'self'],
    [22, 60, 46, 8, 'text'],
    [22, 74, 34, 8, 'text']
  ),
  confirm: sketch(
    [18, 18, 64, 64, 'part'],
    [25, 28, 44, 9, 'text'],
    [25, 44, 34, 7, 'text'],
    [36, 62, 18, 12, 'part'],
    [57, 62, 18, 12, 'self']
  ),
  'copy-button': '<jl-copy-button value="ORD-1042" label="Copy the number"></jl-copy-button>',
  'date-picker': '<jl-date-picker class="wide" label="Date" value="2026-03-12"></jl-date-picker>',
  dialog: sketch([0, 0, 100, 100, 'text'], [18, 14, 64, 72, 'self']),
  divider: '<jl-divider class="wide" label="or"></jl-divider>',
  drawer: sketch([8, 16, 36, 9, 'text'], [8, 34, 44, 9, 'text'], [8, 52, 40, 9, 'text'], [62, 0, 38, 100, 'self']),
  empty: '<jl-empty icon="inbox" heading="No orders yet"></jl-empty>',
  facts:
    '<jl-facts class="wide" orientation="horizontal" items=\'[{"label":"Customer","value":"Acme"},{"label":"Total","value":"CHF 120"}]\'></jl-facts>',
  field: '<jl-field class="wide" label="Email"><jl-input type="email"></jl-input></jl-field>',
  'file-drop': '<jl-file-drop class="wide" text="Drop the invoice here" size="sm"></jl-file-drop>',
  flow: sketch(
    [4, 36, 24, 28, 'part'],
    [28, 49, 14, 2, 'self'],
    [42, 36, 24, 28, 'self'],
    [66, 49, 10, 2, 'self'],
    [76, 36, 24, 28, 'part']
  ),
  icon: '<jl-icon name="house" size="22"></jl-icon><jl-icon name="search" size="22"></jl-icon><jl-icon name="bell" size="22"></jl-icon><jl-icon name="settings" size="22"></jl-icon>',
  input: '<jl-input class="wide" label="City" value="Lausanne"></jl-input>',
  'input-list': '<jl-input-list class="wide" label="Emails" values=\'["ada@acme.dev"]\'></jl-input-list>',
  kbd: '<jl-kbd keys="mod+k"></jl-kbd><jl-kbd keys="Escape"></jl-kbd>',
  link: '<jl-link href="#" label="Read the guide"></jl-link>',
  'list-item':
    '<jl-list-item class="wide" heading="Order 1042" description="Acme, 3 articles" icon="package"></jl-list-item>',
  'load-more': '<jl-load-more class="wide" shown="20" total="48"></jl-load-more>',
  'load-state': sketch([6, 14, 88, 12, 'self'], [6, 36, 70, 12, 'self'], [6, 58, 80, 12, 'self']),
  'loading-bar': sketch(
    [0, 0, 58, 5, 'self'],
    [10, 28, 44, 9, 'text'],
    [10, 48, 70, 9, 'text'],
    [10, 68, 60, 9, 'text']
  ),
  menu: sketch(
    [10, 6, 34, 16, 'part'],
    [10, 28, 60, 66, 'part'],
    [16, 36, 38, 8, 'text'],
    [10, 50, 60, 18, 'self'],
    [16, 78, 30, 8, 'text']
  ),
  'multi-combobox':
    '<jl-multi-combobox class="wide" label="Team" value=\'["ada"]\' options=\'[{"label":"Ada","value":"ada"},{"label":"Alan","value":"alan"}]\'></jl-multi-combobox>',
  navbar: sketch([0, 0, 100, 24, 'self'], [6, 42, 50, 9, 'text'], [6, 60, 70, 9, 'text']),
  'number-input': '<jl-number-input class="wide" label="Quantity" value="3"></jl-number-input>',
  outline: sketch(
    [6, 14, 54, 9, 'text'],
    [6, 34, 44, 9, 'text'],
    [6, 54, 54, 9, 'text'],
    [74, 14, 2, 72, 'part'],
    [74, 32, 22, 12, 'self']
  ),
  page: sketch(
    [12, 0, 76, 100, 'self'],
    [20, 16, 40, 10, 'text'],
    [20, 38, 60, 8, 'text'],
    [20, 54, 52, 8, 'text']
  ),
  'page-header': sketch([4, 24, 46, 16, 'self'], [4, 50, 60, 8, 'text'], [74, 24, 22, 18, 'self']),
  'page-outlet': sketch(
    [0, 0, 100, 5, 'self'],
    [8, 18, 84, 70, 'part'],
    [16, 32, 40, 9, 'text'],
    [16, 52, 60, 9, 'text']
  ),
  pagination: '<jl-pagination page="2" pages="5" compact></jl-pagination>',
  popover: sketch([10, 6, 34, 16, 'part'], [10, 30, 70, 62, 'self']),
  progress: '<jl-progress class="wide" value="64" label="Uploading"></jl-progress>',
  'progress-ring': '<jl-progress-ring value="72" label="Storage"></jl-progress-ring>',
  'radio-group':
    '<jl-radio-group label="Plan" value="team" options=\'[{"label":"Solo","value":"solo"},{"label":"Team","value":"team"}]\'></jl-radio-group>',
  rating: '<jl-rating value="4" label="Rating"></jl-rating>',
  search: '<jl-search class="wide" label="Search" placeholder="Search orders"></jl-search>',
  'search-button': '<jl-search-button label="Search"></jl-search-button>',
  segmented: `<jl-segmented label="Period" ${OPTIONS}></jl-segmented>`,
  select: '<jl-select label="Role" value="owner" options=\'[{"label":"Owner","value":"owner"}]\'></jl-select>',
  'side-nav': sketch(
    [0, 0, 34, 100, 'part'],
    [4, 12, 22, 8, 'text'],
    [2, 28, 30, 16, 'self'],
    [4, 54, 24, 8, 'text'],
    [4, 72, 20, 8, 'text']
  ),
  skeleton: '<jl-skeleton class="wide" shape="text" lines="3"></jl-skeleton>',
  slider: '<jl-slider class="wide" value="40" label="Volume"></jl-slider>',
  spinner: '<jl-spinner></jl-spinner>',
  'split-view': sketch(
    [0, 0, 38, 100, 'part'],
    [40, 0, 60, 100, 'self'],
    [6, 16, 24, 8, 'text'],
    [6, 34, 20, 8, 'text']
  ),
  stack: sketch([14, 6, 72, 22, 'self'], [14, 39, 72, 22, 'self'], [14, 72, 72, 22, 'self']),
  stat: '<jl-stat label="Orders today" value="128"></jl-stat>',
  steps: '<jl-steps current="1" items=\'[{"label":"Cart"},{"label":"Pay"},{"label":"Done"}]\'></jl-steps>',
  switch: '<jl-switch label="Notifications" checked></jl-switch>',
  'tab-bar': sketch(
    [24, 0, 52, 100, 'part'],
    [24, 78, 52, 22, 'self'],
    [32, 16, 30, 8, 'text'],
    [32, 34, 36, 8, 'text']
  ),
  'tab-panel': sketch([6, 6, 24, 14, 'text'], [34, 6, 24, 14, 'text'], [6, 30, 88, 64, 'self']),
  'tab-strip': sketch(
    [0, 8, 30, 22, 'part'],
    [32, 8, 34, 22, 'self'],
    [68, 8, 30, 22, 'part'],
    [0, 30, 100, 64, 'part']
  ),
  table: `<jl-table class="wide" label="Stock" ${COLUMNS} ${ROWS}></jl-table>`,
  tabs: '<jl-tabs class="wide" label="Order" value="lines"><jl-tab-panel name="lines" label="Lines"></jl-tab-panel><jl-tab-panel name="history" label="History"></jl-tab-panel></jl-tabs>',
  'tag-input': '<jl-tag-input class="wide" label="Tags" value=\'["fragile","gift"]\'></jl-tag-input>',
  textarea: '<jl-textarea class="wide" label="Note" value="Ring twice." rows="2"></jl-textarea>',
  timeline:
    '<jl-timeline class="wide" items=\'[{"title":"Order sent","time":"10:24"},{"title":"Order paid","time":"09:58"}]\'></jl-timeline>',
  toast: sketch([10, 14, 50, 9, 'text'], [10, 32, 40, 9, 'text'], [46, 66, 50, 24, 'self']),
  toaster: sketch([10, 14, 40, 9, 'text'], [46, 36, 50, 24, 'self'], [46, 68, 50, 24, 'self']),
  tooltip: sketch([32, 16, 36, 24, 'self'], [22, 54, 56, 26, 'part']),
  tree: '<jl-tree class="wide" label="Files" items=\'[{"id":"docs","label":"Documents","icon":"folder"},{"id":"plan","label":"plan.md","icon":"file-text"}]\'></jl-tree>',
};
