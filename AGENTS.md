# jlib: notes for working on the code

jlib is a component library on Jadis (`@jadis/core` 1.10) and native Web Components, in atomic design, with a static
documentation site that shows and tests every component.

## Layout

- `src/`: the library. `atoms/` (one element: button, icon, input…), `molecules/` (a few atoms with one job: field,
  search, menu…), `organisms/` (a section with behaviour: dialog, data table, command palette…), `templates/`
  (layouts with slots). Pure helpers in `lib/` (tested in `tests/`), shared types in `types/`, shared CSS in
  `styles/`, the base classes in `base/`.
- `src/index.ts` and `src/all.ts` are **generated** by `npm run generate` from the component folders: never edit
  them by hand; run the script after adding a component.
- `site/`: the documentation site (Vite root `site/`, built with Jadis and jlib itself), on GitHub Pages under
  `/jlib/`. History routes: links use `pageHref('/route')`, files of `site/public` use `assetHref('file')` (never
  relative paths: the page's address has folders). The router follows clicks on links to the site's routes itself
  (`links: true`, shadow roots included; navigate in code with `router.gotoPath`, follow changes on `router.bus`);
  `services/navigation` only holds the links to `#` (the examples' placeholders), which it would show again.
  The build writes a copy of `index.html` for every route and a `404.html`. Pages show through a `jl-page-outlet`
  (`main.ts`): the current one stays until the next has its data. The outlet runs along the top of the content,
  under the header (`--line-top`), so the room around a page is the page's (`jl-page-outlet > *` in global.css). A component's page is made from
  `site/src/docs/components/<tag>.doc.ts`, loaded when the page opens (`import.meta.glob`, no registry to edit);
  the navigation, the search and the lists read `site/src/generated/components.json`, which `npm run generate`
  writes from the doc pages, so run it after adding one or changing a name, a summary, a `job` or its `keywords`. They
  are sorted by **job** (what a person comes to do: `JOBS` in `docs/registry.ts`), not by atomic level: the navigation's
  groups fold, and the list draws a picture of each (`docs/component-previews.ts`: add one for a new component). The same goes for the pattern
  pages (`patterns.json`). The design system's pages load when one opens too: the router takes classes, so
  `lazyPage()` stands for each in `router.ts`; their nav list is `docs/design-pages.ts`, apart from the data they
  draw (`docs/design.ts`). The **Forms** section (`/forms`, `/forms/errors`…) is written as the pattern pages are: its list in
  `docs/form-pages.ts`, a page's text in `docs/forms/<slug>.ts`, and its live forms in `docs/forms/demos/`: each a Jadis component as an app
  would write it (never a function that takes a form), which runs in the page and which the page shows with `?raw`. The site does not load every component: each of its modules gets a `define()` of the
  classes of the jl-* tags it writes (`scripts/define-written-tags.ts`), so a component comes with the page that
  shows it. Write a tag whole (`<jl-table`, `'jl-button'`): one put together in code (`'jl-' + name`) is not seen,
  and the e2e suite fails on the undefined tag.
  The search (Ctrl K, `services/search.ts`) reads `site/src/generated/search.json`, made by `scripts/search-index.mjs`
  from the titles, props and texts of the pages and loaded on the first keystroke; the navigation's filter and it share
  `goesBy` (`lib/page-search.ts`), so a page answers to the same `keywords` in both. An address of no page, component
  or pattern shows `lib/missing-page.tsx`, with the closest names. A page opened from another puts the focus on its
  `h1` (`focusTitle`, `services/anchors.tsx`).
  Every `h2` and `h3` of a page gets a name and a `#` link once the page shows (`services/anchors.tsx`): a subtitle's
  name starts with its title's (`/components/table#api-events`, `/changelog#0-16-0-added`). Once a page has them, `placesBus` (same
  module) gives its titles and subtitles in order (not a subtitle marked `data-outline="off"`, as the changelog's);
  the shell hands them to `site-toc`, the page's outline: on the right from 1280px wide, a bar "On this page" that opens
  below that (its height is `--site-places`, the header's `--site-top`, both in global.css), hidden on a page without
  titles. It lights the title being read. Its reading line is where a
  link brings a title (html's `scroll-padding-top` plus a title's `scroll-margin-top`), read from the styles: a
  followed link lights its own entry. Any link to `#<place>` is followed there, a title's `#` and the outline's alike. A title's `textContent`
  ends with that link's mark: read its first text node. An example's own headings (`.example-root`, a pattern's
  `.preview-area`, the playground) are left alone.
  The **Changelog** page (`/changelog`) draws `CHANGELOG.md` as it is (`lib/changelog.ts`): headings, paragraphs
  and `- ` lists (a line indented under an item continues it), with `code`, **strong** and [links]; no other
  Markdown.
- `plugins/`: the skills for coding agents working on apps built on jlib, one per Claude Code plugin (the repository
  is their marketplace, `.claude-plugin/marketplace.json`, which skills.sh reads too; `install-skill.sh` installs them
  in any agent's folder; the site's `/vibe-coding` page tells people about the three ways).
  `jlib-official/skills/jlib-official/` is how any app uses jlib: a change to what apps do with it (a component apps
  should reach for, an API, a trap) updates its `SKILL.md` or the reference of the topic too.
  `syware-ux/skills/syware-ux/` is how SyWare's apps apply the UX patterns: a pattern that changes updates it too.
  Written as Jadis's `jadis-official` is: a short `SKILL.md` (the model, a complete example, named rules, where to look,
  a self-check), and references opened on demand. `jlib-official` depends on `jadis-official` (marketplace `jadis`,
  allowed in `allowCrossMarketplaceDependenciesOn`), `syware-ux` on `jlib-official`. Generated by `npm run generate`
  from the doc and pattern pages, loaded whole in Node (`scripts/doc-modules.mjs`, `scripts/skill-references.mjs`):
  `references/components.md` and `references/components/<tag>.md`, `references/patterns.md` and
  `references/patterns/<slug>.md`; never edit them. An installed plugin holds only its own folder: a skill links
  nothing outside it. Their versions, and the `@syware/jlib@<version>` their files name, follow the package's
  (`npm version` writes them; `tests/skill.test.ts` checks them, every link and anchor, the Agent Skills fields and
  the install script). A code block of a skill that is a whole file (its first line a comment naming its path) is
  meant to type-check against the library: check new ones in a scratch app.
- `scripts/shoot.mjs`: screenshots site pages and reports console errors (own Vite server and Chromium per run).

## Writing a component

- File `src/<level>/jl-<name>.tsx`, its CSS beside it in `jl-<name>.css`, class `Jl<Name>` extending `JlElement`
  (`JlFormControl` for what a form submits), `static readonly selector = 'jl-<name>'`, `Jl<Name>.register()` at the
  bottom. Styles: `css\`${BASE_STYLES}${styles}\`` (add `CONTROL_STYLES` for text-field frames, `FLOATING_STYLES`
  for what opens over the page).
- **Inputs are `useChange` fields bound to an attribute** (`{ attribute: 'icon-end' }`), so they work from HTML, from
  JSX and from code. Text, numbers and flags parse by default; enums use `parse: oneOf(VALUES, fallback)`; lists and
  objects use `parse: jsonOf(fallback)` (HTML writes them as JSON: `items='[{"label":"A"}]'`). Mirror state the CSS
  needs on the host with `this.reflect('variant', value)` and style it with `:host([variant="primary"])`.
- **Outputs are `useEvents`** with a detail: `press`, `change` (detail = the new value), `input`, `open`, `close`,
  `select`… They do not bubble. Native events that cross shadow roots (`input`, `click`, `keydown`, `focusin`, `drop`…) must
  not be re-emitted under the same name without `event.stopPropagation()` on the native one (see `jl-input`). In
  JSX, an `on…` prop listens to them, typed by the detail (`<JlButton onPress={…} />`, Jadis 1.6): name events in
  lower case, a single word, so the prop reads well.
- Child components are used **by class** in JSX (`<JlIcon name="x" />`, `<JlPopover>…</JlPopover>`: a class takes
  children) so bundlers keep them. A component imported only for its side effect is dropped by tree-shaking
  (`sideEffects` in package.json): when a template needs the tag for an attribute no input names (`attrs`, such as a
  `part`, which a class reference refuses), also write `define(JlPopover)` at module level.
- A form control of one line (`JlInput`, `JlNumberInput`, `JlDatePicker`, `JlSearch`; `JlCombobox` and `JlTagInput`
  when Enter chose or added nothing) calls `submitImplicitly(event)` of `JlFormControl` for an Enter it does not use:
  its native field, in the shadow root, belongs to no form, so the browser's implicit submission never reaches the
  page's.
- `onConnect` wires listeners with `this.on`, `events.register`, `onBus`; it can run several times (an element taken
  out and put back; since Jadis 1.6, one moved in the page stays connected and keeps its state). The first
  `slotchange` can fire before `onConnect`: draw slot-dependent state there too (see `jl-dialog`).
- `useRefs` finds a child component by its class when it is the one with that tag: `icon: ref(JlIcon)` (Jadis 1.4);
  among several, by its own selector: `close: ref<JlButton>('.close')`.
- Methods callable before the element connects use `this.whenRendered(() => …)`.
- Internals come from `elementInternals(this)` (`lib/internals.ts`; `JlFormControl` has its own), never
  `this.attachInternals()`: happy-dom, which renders pages on a server, has none, and gets inert ones.
- **Texts a component shows on its own** (a close button's hint, an aria-label, a validity message) are jlib's, in
  `src/lib/texts-default.ts`: `DEFAULT_TEXTS` in English and `JL_LANGUAGES`; `texts-fr.ts` and `texts-de.ts` beside it
  define translations from it. `src/lib/texts.ts` handles locale selection and the public text API. A component writes them
  with `jlText(key, params)` in its `protected drawTexts()`, which `JlElement` calls at every connection (template
  there, before the paint) and again when jlib's language changes; never in the template, drawn once. A text input
  that defaults to one of them defaults to `''` and shows `this.label.get() || jlText('…')`; an input holding a text
  whose placeholders the component fills itself takes `jlTemplate(key)`. A new text goes in the three languages: the
  types refuse a language without it.
- Don't name an input or method like an `HTMLElement` member (`title`, `hidden`, `role`, `remove`, `click`,
  `translate`, `setAttribute`…). `key` is reserved by the JSX runtime.
- `part` in JSX: `attrs={{ part: 'base' }}` (expose the main inner element as `base`).
- Every look comes from `src/styles/tokens.css` (`--jl-*`): no literal colours in components. Flat surfaces with
  lines; shadows only for what floats (menus, dialogs, toasts). Heights: `--jl-control-sm|md|lg`. The edge of what people
  fill in or tick is `--jl-line-control` (3:1), of what they press `--jl-line-strong`. A placeholder takes
  `--jl-placeholder` and `--jl-placeholder-weight`, says what to do and is never an example of an answer (that is the
  field's hint), in the docs' examples too: agents copy them.
- Accessibility is part of the job: roles and `aria-*` on the inner elements, keyboard (arrows in lists, tabs and
  menus; Escape closes what floats; Enter/Space activate), focus rings come from `BASE_STYLES` (`:focus-visible`).
- **Focus**: `--jl-focus-ring` (from `BASE_STYLES`) is a solid line outside the edge; use `--jl-focus-ring-inset` where
  a scroller or a neighbour would cut it, and `--jl-focus-halo` for a text field's frame only (`--jl-focus-halo-danger`
  when it is invalid). They are declared per theme in `tokens.css`: a token made of other tokens, declared for `:root`
  alone, keeps the light page's colours in a dark part of it.
- What floats goes in the top layer: `popover="auto"` (light dismiss) or `"manual"`, class `floating`, placed with
  `followAnchor(anchor, floating, placement, signal)` from `lib/floating.ts` with an `AbortController` per opening.
  Placing tells it the height it has on its side as `--room`: what may be taller than that (a popover's content, a
  menu, a list) caps itself with it (`max-height: var(--room, …)`) and scrolls, or it runs off the window. The
  element that caps itself is the floating one, or a part of fixed chrome around (the lists' 10px of padding and
  border): placing measures the floating element's height again after telling it the room.
- Icons are tree-shaken: the registry (`src/lib/icons.ts`) starts empty. A component registers the lucide icons it
  draws itself at module level (`registerIcons({ x: X })`, below its imports); names a page writes (`icon="plus"`)
  are the page's to register, one by one or with `COMMON_ICONS` (`src/lib/icon-set.ts`, registered by `@syware/jlib/all`).
  An unregistered name draws a neutral mark and warns once; the e2e suite fails on that warning.
- Shared enums: `TONES`, `CONTROL_SIZES`.
- **An ARIA state is written with `setAriaFlag(element, 'aria-invalid', on)`** (`lib/dom.ts`), never
  `toggleAttribute('aria-…')`: a bare attribute (`aria-invalid=""`) is one browsers read as false.
- **A form control is off by its own `disabled` or by a `<fieldset disabled>`**: `src/base/form-disabled.ts` composes
  the form state, `isOff(ownDisabled)` and `whenRendered` scheduling. `JlFormControl` owns it; `jl-button` composes it
  directly. Each control keeps its `disabled` `useChange` field in place (callback order matters) and implements
  `drawDisabled` for its own DOM. The browser may call the form callback before the `disabled` attribute callback:
  keep that state separate, and never reflect `disabled` from the form callback. The e2e test "a disabled control"
  asks it of every control: add a new one to its list. Style with `:host(:disabled)`, true in a disabled fieldset too.
- **A form control has an `invalid` input and can be described**: `jl-field` gives it `label`, `invalid` and, through
  `describe(text)`, its error, or else its `warning` and its hint, which `describeElement` (`lib/dom.ts`) copies into
  the control's shadow root (an id does not reach out of it). It goes on `.native`, or on what `describedElement()`
  returns. A `warning` never touches `invalid`; its text and the error's share one paragraph of the live region,
  written only when it changes. The e2e test "an invalid control" asks it of every control: add a new one to its list.
  `jl-search` has no `invalid`.
- **A press on a row or an item the page should hear of** (`jl-table`, `jl-tree`) is a `press` event told with
  `lib/press.ts`: `PRESS_EVENTS` are the browser's events it comes as, `pressButtonOf` names the button (`main`,
  `auxiliary`, `secondary`: the `contextmenu` event, which the keyboard's menu key and a long press fire too), and
  `tellPress` emits and answers whether the page refused. The detail carries the browser's event: the page cancels
  it to refuse the press, which keeps the browser's menu away and the component from acting. Tell the page before
  the component acts, and before it cancels the event itself.
- **`checkForm`** (`lib/form-check.ts`) reads the controls by their `name` at each check, so what a form holds may change. It
  depends on no schema library: `StandardSchema` in `types/form-check.types.ts` is the interface they share, and Zod,
  Valibot and ArkType are dev dependencies for the tests and the site (`docs/forms/demos/schemas/`, one schema in each). It does not use `:disabled` nor `form.elements`, which jsdom gets wrong, and hears
  the controls' events in the capture phase, since they do not bubble. A new form control needs `name`, and `value`, `values`,
  `checked` or `files`; add it to the e2e test "a form checked by checkForm" and to the table of `/forms/values`.
- **A modal** (a `<dialog>` shown with `showModal()`) goes through `lib/modal.ts`: `modalOpened`/`modalClosed`
  around its opening (the toaster moves into the modal on top, where its toasts can be pressed: everything outside
  a modal is inert), `focusModal` after it (the browser would focus the close button), `onBackdropPress` for the click outside (a selection dragged out of a field ends its click on
  the dialog too), `setPersistent` to hold against Escape.
- **A component that holds the page's values or records is typed by them**: a type parameter with the untyped form
  as default, `JlSelect<Value extends string = string>`, `JlTable<Row extends object = TableRow>`. A field of that
  type bound to an attribute brings its parser (`jsonOf`, `textOf`, `textListOf`: HTML is not checked against the
  type); a value read back from the DOM (`dataset.value`) is looked up in the options, not cast. Its type tests go
  in `tests/<name>.test-d.tsx` (checked by `npm run typecheck`, never run), and its doc gets a `typing`.
- `jl-input-list` keeps `{ value, origin }` per row (`lib/input-list.ts`): the origin is the index the value had in the `values` last set from outside, undefined for a row added since. `origins()` reads it beside `values.get()`, so a form keeps the rest of a record when a row is corrected, removed or added. `rowsOf` numbers from 0, `withRowAt` keeps the origin, `withoutRowAt` drops only the removed row's.

## Documenting a component

`site/src/docs/components/jl-<name>.doc.ts` exports `doc: ComponentDoc` (see `site/src/types/docs.types.ts` and
`jl-button.doc.ts`): summary, `job`, `keywords` (other kits' names and what people call it; plain strings, which the generator reads),
description, playground (starting attributes; a control per prop worth trying, `{ kind: 'icon' }` for an icon), every
prop (name, attribute, type, default as code, description), events, slots, methods, styling, and 3–6 examples. An
example is HTML rendered in the page (helper classes `row`, `stack`, `narrow`, `muted`), plus an optional typed
`setup(root)` and the `script` shown for it. A component typed by what it holds adds `typing`: what its type checks,
and two snippets, `site/src/docs/typing/<tag>.code.ts` and `.jsx.tsx`, imported with `?raw`. They are files that
TypeScript and Biome check; the page shows them without their lines ending in `// (not shown)` (a snippet's data, the
page's own functions), and a `// @ts-expect-error` line shows what the type refuses.

## The design system's pages

`/design` and `/theming` say what the code does: `tests/design-tokens.test.ts` holds them to `tokens.css` (every token on
Theming in `docs/tokens.ts`, the sizes, spaces and radii of `docs/design.ts`), the two dark blocks to each other, and the
contrast of every ink on every ground in both themes (4.5:1 for text, 3:1 for `--jl-faint` and `--jl-brand`). What no
test reads there, look up before writing it: the durations, the shadows, the breakpoints. A value becomes a token when
three components use it for the same reason, not before; a new token goes in the skill's `theming.md` too. In a design
review with the Impeccable skill, its rules for pages (a hero, an authored moment, a world of its own) do not apply here.

## UX patterns

The site's **UX patterns** (`/patterns`) are how every SyWare app behaves: navigation, page layout, lists, actions,
forms, states, feedback, confirmations, status, search, phones, accounts, and a checklist. One file per page in
`site/src/docs/patterns/<slug>.ts` (its `path` is `/patterns/<slug>`), written with the helpers of
`docs/pattern-kit.ts`, exported as `pattern`, and listed in reading order in `PATTERN_SLUGS` of `docs/patterns.ts`
(then `npm run generate`). Text takes `code`, **strong** and [links](/route);
previews are HTML of `jl-*` tags. A component change that alters a pattern updates its page too, and the
`syware-ux` skill (its pattern references are generated: its `SKILL.md`, `applying.md` and `ux-mistakes.md` are
not).

## Checking a change

`npm run check` (generate --check, lint, types, unit tests), then `npm run test:e2e` (builds the site and opens
every page in Chromium: no console error, no undefined `jl-*` tag, no unregistered icon, and nothing axe-core finds
at WCAG 2 A and AA; the rules that are off and what is exempt are named in the test, with why). A behaviour is tested
there on a component alone: `mount(page, html)` puts it in the page of its own doc, which defines its tag.
`npm run check:pack` builds and packs the library and type-checks and bundles a scratch app on the tarball. CI
(`.github/workflows/ci.yml`) runs the three on every pull request. Look at the pages:
`node scripts/shoot.mjs /components/<name> --out <dir> [--theme dark] [--width 390] [--full] [--eval "…"]`.

## Gotchas met so far

- Flex and grid items are blockified: an `inline-flex` host reads as `flex` inside a flex container.
- `JlElement.isConnected` is Jadis's own flag, true from the start of `connectedCallback`.
- Biome's `useSortedKeys` reorders object keys: the route table keeps its order with a `biome-ignore` above it.
- The site's Vite root is `site/`: files above it need `server.fs.allow` (fonts, `src/`).
- A component's CSS is imported with `?inline` (as Jadis's template does), never `?raw`: Vite minifies `?inline` CSS
  in a build, and leaves `?raw` text as written, comments included, where no bundler can minify it. The library's
  build keeps its code unminified for the apps' bundlers but sets `cssMinify`, so its CSS is minified too. What the
  CSS says at run time is its minified form: nothing may read its comments.
- Document stylesheets don't reach shadow roots: examples render inside the component page's shadow root, which
  holds `EXAMPLE_STYLES`; `data-theme` on an element inside a shadow root needs `TOKEN_STYLES` in that root.
- Reflect an input's attribute only from that input's own callback. At connection the attribute callbacks run in
  field order: an earlier field's render that calls `reflect('selected', false)` erases the attribute before the
  `selected` callback reads it. Give derived host state its own name (`clickable`, `direction`).
- `formDisabledCallback` also fires for the control's own `disabled` attribute, possibly before render: keep the
  form's state apart and draw it with `whenRendered` (see `jl-input`).
- `this.on()` is typed for HTMLElement targets: for `document`, `window` or a `MediaQueryList`, use
  `addEventListener(…, { signal: this.killSignal })`.
- A JSX expression is typed `any` (`JSX.Element` in `@jadis/core`): type the variable to use its inputs
  (`const switch_: JlSwitch = <JlSwitch />`).
- `useRefs` only holds HTML elements: keep SVG nodes in a private holder object.
- A cached `<img>` can fire `load` before `onConnect`: wire `onLoad`/`onError` in the template.
- A `<slot>` in a grid container makes every slotted node its own grid item: wrap the label and slot in a span.
- Biome's `useNamingConvention` flags `KeyboardEvent.key` names (`ArrowDown`) as object keys: use a `Map`.
- Implicit grid columns grow to their widest content: page grids use `grid-template-columns: minmax(0, 1fr)`, and
  a sideways scroller inside a component gets `contain: inline-size`, or phones scroll sideways.
- Re-showing a popover restarts the CSS animations inside it: use WAAPI for timers and enter animations there.
- A size container (`container-type: inline-size`) is the containing block of what is `position: fixed` inside
  it, slotted content included: a component that holds a page's content adapts with media queries (see `jl-page`).
- A `jl-button` with an `href` has two `part="base"` elements and hides the unused one: look for the visible one
  (`accessibleTarget` in `lib/trigger.ts`).
- Light dismiss closes a `popover="auto"` on pointerdown, before the trigger's click: read the open state on
  pointerdown or the click reopens it.
- `setFormValue(FormData)` uses the entries' own names: write them again when `name` changes.
- `::details-content` is not matched by `*`: give it `box-sizing: inherit` inside details.
- What a `jl-accordion-item` holds takes no focus in the task that opens it: its `content-visibility` turns with the opening
  transition, two or three frames later (`focusOnceShown` in `lib/form-check.ts` waits for `checkVisibility()`).
- `child.events.register(…)` stops when the child disconnects. Registered in `onConnect`, it comes back with the
  parent; registered where the child is built (a row of `jl-input-list`), it is gone after the parent was taken out
  and put back: listen with `addEventListener` for as long as the child lives.
- Writing the same `textContent` again makes a new text node, which the render budget counts: write it only when it
  changed (`jl-button`'s label).
- happy-dom gives elements no `part` (`jl-flow` toggles one): a test that mounts such a component stands one in.
- An element's `scroll` event does not bubble, and one in a shadow root (`jl-app-shell`'s main area) never leaves
  it: a listener on the window, even capturing, does not hear it. What follows an anchor listens on the anchor's
  ancestors in the flat tree, slots and hosts included (`whenAnchorMoves` in `lib/floating.ts`).
- Chrome's customizable select (`appearance: base-select`) moves the focus to an option while its list is open,
  where `:focus-within` on the frame around it is false (`jl-select` lights it with `:has(.native:open)`), and the
  pointer does not move that focus: `jl-select` focuses the option under it, or the hovered row and the focused one
  would both look chosen.
- A popover that closes gives the focus back to what had it, but not from a shadow root (the browser looks for the
  focus in the document's tree): a component returns it itself (`deepActiveElement(document)` before it opens,
  as `jl-menu`'s `showAt` does).
- What floats moves a little as it comes in (`jl-float-in`): a test waits for it before it measures where it is.
- A menu item's icon is drawn when the menu opens: the every-page test does not see an unregistered name in a closed
  menu, so an example that opens one in a test of its own is what catches it.
- A press handler that drops a promise (`() => void this.copy()`) hides its rejection: catch where nobody else can,
  and show it (`jl-copy-button`).
- Link to light-DOM elements from a shadow root with element reflection (`ariaControlsElements`): ids cannot cross.
- The e2e suite has one browser page for all its tests (`open()` navigates it): a test never closes it, or every
  test after it fails at once.
- `biome check --write` on a file that does not parse (an unescaped quote in a string) takes the imports the broken
  code no longer seems to use: fix the syntax first, then look at the file's imports in the diff.
- What a component stands over its own edge (`jl-side-nav`'s handle and knob) is clipped by a container that
  scrolls or hides overflow: `jl-app-shell` lets its side nav's column overflow (`has-side-nav`).
- The shoot script's Vite server reloads when files change: an `--eval` failing with "Execution context was
  destroyed" just needs a rerun.
- **A row that scrolls sideways keeps its items' size** (`flex: none`, `jl-tab-strip`): items that shrink go under axe's 24px `target-size`, which the every-page test fails on.
- The SyWare logo SVGs in `site/public/` are the designer's paths, cropped. Shown small (under 64px), the site uses
  the PNGs that `node scripts/logo-png.mjs` renders from them (`site-logo`): the browser's smoothing filter blends
  about a quarter more edge pixels than the vector drawn at size, which on a standard screen shows steps.
- The package is `@syware/jlib` on npm (the bare name `jlib` belongs to someone else): docs and the site import it by
  that name (an alias to `src/` in development). `npm publish` runs the checks (`prepublishOnly`) and builds the
  library (`prepack`); the **Publish to npm** workflow (`.github/workflows/publish.yml`), started by hand for a
  pushed version tag (pushing the tag starts nothing), stages the version on npm and creates the GitHub release; a
  maintainer approves it (`npm stage approve`, with 2FA) to make it public. The whole procedure is in RELEASING.md.
- Biome leaves JSON files alone (not in its includes, JSON formatter and linter off): npm writes package.json and the
  lockfile in its own layout (`npm version`, `npm install x`), which Biome's formatter used to refuse.
- Jadis runs every input's callback as a component connects, in field order, twice for an input written as an HTML
  attribute, and `set()` runs it even with an equal value. A callback that builds children builds them once per
  input (`jl-input-list` built its rows ten times): build once, then change in place (keep the elements, by id or
  option, as `jl-input-list`'s `drawRows` does), set a child only where its state changed (`jl-tree`'s
  `drawExpanded`), and skip a list given again as the same array. Declare first the inputs others read (`max` before
  `items`, `language` before `code`, `icon` before `tone`), or the first callback draws with a value about to change.
- Let the CSS draw what the DOM already says, rather than JS keeping a copy: `:empty` for a text that may be empty,
  `:only-child` for the only row, `:host([attr])` for a reflected input (`:host([disabled])`),
  `aria-selected`/`aria-checked`/`aria-expanded`/`aria-sort` for state (a closed folder's children from
  `aria-expanded`), `:has()` for what a child holds, a tree row's indent from its depth (`--level` derived per
  `.group`), an autosized area's height from `field-sizing: content`, and `--icon-size` on the `jl-icon`s a component
  draws for their size (never on the host: it would reach every icon inside). Reading a size (`offsetLeft`,
  `scrollHeight`, `getBoundingClientRect`) after a change lays the page out again: read once, at the next frame or
  from a `ResizeObserver`.
- Make what is hidden only when it shows: a closed menu's items, a closed date picker's calendar, a skeleton, an icon
  a component may show. Format with `lib/intl.ts`, which keeps one `Intl` formatter or collator per language and
  options.

## Commands

- Where `node` and `gh` live depends on the machine (nvm under `~/.nvm/versions/node/*/bin`, `/usr/bin`, `~/.local/bin`): look with `which node gh` before exporting a PATH. Node 22 cannot import .ts: there `npm run generate` runs as `npx --yes tsx scripts/generate-index.mjs`; vitest and the rest work with it.
- The e2e suite needs a browser: `npx playwright-core install chromium-headless-shell` once, then `npm run test:e2e` (builds the site, serves it with vite preview).
- `tests/render.test.ts` is the render benchmark (happy-dom): it wraps `Jadis.prototype.renderTemplate` and `useChange` and counts, per component, the template renders, the input callbacks and the DOM nodes added, against budgets (the measured numbers). It runs with `npm run test`; a component that rebuilds its children for every input fails it. The budgets are exact for renders and nodes, a ceiling for the callbacks (attribute callbacks fire at connection, in field order).
- `gh` was not installed here; installed 2.63.2 into ~/.local/bin and ran `gh auth setup-git` once so `git push` to the https remote authenticates (no credential helper configured).
- Skills are refreshed by the package's `prepare` (`scripts/refresh-skills.mjs`: `npx skills update -p -y`, skipped when `CI` is set), never a `postinstall`: npm runs that one in every app that installs the package too. `.claude/` and `.agents/` stay out of git (both in .gitignore); `.claude-plugin/marketplace.json` is tracked.
- A fresh clone needs `npm install` before `npm run check`: with node_modules missing, typecheck fails on `axe-core` (used by the e2e suite) while lint and the unit tests pass.
- `npm stage approve <id>` authenticates through the browser (npm's CLI login page): run it in a terminal and press ENTER to open it. The first attempt often dies on the auth page's `/-/v1/done` poll (E404) after the login; `npm stage list` then shows the stage moving from validating to staged — running the approve again in the same terminal goes through without asking twice.

## Traps

- What a page slots and keeps `hidden` is still assigned to the slot, and toggling `hidden` fires no `slotchange`: a bar that shows only for what it holds asks `showsSlotted` (`lib/slots.ts`) and watches the attribute on the host's children (`jl-table`'s `_footWatch`).
- A native `input` event is composed: every native field, box or picker in a shadow root gets a listener that stops it, even in a component that tells only `change` (the e2e test "a control with a native box, list or picker" lists them: add a new one).
- A scroll area that is a flex item needs `align-content: start` as well as `flex: 1; min-height: 0`: a grid scroller with free space (a short list) otherwise spreads its rows over the room it took (jl-side-nav's `.sections`).

## Conventions

- A component's own CSS is minified into its shadow root, so a probe cannot override it by appending a `<style>` to the shadow root (same specificity, later `@layer` order loses): to measure the previous behaviour, check out the old CSS file and run again.

## Gotchas

- jsdom's `attachInternals()` returns internals with no `form` (undefined, where a browser gives null): `formInternals` now gives them `form: null` beside the form methods, so `submitImplicitly` in a field outside a `<form>` submits nothing instead of throwing.
- happy-dom does not bubble a native input's `input` event up to the custom element's host (Chromium does): a unit test that types in `jl-input`'s native field dispatches the event on the host, with the value as the CustomEvent `detail` (the e2e suite drives the real bubbling).
- `followAnchor` watches the floating element with a `ResizeObserver` (`watchSizes`), so a panel whose content grows is placed again; `--room` capping fires it once more, which is the extra placement seen per opening. `jl-popover.place()` asks for a re-place by hand (a grid moving its columns is one layout step, so the observer sees no size change).
- `jl-input-list`: `follow(values)` keeps the blank values set from outside in the rows (their origin is the index in the list given) and stores the filled ones in `values`, so `values.get()` and `origins()` always have one entry per value; the rows are redrawn only for a set from outside, told from the list's own `publish()` by a `_publishing` flag around `values.set`.
- `vitest.config.ts` points `@syware/jlib/*` at `src/`, as the site's Vite does: a test of a site module that imports the library's helpers resolves them.
- `tests/jl-table.test.ts`, `tests/jl-combobox.test.ts` and `tests/jl-multi-combobox.test.ts` run their components in jsdom (`// @vitest-environment jsdom`; jsdom is a dev dependency since), as an app's tests meet them, with the stand-ins for the popover API and `checkVisibility` and the `settle` of `tests/support/jsdom.ts`, and the combobox suites' readers in `tests/support/combobox.ts` (not test files: vitest collects `*.test.ts` only). Two things jsdom gets wrong there, both seen in its selector engine (`@asamuzakjp/dom-selector`): `:disabled` matches every jl-* control, whose `disabled` property is the input (an object, so truthy), so `firstFocusable` skips them all and a popover focuses its panel; and `row.querySelector(':scope > .select-cell .checkbox')` in the table's shadow root finds nothing, so a row's own checkbox never shows ticked. The test reads the header's box and the inputs instead; focus and keys are in the e2e suite.
- A new attribute-bound input raises its component's `changes` in the render budget by one (its callback fires at connection). What only some tables use is built the first time it shows (the column chooser: `ChooserParts`, drawn by `renderColumnChooser`), so the budget's nodes stay as they were.
- `jl-combobox` (one `string`) and `jl-multi-combobox` (a `string[]`) are two components on one abstract base, `src/base/jl-combobox-base.tsx` (its CSS beside it; `src/base` is not exported, so the base stays internal while `jl-combobox.tsx` re-exports `COMBOBOX_FILTERS`). The base holds the field, the list, the keys, `filter`/`loading`/`debounce` and the labels kept with the values; each component implements what differs (`shaped`, `parseValue`, `chooseOption`, `commitTyped`, `fieldText`, `renderFormValue`) and the multi one overrides a few hooks (`entryStart` for its chips, `onBackspace`, `onTab`, `markActive`/`drawHeld` for `aria-selected`, which says which options are held there). The user refused a mode as a type argument (`JlCombobox<true>`, then `JlCombobox<string[]>` with `multiple`): a type argument cannot make the attribute it must agree with required, since Jadis makes every JSX prop optional, so the type and the runtime could disagree. `scripts/generate-index.mjs` finds a component whose base takes type arguments (`extends JlComboboxBase<string> {`) since then.
- jl-table's frozen columns are kept in view by a `<style class="frozen-rules">` in its shadow root (`frozenCss` in `lib/table.ts`): cells by their place in the row (`:nth-child` from the start, the checkbox and chevron among them, `:nth-last-child` from the end), never by a class on each cell, so rows drawn later need nothing; their offsets are custom properties on the host (`--frozen-start-0`…), measured from the headings' `getBoundingClientRect` widths by a `ResizeObserver` on the frozen headings, the scroller and the table. Stacking in the scroller: frozen cells of the rows 1, headings 2, frozen headings 3, the column chooser (outside the scroller, in the frame) 4. A frozen cell's own surface is in a `:where()` rule, of no weight, so every row shade still wins over it.
- `jl-tree` holds one item, or several with `multiple` (Ctrl/Cmd toggles, Shift takes the range from `value`, Ctrl+A every item that shows; the rules are pure in `lib/tree.ts`: `nextSelection`, `visibleRange`, `selectionModeOf`). `selection` is the truth for what is drawn; `value` is the anchor, and a value set from outside that the selection does not hold is selected alone. Its callback reads Jadis's old value (`(id, before)`): it runs as the tree connects, and an empty value that stayed empty must not wipe a `selection` set before. Without `multiple`, a modified press is a plain one, so single-select pages are unchanged; a press with Ctrl or Shift leaves folders as they are. `marked` (ids, drawn as `data-marked`) is the page's mark, apart from the selection: dashed outline, faded icon, muted text, never the row's opacity (axe's contrast). The `focused` event comes from `focusin` and is told once per new item, never for the level-end row.
