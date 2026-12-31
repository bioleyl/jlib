# Changelog

What changed in each version of [@syware/jlib](https://www.npmjs.com/package/@syware/jlib). Every component is shown
and documented on [the documentation site](https://bioleyl.github.io/jlib/).

## 0.25.0 (2026-12-31)

### Added

- **`itemContent` on `jl-tree`**: a function that draws what an item's row shows after its chevron, in place of its icon,
  code, label, secondary text and badge; null keeps those. Its text names the item for screen readers. It
  stays on one line, cut when the row is narrow, and is for showing: no button or field in it, since the keys are the
  tree's. The page's styles do not reach it: draw it with `jl-*` components, or style it inline.

## 0.24.0 (2026-12-29)

### Added

- **`jl-input-list` is a control of its form**: `name`, `required`, an entry in `FormData` for each value, a reset, a
  disabled fieldset, and `focus()` on its first row. Enter in a row of one line submits the form, as in the other fields.
  `checkForm()` checks it as it does the others, and gives its values as a list.
- **`checkForm()` opens the closed section of a wrong field**, a `jl-accordion-item`, a `<details>` or a tab, around the
  form too: its error showed nowhere, and the field did not take the focus.
- **`submit()` on what `checkForm()` returns**: submits the form as its button does, for a Save outside of it, and
  resolves once that is over: refused, or `submit` done.
- **`checkForm()` reads the `values` of a control that has no `value`**, an app's own included.

### Changed

- **`jl-date-picker` refuses a text that is no date**, as a native date field does: it stays as typed and the field is
  wrong until it is corrected or a day is chosen. It went back to the date there was without a word. The value is still
  that date meanwhile, and `change` fires once the text is a date again.
- **`checkForm()` lists what it says in its `alert` in the order it was found**, no longer the last first.

## 0.23.0 (2026-12-29)

### Added

- **`warning` on `jl-field`**: a remark on a value that is accepted, in the warning colour, under the hint, which stays.
  The control is not marked invalid, and screen readers say it as they say an error. An `error` shows in its place, and
  the warning comes back once the error is cleared.

### Changed

- **`jl-field` announces an error once**: the same `error` set again, as a check at each keystroke does, is no longer
  written again for screen readers to repeat.

## 0.22.0 (2026-12-28)

### Added

- **`invalid` on `jl-checkbox`, `jl-switch`, `jl-radio-group`, `jl-chip-group`, `jl-segmented`, `jl-slider` and
  `jl-input-list`**: the danger colour, and `aria-invalid` for screen readers. An `error` on a `jl-field` around one of
  them now draws the control as invalid too, where only its text showed.
- **`describe(text)` on every form control**: what screen readers say of it besides its name. `jl-field` calls it.
- **`--jl-focus-ring-inset`, `--jl-focus-halo` and `--jl-focus-halo-danger`**: the focus ring drawn inside an edge, and
  the halo of a focused text field, valid or not.
- **`--jl-font-2xs`** (11px), the size of the capitals over a group, keycaps and counts, and
  **`--jl-disabled-opacity`** (0.5), the fade of what cannot be used.
- **`checkForm()`** checks a form and writes each error under its `jl-field`: with a schema of Zod, Valibot, ArkType or any
  library that follows [Standard Schema](https://standardschema.dev), or with the controls' own checks. It gives the
  values with their types, focuses the first wrong control, and shows what the server refused. The documentation has a
  **Forms** section for it all.
- **`--jl-line-control`**, the edge of what people fill in or tick, and **`--jl-placeholder`** with
  **`--jl-placeholder-weight`**, what an empty field says.
- **`json` in `jl-code-block`'s languages.**

### Changed

- **The focus ring is a solid line in the brand's blue**, 2px wide and 1px off what it surrounds: 3.8:1 on white and
  6.1:1 on dark, where the 3px halo had 1.6:1 and 1.8:1. An app that drew its own text field's frame with
  `--jl-focus-ring` takes `--jl-focus-halo` for the same look as before.
- **`jl-dialog` and `jl-drawer` open with the focus on their content**: the control marked `autofocus` (a `jl-*` one
  too), or the first of the body, or, when none is in view, the first of the footer. It went to the close button,
  which Enter then pressed. A page that sets the focus itself after `show()` still decides.
- **Fields, checkboxes, radios and switches have a darker edge**: 3.2:1 on white and 3.3:1 on dark, where it had 1.4:1 and
  1.7:1 and an empty checkbox hardly showed. An app that changed `--jl-line-strong` for its fields changes
  `--jl-line-control` now; buttons and chips keep `--jl-line-strong`.
- **Placeholders are quieter**, a lighter grey, in thinner letters on white, and **a disabled control shows none**: they
  looked like text already written.
- **`--jl-faint` is a shade darker in the light theme** (`#848a93`): icons reach 3:1 on every ground, where they had
  2.8:1 on the grey and blue ones.
- **What is disabled fades the same everywhere**, to half: it went from 0.4 to 0.6 with the component.
- **`jl-code-block` keeps its copy button in a column of its own** when it has no header, and lines cut at the edge fade
  out: the button covered the end of a long line.

### Fixed

- **A required `jl-chip-group` with `multiple`** no longer writes `aria-required` on its group, where ARIA has none.
- **Screen readers say a `jl-field`'s hint or error with its control**, each time it takes the focus: the error was
  said once as it appeared, and the hint never.
- **A `jl-side-nav` item's `mark` without a `color` reads in the dark theme**: dark letters on the light blue (7:1), where
  white ones had 2.7:1. A mark with a colour of its own keeps its white letters.
- **No text under 11px**: the initials of a small `jl-avatar` (9px), the count of a `jl-tab-bar` item and the mark of a
  `jl-side-nav` one (10px). The "…" of `jl-pagination` takes the ink of text.

## 0.21.1 (2026-12-20)

### Changed

- **The `@jadis/core` peer is `^1.10.1`** (was `^1.10.0`). Update Jadis with jlib:
  `npm install @jadis/core@^1.10.1 @syware/jlib@^0.21.1`. Jadis 1.10.1 fixes `Jadis.settled()`, which could wait
  without end in a test that went back from fake timers.

### Fixed

- **A disabled option of `jl-radio-group` can no longer be chosen** with Space after a press on it, nor any option of
  a disabled group.
- **A toast waiting behind newer ones keeps its time**: its countdown stops until it shows, where it could close
  unseen.
- **`jl-tag-input` keeps the tags past its `max` in the field** as text, and says them to screen readers, where a
  pasted list lost them.
- **`jl-file-drop` takes no file chosen after it was disabled**, its browser picker still open.
- **`jl-command-palette` fires no `search` once closed** or taken out of the page, and **a combobox with a `debounce`
  no `input`** for a text Escape or a form's reset put away.
- **`jl-tree` leaves the keys held with Alt, Ctrl or Cmd to the page** (Alt+Up to move a row, say), where it moved the
  focus. Ctrl+A, and Ctrl with Space or Enter, still select in a `multiple` tree
  ([#23](https://github.com/bioleyl/jlib/issues/23)).
- **`download()` follows the `signal` of its `init`**, which cancels it as its Cancel does; a time limit
  (`AbortSignal.timeout`) that runs out shows as a failure.

## 0.21.0 (2026-12-09)

### Added

- **`jl-tree` holds several items with `multiple`**: a Ctrl press (Cmd on a Mac) adds an item or takes it away, a
  Shift press takes the items that show from `value` (the anchor) to the item, Shift with an arrow extends the range,
  Ctrl+Space adds or takes away the focused item, and Ctrl+A takes every item that shows. **`selection`** holds the
  ids in tree order, and the new `selection` event fires when it changes. A press with Ctrl or Shift leaves a folder
  as it is. Without `multiple`, a tree holds one item as before.
- **`jl-tree`'s `marked`**: the ids of the rows the page marks apart from the selection, a cut for instance, drawn
  with a dashed outline, a faded icon and muted text.
- **The parts of a tree row**, as fields of its item: `iconTone` colours its icon, `code` comes before the label in
  monospace, `secondary` after it (a date, a path), giving way first when the row is narrow; `badge` stays at the end.
- **`jl-tree`'s `focused`**: the item holding the Tab stop, which a page sets to move it there; the `focused` event
  tells when the focus moves to another item.

### Changed

- **`jl-tree`'s `select` fires for a plain press only**, an item chosen alone; a Ctrl or Shift press in a `multiple`
  tree fires `selection` instead. A press on a link still fires none.

## 0.20.1 (2026-12-09)

### Fixed

- **The tab strip's active underline no longer makes its row overflow vertically**, which could show an unnecessary
  vertical scrollbar; the strip also sits on the page surface.
- **Dialog footer buttons stay outside the scrolling body**, and dialogs without a footer keep their bottom spacing.

## 0.20.0 (2026-12-08)

### Added

- **`jl-tab-strip`**, a row of tabs over a page, one per page people opened and keep coming back to (documents,
  records, conversations), as an editor or a browser has them. Tabs are links or buttons, with an optional icon, a
  quieter `description` after the label and a `hint` read in place of both; `closable` gives each a close button,
  which fires `close` as a middle click does, and the app takes the tab out. More tabs than fit scroll sideways, the
  one shown kept in view. Not `jl-tabs` (panels of one page) nor `jl-tab-bar` (a phone's main places).
- **A side nav item's `description`**: a quieter second line under its label (`Shop · Needs you`), read with it by
  screen readers and left out of the rail. The label's own words are a span of their own (`.item-text`), so each line
  is cut short on its own and a test finds a row by its exact label.
- **A side nav item's `mark` and `color`** (letters on a coloured square in place of its icon, shown in the rail
  too), **`meta`** (quiet words at the row's end, such as an age) and **`action`** (`{ icon, label, href? }`: a
  button of the row's own, beside its chevron, shown while the row is pointed at or focused, always on a touch
  screen; without an `href` it fires the side nav's new `action` event with the row's id).
- **`jl-outline`**, the outline of a long page beside it: one entry per section, the one read marked. An entry fires
  `select` for the app to scroll to its section; `watch(sections)` follows the page's scroll and fires `change`. It
  takes the place of tabs on a settings page whose parts are short. An entry pressed, or set by the app, stays marked while the page scrolls to it, until the person scrolls
  themselves: a section near the page's end may never reach the read line.
- **`jl-app-shell`'s `status` slot**: a status bar along the foot of the main area and the panel, for short facts
  about the app's state; hidden when narrow.

## 0.19.2 (2026-12-02)

### Fixed

- **`jl-dialog` and `jl-confirm` break a long word.** A heading, a description or a question's text holding a word
  longer than the dialog (an address, a name without spaces) widened it past the window; it now breaks.

## 0.19.1 (2026-11-27)

0.19.0 was not published to npm: this version is the one to install, with all that 0.19.0 lists below.

### Changed

- **`JlLoadState.whenSettled()` waits with Jadis's own `Jadis.settled()`**, for every `onConnect` left to call, those
  an `onConnect` connected included; it waited one task. A page outlet shows a page once its load states have their
  data, as before.

## 0.19.0 (2026-11-27)

Jadis 1.10, and four fixes. The `@jadis/core` peer moves with it, which is why this is a minor version: update Jadis
with jlib. Nothing in jlib's own API changed.

### Changed

- **The `@jadis/core` peer is `^1.10.0`** (was `^1.9.0`). Update Jadis with jlib:
  `npm install @jadis/core@^1.10.0 @syware/jlib@^0.19.0`. Jadis 1.10 brings a wait for `onConnect`
  (`await component.connected`, `await Jadis.settled()` in a test) and a route's `hash`, kept in the address by a
  followed link.

### Fixed

- **`jl-checkbox`, `jl-select` and `jl-switch` keep their native `input` event to themselves.** It left the shadow
  root as a bare event of the host: an `input` listener around them, or an `onInput` prop on a component that holds
  them, was called without a value, beside the `input` of the other controls, which carries one. `jl-file-drop`'s
  picker and `jl-table`'s checkboxes let theirs out the same way, and stop it too (#21).
- **`jl-table` shows its footer bar only for what shows.** An element the page keeps in the footer slot with
  `hidden` (the pages until there are several, a "Show more" button) left an empty bar with its line and its
  padding, and counted against the one that stands alone at the bar's end. Hidden elements are left out, and the bar
  follows the attribute as the page sets and removes it (#18).
- **`jl-popover` finds the first field inside a component of the page.** When its content was a component whose
  fields are in its own shadow root, the focus went to the panel. The first control is now looked for as the page
  shows it, open shadow roots and slots included (#19).
- **`jl-side-nav`'s rail lights a parent for any of its children.** The rail hides the children, so the parent's
  icon stands for the page that shows: it was drawn active for its first child only, and the nav looked as if
  nothing were chosen for the others (#20).

### Worth a look when you update

- **Read Jadis 1.10's own notes**: `connected` is now a member of every component (rename a field or a method of that
  name), an `ActiveRoute` built by hand needs `hash: ''`, and a path with a `#` given to `gotoPath`, `replacePath`
  or `match` in history mode is split at it.
- **Drop the workarounds**: a footer element taken out of its slot instead of hidden, and a side nav given its
  parent's id while it carries `rail`.
- **A listener of `input` around a `jl-checkbox`, a `jl-switch` or a `jl-select`** no longer hears them: listen to
  their `change`, which carries the value.

## 0.18.1 (2026-11-24)

### Fixed

- **The comboboxes highlight each word typed.** `jl-combobox`, `jl-multi-combobox` and `jl-tag-input`'s suggestions
  marked the typed text only where it occurred whole in a label: options a page found by words (`filter="none"`, a
  full-text search) showed no mark at all once two words were typed, `arch com` in "Archives communales". Each word
  is marked now where it occurs, at the start of one of the label's words rather than inside another, and marks that
  touch are one. The local filter still keeps the labels that hold the typed text whole.

## 0.18.0 (2026-11-23)

Tables and comboboxes for data a server holds. A table can leave its sort to the server, let people choose its
columns, and keep some in view at its sides; a combobox shows the options the server finds while they load, and
`jl-multi-combobox` holds several values. Nothing asks for a look before updating: what follows under "Worth a look"
is what a page can now drop or set.

### Added

- **`jl-table` can leave sorting to the page.** With `sort-mode="remote"`, a press on a heading updates `sortKey`,
  `sortDirection`, the heading's arrow and `aria-sort`, emits `sort`, and leaves the rows in the order given. A page
  of results a server had sorted was sorted again in the browser's collation, which can differ from the database's.
  `local`, the default, sorts as before; setting `sortKey` from code still emits nothing.
- **`jl-table` lets people choose its columns.** `hidden-columns` leaves columns out, by key. `column-chooser` adds a
  button at the end of the header row that opens the list of columns, in their order, a box each: a change updates
  `hiddenColumns` and emits `columns` with the hidden keys, for the page to keep. A column with `hideable: false`
  always shows, its box ticked and off, and the last column shown cannot be hidden. The button is named by
  `columns-label`, or jlib's own text, in French and German too. Changing the hidden columns keeps the selection,
  the open rows and the sort, a hidden column's included.
- **`jl-table` keeps columns in view at its sides.** `frozen-start` and `frozen-end` hold that many of the columns
  shown at the start and at the end while the rows scroll sideways, the checkbox and the chevron with the start; a
  line marks each frozen side while the table scrolls, and the rows' shades (selection, marks, stripes) go through.
  The offsets follow the columns' widths as they change.
- **`jl-combobox` shows the options the server finds.** With `filter="none"` it shows every option given, whatever
  was typed: it filtered the server's answer again by the typed text, hiding what the server found without accents
  or by another field. `loading` says in the open list that options are coming (`aria-busy`, and screen readers hear
  it, as they hear how many options came), above the ones it holds, the typed text staying; `loading-text` words it.
  `debounce` holds `input` back until people stop typing, and a choice made before cancels it. The combobox shows the
  options set last, and a chosen option keeps its label when they change.
- **`jl-multi-combobox` holds several values.** A combobox whose values show as chips in the field, `value` and
  `change` a `string[]`. A choice adds the option and keeps the list open for the next one; choosing it again, its
  chip's × or Backspace in the empty field takes it out. It narrows its list, or shows what the page found, as
  `jl-combobox` does (`filter`, `loading`, `debounce`), keeps each value's label when the options change, and gives
  the form each value under the field's name. `jl-tag-input` stays for texts people write.

### Fixed

- **`jl-table` keeps its checkbox and chevron columns at their width when its box squeezes it.** A selectable table
  that opens its rows, narrower than its content (on a phone, in a narrow panel), shrank both columns until the
  checkbox touched the chevron: closer than people can press one without the other.

### Changed

- `jsdom` joins the development dependencies: `tests/jl-table.test.ts`, `tests/jl-combobox.test.ts` and
  `tests/jl-multi-combobox.test.ts` run those components as an app's tests meet them.

### Worth a look when you update

- **A table whose server sorts takes `sort-mode="remote"`**: without it, each page the server sorted is sorted again
  in the browser.
- **A menu of checkboxes built beside a table to show or hide its columns** can go: `column-chooser` and
  `hidden-columns` do it, and the `columns` event says what to keep.
- **A combobox fed by a server takes `filter="none"`**, and its page sets `loading` while the answer comes: without
  it, the options the server found otherwise than by their label (without accents, by another field) stay hidden.

## 0.17.1 (2026-11-18)

### Fixed

- **`jl-popover` is placed again when its content changes size.** The panel followed the window's resizing and the
  page's scrolling only: a panel that grows after opening (a form that shows a second group of fields, a menu given
  other items, a list that filters) kept the place computed for its smaller size and ran off the window. `followAnchor`
  watches the floating element's own size now, so it takes the side with room again; `place()` asks for a re-place by
  hand. The menu, the combobox, the date picker's calendar and the tag input's list follow it too.
- **`jl-input-list` keeps `values` and `origins()` in step.** A blank value set from outside stayed among the values
  while `origins()` left its row out, so the two lists had different lengths and the origin at an index named the
  wrong value: the list keeps the filled ones now, as it does at its own changes. A list given the values its rows
  already holds kept the origins of the values set before, so a form that saves and shows the values again sent
  origins counting in the values of before: the rows take the origins of the values set, and the list's own
  `values.set` no longer redraws them.
- **A form control under jsdom submits nothing, not a `TypeError`.** jsdom's `attachInternals()` gives its internals
  no `form` (undefined, where a browser gives null), so Enter in a one-line field of no form threw on
  `form.elements`; the internals of a DOM without the form methods get a form of none beside them.

## 0.17.0 (2026-11-18)

### Added

- **`jl-input-list` tells which value a row came from.** `values` and `change` stay a list of texts, and `origins()`
  gives, beside them, the index each value had in the values last set from outside — `undefined` for a row added
  since. A row keeps its origin while it is typed in, a removed row takes it away, so a form that keeps a record per
  value (a date with its certainty) knows which record a corrected value belongs to, and a correction beside a
  removal is not taken for the other way round.

### Changed

- **The skill types a kept JSX element on its variable.** `@jadis/core` types a JSX expression as `any`, so
  `const save: JlButton = <JlButton label="Save" />;` needs no cast; the reference and the library's own code now
  write it that way.

## 0.16.1 (2026-11-14)

What floats keeps by its anchor and inside the window: in an app shell's scrolling area, and when it is taller than
the room around its trigger. The select's open list lights one row, as the combobox's. Nothing asks for a look
before updating.

### Fixed

- **What floats stays by its anchor in a scroller of a shadow root.** The lists of `jl-combobox`, `jl-date-picker`
  and `jl-tag-input`, a `jl-menu`, a `jl-popover` and a `jl-tooltip` followed the window's scrolling only: in an
  area that scrolls inside a shadow root, such as `jl-app-shell`'s main area, they stayed where they opened while
  the field went on with the page. That area's `scroll` events never leave its shadow root; they now listen on every
  element their anchor is drawn in. `followAnchor` does it too. (`jl-select` already held, its list being placed by
  the browser.)
- **What floats stays inside the window, however tall.** A `jl-popover` taller than the room around its trigger ran
  off the window, out of reach: it now takes the side with more room, fits there and scrolls. A `jl-menu` does the
  same (it was capped by the window's height, not by the room on its side), and so do the lists of `jl-combobox`,
  `jl-tag-input`, `jl-select` and `jl-date-picker`'s calendar in a short window, where neither side has room for
  all of them. `followAnchor` tells what it places the height it has on its side, as `--room`: a panel of an app's
  own caps itself with `max-height: var(--room)`.
- **`jl-select`'s open list lights one row, and its field stays lit**, as the combobox's. Where the page draws the
  list (Chrome's customizable select), the row under the pointer and the row the arrows reached were both lit, and
  Enter took the second: the pointer now moves the focus, so the arrows go on from the row it rests on. The field
  lost its accent frame while the list was open, the focus being in the list.

## 0.16.0 (2026-11-14)

The side nav folds in the way an app chooses, a table holds its pagination, and scrollbars are quiet. Two changes
ask for a look before updating (a minor version, as jlib is before 1.0): `collapsible` on `jl-side-nav` now takes a
value, and `jl-table`'s `base` part is no longer the element that scrolls.

### Added

- **`jl-table` has a `footer` slot**, a bar inside the frame under the rows, which stays while they scroll: the place
  of a `jl-pagination`, a count or a `jl-load-more`, which sat loose under the frame before. One element goes to the
  end of the bar; several spread from its start to its end. The bar is the `footer` part.
- **`jl-side-nav` folds by a handle, a knob or a button.** `collapsible` names the control: `handle` (the nav's
  edge: a short grip, the whole edge lit under the pointer or the focus, dragged towards the fold and back in the
  same move), `knob` (a round button on the edge line, under the header, its chevron pointing where the nav goes)
  or `button` (a quiet icon button at the bottom).
- **`jl-side-nav` has a `hotkey`**: keys that fold and unfold it from anywhere in the page, whatever `collapsible`
  is (`hotkey="mod+b"` for Ctrl+B, ⌘B on a Mac). None by default; the control's hint names them.
- **A parent of `jl-side-nav` glides open and closed**: its list of children grows and fades in, where it appeared
  at once.

### Changed

- **`jl-side-nav`'s `collapsible` takes a value**, where it was a flag: `none` (the default: the app folds it,
  setting `collapsed`), `button`, `handle` or `knob`. The "Collapse the menu" row is gone. The attribute written
  bare, as before, gives the handle; in JSX, write `collapsible="handle"`. `collapse-label` and `expand-label` are
  the control's hint and spoken name.
- **The handle and the knob stand over the side nav's edge**, half beside it: a container that scrolls or hides
  its overflow cuts them. `jl-app-shell` lets its side nav's column overflow; an app with a frame of its own does
  the same.
- **A folded side nav scrolls without a bar**, so its header's icon, its rows and its button share one centre.
- **Scrollbars are quiet**: a thin bar inside components, a soft thumb on no track everywhere the tokens reach,
  the page's own bar included (`--jl-scrollbar`).
- **`jl-table`'s `base` part is the frame around the rows and the footer**; the rows scroll in an element inside
  it. A page that set a height or an overflow through `::part(base)` uses `max-height` instead.

### Documentation

- Every page lists the methods its component has: `focus()` on nine more components, `checkValidity()` on the chip
  group, and `reportValidity()` on the thirteen form controls that validate.
- The site's credit stays inside the page's frame: the side navigation no longer scrolls up at the end of a page.

## 0.15.0 (2026-11-13)

What a review of the whole project found, fixed: a script that ran in every app's install, states that assistive
technology never heard, values lost or changed by leaving a field, and modals that closed or blocked what they should
not. A table's rows and a tree's items now tell a press, with its button, and a menu opens where the pointer is. Each
fix has its test; the browser tests also run an accessibility sweep on every page, and CI runs before a merge. The
`@jadis/core` peer moves to 1.9, and five changes ask for a look before updating (a minor version, as jlib is before
1.0).

### Fixed

- **Installing jlib no longer runs a script.** 0.14.0 shipped a `postinstall` (`npx skills update`), meant for this
  repository: npm ran it in every app that installed the package. It is a `prepare` now, which npm runs here only.
- **ARIA states are said.** A state was written as a bare attribute (`aria-invalid=""`), which browsers read as false:
  an invalid input, textarea, select, number input, date picker, combobox, tag input or rating was never announced
  as invalid, nor a required number input, date picker, combobox, tag input, rating, radio group or chip group as
  required, a disabled tab as disabled, a loading button or search as busy. They are written `"true"`.
- **`jl-combobox` keeps its value when the field is left without typing.** Tab through it chose the first of two
  options named alike, and emptied a value whose options were not loaded yet.
- **`jl-number-input` reads a decimal comma** (`1,5`), as French and German keyboards write it; it went back to the
  old value without a word.
- **A `<fieldset disabled>` disables the whole control.** A `jl-button type="submit"` still pressed and submitted, a
  combobox opened and cleared, a tag input lost tags, a file drop opened the file chooser, a date picker could be
  enabled from inside, and an input kept its clear button.
- **`jl-rating`, `jl-number-input` and `jl-calendar` can be enabled again**: removing `disabled` put it back.
- **Modals close only when asked.** A selection dragged out of a field and released on the backdrop closed
  `jl-dialog`, `jl-drawer` and the command palette; a `persistent` dialog or drawer gave way to a few Escapes in a row.
- **Toasts stay within reach over a modal.** A modal makes what is outside it inert: a toast shown over a dialog
  could not be pressed, and a click on it closed the dialog. The toaster sits inside the open modal meanwhile.
  `toast()` also finds a `jl-toaster` written in a component's template.
- **`jl-tooltip`: Escape puts it away without closing the dialog around it.**
- **Enter in a field respects the form's submit button**: nothing while that button is disabled, or a `jl-button`
  is `loading`; a native button goes along as the submitter.
- **`jl-button` shows a text given right after it joined the page**; it stayed icon-only.
- **A component taken out of the page and put back at once does things once**: its listeners were wired twice (one
  click, two `press`). Jadis 1.8.1 fixes it.
- **A field keeps what was typed when it is taken out of the page and put back**: written with a `value`, it went
  back to that value. Jadis 1.9 tells a returning component only of the attributes that changed meanwhile.
- **`jl-tabs`' `change` is its own**: the native `change` of a field in a panel called its listeners too, with no
  detail. With Jadis 1.9 a component's listeners hear its own events only.
- **`jl-input-list` works after it is taken out of the page and put back** (its rows heard nothing any more), and
  takes numbers in `values` (`values='[1,2]'` threw).
- **`jl-field` keeps a label its control was given in code**: a JSX prop writes no attribute, and the field replaced
  it with its own, empty one.
- **`jl-select` follows the page's own `<option>`s**: one added later, or written again in another language.
- **`jl-calendar`, required and without a date, takes the focus and says so**; the form refused to submit without a
  word.
- **`jl-table`**: the select-all box no longer offers the rows of before once the table is empty or loading, and a
  column of numbers that names no `format` sorts them by value.
- **`jl-menu` stays open when its items are given again while one has the focus.**
- **`jl-toast`: `show()` after `dismiss()` shows it**; it came back transparent.
- **`jl-tree` builds its rows once as it appears**, where its five texts each built them again (seven builds).
- **The command palette's search ignores accents**: `parametres` finds "Paramètres", as the combobox's filter does.
- **`download()`: a file name with a lone `%` is taken as written**; it threw.
- **Forced colours** (the contrast themes of Windows): what has the focus is outlined, where the focus ring, a
  box-shadow, was dropped; a switch shows whether it is on.
- **Contrast**: placeholders, comments and line numbers in code, a tree's badge and a selected chip's badge were
  under 4.5:1. `--jl-code-comment` is `--jl-muted`.
- **Texts in jlib's language**: "(opens in a new tab)" of `jl-link`, an avatar's status, the name of a progress bar or
  ring without a label, and a flow node's status and + buttons were English in every language.

### Added

- **`jl-table` and `jl-tree` tell a press on a row or an item**: `press`, with the row (or the item), the button
  (`main` for a click, `auxiliary` for a middle click, `secondary` for a right click, the keyboard's menu key or a
  long press) and the browser's event, which says where the pointer is. A page cancels that event to refuse the
  press: the browser's menu stays away, so the page shows its own; an expandable row stays as it is, a tree's item
  is not selected. A table whose rows open something on a click says so with `--row-cursor: pointer`. The button is
  typed `PressButton`.
- **`jl-menu` opens where the pointer is**: `showAt(x, y)` opens it at a point of the window, with no trigger, for
  the menu of a row or an item on the press that asked for it. Its corner goes to the point, above it when there is
  no room under, and the focus goes back to what had it when the menu closes.
- **`jl-copy-button` says when it could not copy** (`failed` on the host, for a moment): without a clipboard (a page
  served without https has none) a press did nothing one could see, and left an unhandled rejection.
- **An accessibility sweep in the browser tests**: axe-core (WCAG 2, A and AA) on each of the site's 109 pages.
- **`npm run check:pack`**: the package is packed and unpacked in a scratch app, which is type-checked and bundled.
  CI runs it, with the checks and the browser tests, on every pull request.

### Changed

- **The `@jadis/core` peer is `^1.9.0`** (was `^1.8.0`). Update Jadis with jlib:
  `npm install @jadis/core@^1.9.0 @syware/jlib@^0.15.0`. A listener now gets the event after the detail,
  `(detail, event) => …`, and can cancel it.

### Worth a look when you update

- **Read Jadis 1.9's own notes**: a callback with an optional second parameter now receives the event there, and a
  camelCase `on…` prop on a component no longer hears events that bubble up from slotted children.
- **A press on a table's row or a tree's item reaches `press` whatever its button**: check `button` before acting.
- **`JlLoadState.load()` throws what your `draw` throws.** It caught everything and showed "could not load": a
  mistake in `draw` or `isEmpty` now shows the error state and is thrown on, so the console says what broke. A load
  that fails (its `fetch` rejects) still resolves `false`.
- **Enter no longer submits a form whose submit button is disabled.** A page that disabled the button and still
  counted on Enter must enable it, or submit itself.
- **A `jl-toaster` moves into the open modal** and back: a page that reads `toaster.parentElement`, or styles it by
  where it stands, finds it elsewhere while a dialog, a drawer or the palette is open.

## 0.14.0 (2026-11-11)

A render budget, so a redraw regression is caught the day it appears: the suite now counts, for each component it
opens, how many times its template is built, how many of its inputs run and how many DOM nodes are added, and fails
when a component goes over its budget. A release's notes follow, with what to look at when you update (a minor
version, as jlib is before 1.0): the `@jadis/core` peer moves to 1.8, and two helpers of `lib/` merge.

### Added

- **Render budget** (`tests/render.test.ts`, run by `npm run test` and so by CI): `Jadis`'s `renderTemplate` and
  `useChange` are wrapped to count, per component, the template renders, the input callbacks and the DOM nodes added.
  Ten components are measured as they draw (icon, button, badge, input, select, chip group, menu, calendar, table of
  25 rows, tree), and three more times as their state changes (a table taking a selection, marks and a sort, a select
  given a value, a tree opening a folder): the rows and options keep their elements, nothing is rebuilt. A component
  costs about 0.07 ms and 15 kB as it appears.

### Changed

- **The `@jadis/core` peer is `^1.8.0`** (was `^1.6.0`), the version jlib is built and tested against.
- **`lib/roving.ts` takes the roving-index moves**: `rovingIndex` (which items are disabled) is now built from the
  enabled-index helpers, and `lib/roving-index.ts` is gone, with `firstEnabledIndex` and `lastEnabledIndex` folded
  into `firstIndex` and `lastIndex`. `lib/progress.ts` drops `optionalNumber` for `numeric.parseNumber`, and
  `lib/key-shortcut.ts` reuses the modifier tables of `lib/hotkey.ts`.
- **`jl-table`'s skeleton rows are hidden from screen readers** (`aria-hidden`), and a marked row says it with
  `aria-selected` beside the `data-marked` a style reads.
- The agent folders `.claude/` and `.agents/` are kept out of git, and `npm install` refreshes the skills with
  `npx skills update -p -y` (project scope, no prompt).

## 0.13.0 (2026-11-09)

Large forms and trees no longer freeze the page: every component builds what it shows once and changes it in place,
the CSS draws what the DOM already says, and nothing is measured. A record form of 92 fields, 49 lists, 31 text areas
and 794 icons blocked the page for about 500 ms as it opened; it now opens without a task over 50 ms. Two changes ask
for a look before updating (a minor version, as jlib is before 1.0): a list changed in place and given again as the
same array draws nothing, and `jl-table`'s rows lose the attributes a style may have read.

### Changed

- **Icons are sized by the component around them, in CSS**: `jl-icon` reads `--icon-size` before its `size`, and a
  button, chip, avatar, empty state, chip group, segmented control, pagination or timeline sets it from its own size,
  instead of setting each icon's `size`.
- **CSS shows and hides from the state the DOM holds**: an empty label, hint, description or text takes no room
  (`:empty`); a disabled list or tag input hides its buttons, a load state shows its part, a navbar its drawer and a
  side nav its fold button from a host attribute; selection is styled by `aria-selected`, `aria-checked` and
  `aria-sort`, and a table's selected row by its ticked box (`:has()`).

### Fixed

- **`jl-textarea`'s `autosize` is CSS's `field-sizing: content`**: each change (value, rows, autosize, max-rows, the
  connection) read the area's height three times, each read laying the whole page out again (18 per area as it
  appeared). A form of some forty lists and areas froze for about 400 ms as it opened; it now takes about 50 ms. The
  browser sizes the area from `rows` lines up to `max-rows`, then it scrolls; the component measures nothing.
- **`jl-input-list` builds its rows once as it appears**: each of its inputs (type, label, placeholder, options,
  disabled…) built every row again, and they all run as the list appears: about ten builds per list. They now change
  the rows in place; new values, or another kind of control (options, `multiline`), build them again. The CSS hides
  the remove button of the only row, and the buttons of a disabled list.
- **`jl-tree` gives the focus once per page, and redraws only the icon of the folder that opens or closes**: a page
  asked for from the keyboard focused the tree twice in one task, each focus laying the tree out, and each folder that
  opened or closed drew the icon of every folder again. A closed folder's children are hidden by the CSS, from
  `aria-expanded`, and each row's indent comes from its depth in the CSS, not from a style each row was given.
- **`jl-icon` draws its SVG once per name**: its `name` and its `size` each drew it, and every `set()` drew it again,
  even with the same name: two to four drawings per icon as it appeared (a chip nine, for two icons). The same name
  now draws nothing, and an icon a component hides (a checkbox's tick, an input's buttons, a link's new-tab sign, an
  avatar's or a chip's) is drawn the first time it shows.
- **`jl-field` names its control once**: its label and its error each synced the control, as did its connection and
  every slot change. Each now changes only what it concerns; the error is made at the first one, then only its text
  changes, so a field without an error makes no icon.
- **Lists are built once and changed in place**, instead of in every callback as they appeared (each input runs its
  callback as a component connects): a calendar's 42 days (462 made as it connected, and again for each day chosen),
  a tag input's chips, a pagination's buttons (42 as it appeared), steps, a timeline, a chip group, a breadcrumb, an
  avatar group, a slider's marks, a select's options, a rating's stars (30 for 5), a skeleton's lines and a side nav's
  items. A code block colours its code once.
- **`jl-date-picker` makes its calendar when it first opens**, and **`jl-menu` its items**; **`jl-load-state`** makes
  its skeleton only when it shows.
- **`jl-combobox` and `jl-command-palette` keep one element per option while people type**: each keystroke made every
  option and its icon again, and each arrow key rewrote every option. They now move the options, and an arrow key
  changes the old and the new active one.
- **`jl-table` sorts by moving its rows**: a sort drew every row again, with its icons, badges and open details. Each
  row's sort value is read once per sort, and ticking or opening one row changes that row only.
- **`jl-flow` drags only what moves**: each pointer move drew every edge again, and a drop every node; only the dragged
  node's edges now follow it.
- **`jl-tabs` and `jl-segmented` place their indicator at the next frame**: each input read the layout right after a
  change, about five times as one appeared, and a tab change or a `size` made every tab or segment again.
  **`jl-tooltip`** reads its anchor once per scroll.
- **Dates and numbers are written with one `Intl` formatter per language and options** (`lib/intl.ts`): a calendar
  page made sixteen per drawing, a table one per number or date cell; the table sorts its text with one
  `Intl.Collator`, and its select-all box no longer compares every selected row with every row shown.
- **`jl-input` checks its validity only for what can change it** (19 checks as it appeared, now 11), and a password's
  show/hide button said "Hide the password" while it was hidden: it now says what pressing it does.
- **`jl-button` moves its content only between its button and its link**: `disabled`, `target` and `download` each
  moved it again. **`jl-alert`** with its own icon no longer draws its tone's icon first.

### Worth a look when you update

- An autosized `jl-textarea` grows with its text where the browser has `field-sizing` (Chrome 123, Safari 26.2,
  Firefox 152 on); in an older one it keeps its `rows` height, and scrolls.
- A list given again as the same array object (`select.options`, `segmented.options`, `chipGroup.options`,
  `steps.items`, `timeline.items`, `menu.items`, `breadcrumb.items`, `avatarGroup.items`, `slider.marks`,
  `sideNav.sections`) draws nothing: give a new array, as views do, rather than changing one in place.
- `jl-table`'s rows lose their `data-selected`, `data-sorted` and `data-expanded` attributes, which the CSS read: a
  style an app put on them reads the row's ticked box (`:has(:checked)`), the heading's `aria-sort` or the chevron's
  `aria-expanded` instead. A column sorted by the page but not sortable no longer darkens its heading.
- `--icon-size` set on an element applies to every `jl-icon` inside it, over their `size`.
- After a click on `jl-rating`, the preview under the pointer stays until the pointer leaves.

## 0.12.1 (2026-11-09)

A side nav whose header and footer stay put, and a tree that adds a page without drawing itself again.

### Fixed

- **`jl-side-nav` keeps its header slot and its bottom in place**: a list of items longer than the nav scrolled the
  whole nav, taking the brand and the account (and the fold button) off screen, so folding the nav or reaching the
  settings meant scrolling back to the top. The sections now take the room between them and scroll there alone, with a
  scrollbar gutter so the rows do not shift as it comes and goes
  ([#4](https://github.com/bioleyl/jlib/issues/4)).
- **A short list keeps to the top of the nav**: the sections no longer spread over the room they now hold, so the
  items stay under their heading and the footer stays at the bottom.
- **`jl-tree` adds a page without drawing the tree again**: each page a loader gave, the spinner before it and an
  error drew every row the tree held again, twice per page, then laid the whole tree out again to give its row the
  focus. A tree of a few hundred items froze the page for a moment at each "Show more" and each folder opened, longer
  as it grew (over 300 ms per press at 900 rows). Only the page's rows and the row that ends their level are drawn
  now; the others, and the focus, stay as they are.

### Worth a look when you update

- A style put into the side nav's shadow root to keep its header and footer still (`nav { overflow: hidden }`,
  `.sections { flex: 1; min-height: 0; overflow-y: auto }`) can go.

## 0.12.0 (2026-11-07)

The skills for coding agents, rewritten for an agent that has never seen jlib, and installable in any agent; Enter in
a field submits its form, as in a native one; and dialogs, drawers, split views and tables scroll with one scrollbar.
Two changes ask for a look before updating (a minor version, as jlib is before 1.0): the Claude Code plugin is now
`jlib-official`, and a form that submitted on Enter by hand now submits twice.

### Changed

- **Enter in a field submits its form**, as in a native field: `jl-input` (after its `enter` event),
  `jl-number-input` and `jl-date-picker` (once the typed text is taken), `jl-search`, and `jl-combobox` and
  `jl-tag-input` when Enter chose or added nothing. Their native field, in a shadow root, belongs to no form, so the
  browser's own submission never reached the page's form, and apps wired it by hand. A textarea keeps Enter for a new
  line.
- **The `jlib` plugin is now `jlib-official`**, and its skill is written for an agent that has never seen jlib:
  `SKILL.md` holds the model (what other UI kits' habits become in jlib), a complete view, fifteen named rules, where
  to look and a self-check to run before delivering; its references cover setup, views, the frame and its pages,
  lists, forms, states and feedback, theming, texts, tests, server rendering, the API beside the components, the
  mistakes agents make with jlib (several found in apps built on it), and a whole app in recipes. Every example
  type-checks, and the recipes' app runs on the published package, its tests passing.
- **`syware-ux`** is rewritten the same way: the principles, twenty-six named rules, the mistakes generic web habits
  cause, the patterns applied with jlib's components, and the checklist as its self-check.
- **The plugins bring what they need**: `jlib-official` installs Jadis's `jadis-official`, and `syware-ux` installs
  `jlib-official`. Claude Code needs Jadis's marketplace for it: `/plugin marketplace add bioleyl/jadis`.

### Added

- **A reference per component in the skill**, written from its documentation page by `npm run generate`: its
  properties, events, slots, methods, styling, typing and examples, with its JSX typed, read offline. And **every
  pattern page in full** in `syware-ux`.
- **skills.sh**: `npx skills add bioleyl/jlib` finds both skills.
- **`install-skill.sh`**, which asks which skills (with `jadis-official`) and where (`~/.agents/skills`,
  `~/.claude/skills`, the project's `.agents/skills` or `.claude/skills`, another folder), copies them or links them
  to a clone, and takes options to run without questions. It works piped from curl, in dash, bash and busybox sh.

### Fixed

- **`jl-dialog`, `jl-drawer`, `jl-split-view` and `jl-table`** contain what they scroll: an absolutely positioned
  part of their content (`jl-kbd`'s spoken keys, anything `.sr-only`) took the dialog, or a box around the component,
  as its box, and stretched its scroll area too, a second scrollbar beside the body's
  ([#3](https://github.com/bioleyl/jlib/issues/3)).
- **The site's JSX snippets** write every component by its class, children included, with values typed by each
  component's props (a number, a list); the **Getting started** guide no longer says that a class cannot take
  children in JSX: it can.

### Worth a look when you update

- A form that submitted on Enter by hand (`onEnter={() => form.requestSubmit()}` on its fields, a listener for
  `enter` or `keydown` that calls `requestSubmit()`) now submits twice: remove that code, then
  `npm install @syware/jlib@^0.12.0`.
- In Claude Code, replace the plugin: `/plugin uninstall jlib@jlib`, `/plugin marketplace add bioleyl/jadis`, then
  `/plugin install jlib-official@jlib` (or `syware-ux@jlib`, which brings it). A project's `.claude/settings.json`
  that enables `jlib@jlib` enables `jlib-official@jlib` instead, with Jadis's marketplace beside jlib's.
- Instructions that load the skill by name (`CLAUDE.md`, `AGENTS.md`) name `jlib-official`.
- A wrapper positioned around a dialog's content to keep a second scrollbar away (`position: relative`, as #3
  suggested) can go.

## 0.11.1 (2026-11-06)

Links an app follows itself, for an app whose router navigates in code (Jadis's `goto`) rather than by addresses; a
side nav whose long labels and fold button keep to its width; and no more reports in Chrome's Issues panel about
jlib's fields.

### Added

- **`jl-link`'s `interactive`**: without an `href`, the link fires `press` when it is followed, by a click or Enter,
  and the app goes there itself. It stays a link to the keyboard and to screen readers.
- **`jl-breadcrumb`'s `select`**: an item with an `id` instead of an `href` is followed by the app; the breadcrumb is
  typed by those ids (`JlBreadcrumb<'orders' | 'order'>`).
- **`jl-page`'s `backable`**: the back link shows without an address, and pressing it fires `back`.
- **`jl-facts`' `select`**: a fact with an `id` instead of an `href` is a link the app follows.

### Fixed

- **`jl-side-nav`'s long labels** end in "…" inside the nav: a label longer than the nav widened its section past
  the nav's edge, where the row was cut off, in the drawer of a phone too
  ([#1](https://github.com/bioleyl/jlib/issues/1)).
- **`jl-side-nav`'s fold button** spans the nav like its rows, its icon and label where theirs are, the icon centred
  in the rail: it was as narrow as its label, and an app could not widen it. It is a medium button now, in the
  rows' text size, no longer a small one ([#2](https://github.com/bioleyl/jlib/issues/2)).
- **`jl-select`** draws its options again only when they change: a new value or placeholder redrew every option, and
  options given and then a value, in one go, made Chrome's customizable select report each option it had drawn first
  as "The `<option>` element allows only non-interactive phrasing content" in its Issues panel.
- **The native fields inside the components** have an id: each one a page showed (a search, a select, a checkbox…)
  was reported in Chrome's Issues panel as "A form field element has neither an `id` nor a `name` attribute".

### Worth a look when you update

- Nothing to change: `npm install @syware/jlib@^0.11.1`.
- An app whose router navigates in code can give its links no `href` and follow their events instead: an
  `interactive` `jl-link` fires `press`, a `jl-breadcrumb` item or a `jl-facts` fact with an `id` fires `select`, and
  a `backable` `jl-page` fires `back`. The `jlib` skill lists them.
- A collapsible `jl-side-nav`'s fold button spans the nav now, a medium button in the rows' text size: an app that
  turned `collapsible` off to fold the nav with a button of its own, in the `footer` slot, can turn it back on.

## 0.11.0 (2026-11-02)

Pages rendered on a server, with Jadis 1.7's server rendering; a Forms guide whose form asks before it is left; and
checked on Jadis 1.8, where the instances of a component share one stylesheet.

### Added

- **Pages rendered on a server**: jlib's components render in happy-dom, the server-side DOM of Jadis 1.7's server
  rendering (`@jadis/core/server`, `@jadis/fastify`), and the browser takes the page over. Where the DOM has no
  `attachInternals`, they get inert internals. The `jlib` skill tells an app what rendering on a server asks of it.
- **A live example of `guardLeave()`**: the documentation site's Forms guide guards its form, which the forms pattern
  points to. Change a field, then follow a link or press Back, and the router waits for "Leave without saving?". The
  `jlib` skill tells an app's pages to guard their forms the same way.
- **`jl-page-outlet`'s `--line-top`**: how far from the top of the window its line stays once the page scrolls, the
  height of a sticky bar above the outlet. The line stuck to the very top, behind such a bar.

### Changed

- **Checked on Jadis 1.8**: the tests and the documentation site run on `@jadis/core` 1.8, where a component's
  instances share one stylesheet instead of a `<style>` each. Every page of the site looks as it did on 1.6. jlib
  still asks for `^1.6.0`: it uses nothing newer.
- **`jl-icon`** draws an icon registered after it upgraded, at the end of the task, before the browser paints: icons a
  server wrote in the page upgrade with the components, often before the page registers them.

### Fixed

- **The documentation site's loading line** runs along the top of the content, under the header: it crossed the first
  lines of the page, and hid behind the header once the page scrolled. The outlet sits flush with the top of the
  content, the room around a page being the page's, as `jl-page-outlet`'s page now advises.

### Worth a look when you update

- Nothing to change for an app on Jadis 1.6: `npm install @syware/jlib@^0.11.0`.
- Rendering pages on a server needs Jadis 1.7 or later: read the `jlib` skill's "Rendering pages on a server", and
  Jadis's Server Rendering section. The page's stylesheet imports jlib's tokens (`@import '@syware/jlib/tokens.css'`),
  and an element of the page's shell gets a `display` only while `:not(:defined)`.
- On Jadis 1.8, a component's CSS is one stylesheet that every instance's shadow root adopts: a `<style>` that an app
  puts in a jl-* component's shadow root after it has rendered now comes before the component's CSS, and loses to it
  at equal specificity. Style jlib through the `--jl-*` tokens and `::part()`, as before.

## 0.10.0 (2026-11-01)

On Jadis 1.6: pages that show once they have their data (`jl-page-outlet`), a stack for a form's fields, smaller
stylesheets, and Claude Code plugins that teach Claude to build apps on jlib.

### Added

- **`jl-page-outlet`**: where an app's pages show. A new page loads out of sight while the current one stays, usable,
  under a line that says the next one is on its way; it takes the current one's place once its load states have
  their data (or after `max-wait`, 3 seconds), so a page never shows half drawn. It is the router's way to show its
  pages: `router.mountOn(outlet, { show: (page) => outlet.show(page) })` (Jadis 1.6). Its `show` event says when a
  page took its place.
- **`jl-loading-bar`**: the line alone, for the other waits. Nothing for 150 milliseconds (`delay`), then growing
  from the start, fast then slower, never at the end while `active`; it runs to the end and fades when the wait
  ends. Still with reduced motion.
- **`jl-stack`**: its children one under the other with one space between them (`gap`: `sm`, `md`, `lg`), the layout
  of a form's fields, on a page as in a dialog: `jl-dialog` frames its body and lays out nothing.
- **`jl-load-state`'s `state` event**, with the new state, and **`JlLoadState.whenSettled(root, signal?)`**, which
  resolves once every load state under a root that can be seen, in shadow roots too, has left `loading`.
- **The changelog on the documentation site**: its Changelog page, in the guide, shows this file, every version as it
  is written here.
- **Claude Code plugins**: the repository is a plugin marketplace with two plugins. `jlib` teaches Claude how apps
  are built on jlib: the components and where their API is (the declarations of the installed version, its
  documentation at that version), an app's setup, Jadis in brief, theming, texts and tests, and what jlib gets wrong
  or lacks reported as an issue. `syware-ux` adds how SyWare's apps behave: the principles, the UX patterns applied
  with jlib's components, and the checklist. `/plugin marketplace add bioleyl/jlib`, then
  `/plugin install jlib@jlib` (and `syware-ux@jlib`); the site's new **Vibe coding** page says how a team gets them
  and how to ask. The plugins' version is the package's.

### Changed

- **Smaller stylesheets**: a component's CSS, imported as raw text, went into the package as the source has it,
  comments and indentation included, and no bundler minifies what is inside a string. It is imported with `?inline`
  now, as Jadis's template does, and the build minifies it: about a quarter less CSS in every app, for the same
  rules.
- **The documentation site loads a third as much**: each component's doc, each UX pattern and each design system
  page loads when its page opens, with the components it shows (the first load went from 306 to 102 kB,
  compressed), and a page shows through a `jl-page-outlet`, once its doc is there.
- **Requires Jadis 1.6** (`@jadis/core` `^1.6.0`, a peer dependency). In JSX, a component's events are now `on…`
  props, typed by their detail: `<JlButton onPress={() => this.save()} />`, `<JlSelect<Currency> onChange={(value) =>
  …} />`. A component moved in the page keeps its state, its listeners and its open popovers. The typing examples of
  the documentation listen that way.

### Fixed

- **`jl-flow`'s tidy layout and `positionAfter`**: exits that lead to the same node share one place under their node,
  instead of a column each. A node with many exits leading to a few nodes (a sort into twenty categories, each moving
  the item the same way) no longer throws the node after its last exit thousands of pixels aside.
- **`jl-command-palette`'s footer** ("to move", "to run", "to close") was in English whatever the language: it comes
  from jlib's texts now (`commandMove`, `commandRun`, `commandClose`), in French and German too.
- **`JlElement`'s `drawTexts()`** is jlib's hook, called at every connection and at each change of jlib's language:
  its documentation and the getting-started page say so, for the apps whose components extend `JlElement`.

### Worth a look when you update

- An app whose components import their CSS with `?raw` ships it as written: `?inline` (as Jadis's template and
  docs do) has Vite minify it in the build, with nothing else to change.
- Update Jadis with jlib: `npm install @jadis/core@^1.6.0 @syware/jlib@^0.10.0`, and read Jadis 1.6's own
  changes: an `on…` prop on a component listens to its name with only the first letter lowered (`onKeyDown` hears
  `keyDown`: write `onkeydown`), removal finishes a microtask later, and a move no longer runs `onDisconnect` and
  `onConnect`.
- An app that kept the current page until the next had its data (a page outlet of its own, polling the load states
  for `state="loading"`) can use `jl-page-outlet`, or `JlLoadState.whenSettled` with the router's `show`.
- An app that put each dialog's fields in a wrapper of its own (`<div class="form">` with a grid and a gap) can use
  `jl-stack`.
- A page that translated the command palette's footer itself (or hid it) can leave it to jlib's texts.
- A component of the app that extends `JlElement` and names its own method `drawTexts` gets it called by jlib too:
  rename it (`writeTexts`).

## 0.9.0 (2026-10-30)

jlib's texts in English, French and German: an app chooses its language in one line, or has jlib follow its Jadis
translator, every component drawing its texts again when the language changes.

### Added

- **Texts in French and German**: jlib translates what its components say on their own, and shows English until the
  app chooses: `jlTexts.setLocale('fr')`, a region taking its language (`fr-CH` shows French). Each language is a
  module of its own, loaded when it is chosen. `JL_LANGUAGES` lists them.
- **Texts that follow the app**: `jlTexts.follow(translator)` shows jlib's texts in the language of a Jadis
  `Translator`, now and at each of its changes. It loads them for each of the app's languages first, so they change
  with the app's own texts; every component draws its texts again, without a reload.
- **Texts a page adds or fixes**: `jlTexts.add('es', …)` adds a language jlib does not translate, all its texts (as
  they are, or their loader) or one of jlib's languages shown for it (`jlTexts.add('it', 'en')`);
  `jlTexts.fix('de-CH', { close: 'Schliessen' })` changes some texts of one language, its regions included. Both are
  checked against `DEFAULT_TEXTS`: every key, and each text's placeholders, none missing and none added. A language
  jlib has no texts for is refused, by `setLocale`, and at start by `follow` for each of the app's languages.

### Changed

- **Requires Jadis 1.5.1** (`@jadis/core` `^1.5.1`, a peer dependency): jlib's texts are a translation of Jadis 1.5, and
  each component draws them with its `useTranslation`. Update Jadis along with jlib.
- **Texts**: `setTexts()` is gone, and the `JlTexts` type with it. A page in one language calls
  `jlTexts.setLocale()`; one that kept a map of all the texts in its language drops it for jlib's own, and keeps the
  texts it wants otherwise with `jlTexts.fix()`. `jlText()` takes the parameters of each text, required by name, and
  writes a number among them the way the language writes it.
- **Text inputs**: the inputs whose default was one of jlib's texts (`label`, `empty-text`, `count-text`,
  `retry-label`, `confirm-label`…) default to `''`, which shows jlib's text in the language shown, so it changes with
  the language. Reading one gives `''` until the page sets it. `jl-auth-layout`'s `origin` is `null` until set, its
  text then jlib's; `''` still shows nothing.

### Fixed

- **Texts**: what components still said in English whatever the page's language now comes from jlib's texts: the
  heading of `guardLeave()`'s question (`leaveHeading`, "Leave without saving?"), the buttons of `jl-confirm` and
  `confirmDialog()` (`confirm` and `cancel`), the heading of a failed `jl-load-state` (`loadStateHeading`) and the
  foot of `jl-auth-layout` (`authOrigin`); and what screen readers heard: a rating's value (`noRating`, `ratingOf`),
  a trail's folded crumbs (`showMoreCount`), a table's check boxes (`selectAllRows`, `selectNamed`), a side nav's
  expanders (`showPagesOf`), a flow's nodes (`node`) and its empty canvas (`flowEmpty`), a date picker's range
  errors (`chooseDateFrom`, `chooseDateUntil`), a pagination's pages and its compact status (`page`, `pageNumber`,
  `pageOfTotal`), a tag input's announcements and remove buttons (`addedNamed`, `removedNamed`, `removeNamed`).
- **Forms pattern**: `guardLeave()` is a Jadis page's `canLeave` as it is: the router waits for its answer from
  `@jadis/core` 1.5.1, which takes a `canLeave` that answers with a promise and keeps the history as it was when
  the page refuses.

### Worth a look when you update

- **This version breaks the pages that set jlib's texts**, as a minor may before 1.0: `setTexts()` and the
  `JlTexts` type are gone. A page in one language replaces `setTexts(texts)` with `jlTexts.setLocale('fr')` (a region
  works too: `fr-CH`), awaited before it draws, so nothing shows in English first; its own map of jlib's texts goes,
  and the few texts it wanted otherwise move to `jlTexts.fix()`. A page in a language jlib does not translate adds it
  with `jlTexts.add()`.
- Update Jadis with jlib: `npm install @jadis/core@^1.5.1 @syware/jlib@^0.9.0`. npm refuses an older Jadis now that
  the peer dependency asks for 1.5.1.
- `jlText()` takes each text's parameters by name: a call that left one out, or misspelt it, stops compiling.
- An input that defaulted to one of jlib's texts (`label`, `empty-text`, `count-text`, `retry-label`, `confirm-label`…)
  reads `''` until the page sets it: code that read that default to show it elsewhere asks `jlText()` instead.
- A Jadis page that guards a form sets `canLeave = guardLeave({ … })` as it is: the router waits for the answer.
  Code that refused at once and navigated again itself after the answer can go.

## 0.8.0 (2026-10-30)

Rows of a table that open on their details, and the components that hold a page's values or records typed by them:
the editor completes what they take and refuses a misspelt value.

### Added

- **Table**: rows that open on their details. `expandable="single"` keeps one row open (opening another closes it),
  `"multiple"` lets any number stay open. A press on the row or on its chevron opens it, the row staying as it is,
  and `detail` draws what comes under it, from the row, when it opens. `expanded` holds the keys of the open rows,
  `toggle` says each opening and closing, and `toggle(key, open)` does it from code. The detail lines up with the
  first column and stays in the frame when the table scrolls sideways.
- **Table**: typed by its rows. `JlTable<Order>` takes rows of the page's own type, an interface included; its
  columns (`TableColumn<Order>`), `row-key` and `sort-key` name fields of an order, which the editor completes and
  checks; its renderers, `detail` and `sort` read an order, without `cellOf`. In JSX, `<JlTable rows={orders} />`
  reads the type from the rows. A column that is not a field, such as one of actions, is named:
  `JlTable<Order, 'actions'>`.
- **Select**, **segmented control**, **radio group** and **chip group**: typed by their values.
  `JlSegmented<'list' | 'grid'>` takes options of those values only, and gives `change` and `value` as one of them
  (lists of them for the chip group). In JSX, the type can also be read from the options.
- **Menu**, **command palette**, **tab bar** and **side nav**: typed by their values or ids.
  `JlMenu<'rename' | 'delete'>` gives `select` one of them, for a `Record` of one handler per action, which
  TypeScript refuses while one is missing. A palette's records can take ids of their own form (`` `open:${string}` ``).
- The documentation shows each of these components typed, in code and in JSX, on its page (**Typing**).

### Changed

- jlib is developed on Jadis 1.4.2, whose `useChange` takes a parser for a field typed by the component's type
  parameter. The peer dependency stays `^1.4.0`: pages need not update Jadis.

### Worth a look when you update

- Nothing breaks: without a type argument, every component takes and gives text as before, and a table any field.
  `TableColumn`, `TableSort`, `TableCellRenderer`, `SelectOption` and the like take the type as an optional
  parameter, so code that names them keeps compiling.
- jlib's declarations use `NoInfer`: an app type-checks them with TypeScript 5.4 or later.
- A table of an interface's rows can drop the spread (`{ ...row }`) and `cellOf`: type the table
  (`querySelector<JlTable<Order>>`, `ref<JlTable<Order>>`, `<JlTable<Order> …/>`) and its renderers read an order.
  A typed table refuses a column `key` that is not a field: name such columns in its second type argument.
- Menus, selects and palettes handled with a `switch` on the value, or comparisons of strings, can become a
  `Record<Action, () => void>` that the compiler keeps complete.

## 0.7.0 (2026-10-27)

What the docuteam engines' pages need to move to jlib, starting with the storage engine's.

### Added

- **Facts** (`jl-facts`): the facts about one thing, label and value, such as an archived object's kind, size and
  digest. A fact without a value is left out, and an element with none takes no room. Values can be code (monospace,
  broken anywhere) or links; `orientation="vertical"` puts each label over its value, the facts side by side.
- **Tree**: a `loader` loads it a level at a time and a page at a time, for trees too large to give at once: the
  roots first, a `lazy` folder's children when it opens, the next page from the **Show 75 more** row that ends a
  level, and again from the row of a level that failed. `reveal(path)` opens the folders down to an item, loading
  what it needs on the way, and selects it; `reload()` starts again. Items take an `href` (the row is a link, which a
  middle click opens in a new tab) and a `hint` (a tooltip). Every text the tree shows can be set: `empty-text`,
  `loading-text`, `more-text`, `error-text`, `retry-label`.
- **Code block**: `max-height`, past which the code scrolls under its header, the copy button staying in view.
- **Side nav**: `collapsible` adds a button at its bottom that folds it into its rail and unfolds it (`collapse`
  says so, for the app to remember it); its texts are `collapse-label` and `expand-label`. The rail is now said by
  the `rail` attribute on the host, whose styles read it.
- **App shell**: in its drawer, on a narrow screen, a side nav shows whole even when it is folded on a wide one.
- **App shell**: `narrow-header` keeps the top bar to narrow screens, where it holds the menu button and the app's
  name, as the navigation pattern lays it out; wide, the side nav's header names the app.
- **Button**: `download`, with an `href`: saves what it points to as a file of that name instead of opening it.
- **Texts**: what the components say on their own (close and clear buttons, "Show more", a file drop's refusals,
  the labels screen readers hear, the defaults of their text inputs) comes from one registry: `setTexts({...})`
  gives them in the page's language, once, before it draws; `DEFAULT_TEXTS` lists them in English. `download()`'s
  texts follow it (`downloadTexts()`).
- **App icon**: `setFavicon(icon)` makes the app's icon the page's favicon, the tile `jl-app-icon` draws, in the
  theme's `--jl-brand` (a page's own theme shows in the browser's tab too).
- **Input list** (`jl-input-list`): a field that takes several values, each in a row of its own, typed (any input
  type, or a text area) or picked from options; rows are added and removed, up to `max`. Its texts can be set.
- **Load more** (`jl-load-more`): the end of a long list read a page at a time, "30 of 120" and a **Show more**
  button (`more`), its spinner while the next page comes; it takes no room once the whole list shows.
- **Toast**: `working` and `progress` show the progress of the work it tells about, and `toast()`'s handle can
  `update()` it while it shows (its text, tone, progress, action…).
- `download(url, { title })`: a file fetched with its progress in a toast (the time the server takes to prepare it,
  the bytes received, a bar when the size is known), saved under the server's name; **Cancel** stops it, and its
  texts can be set.
- **Facts**: a fact with a `key` is drawn by the renderer of that key (`renderers`): a badge, links, a list.
- **Table**: a column's `description` names a field shown as a quieter line under the value; the `datetime`
  format shows a date with its time; `cellOf<Row>()` writes a renderer for the page's own type of row; a column's
  `wrap` breaks long text over lines instead of widening the table; `marked` rows (a search's matches) carry a bar
  and a shade.
- **Tree**: an item's `badge`, a count or a short word after its label.
- **Side nav**: an item's `target`, `_blank` opening its link in a new tab.
- **Steps**: a step can be `failed` (a payment refused, a transaction rolled back): an × in the danger colour, and
  screen readers hear that it failed.
- **File drop**: `add(files)` takes files as a drop would, for files dropped elsewhere on the page.
- **Command palette**: it can search the app's data. `search` says what was typed once typing pauses (`debounce`),
  and an empty text when it opens; the page answers with commands marked `result`, listed as it gave them after the
  commands the text matches (records whose title holds it, "Open" for an ID pasted whole), with `loading` on while
  it looks.
- **Command palette**: a command's `description` says what it is, quieter, beside its label (a record's type, a
  person's username), to tell apart two of one name.

### Fixed

- Every component can be created in jsdom, where pages run their unit tests: the app shell, the split view, tabs and
  the segmented control no longer fail for want of `ResizeObserver` (jsdom has no layout: they watch nothing), and
  the form controls (input, select, checkbox, file drop…) no longer fail for want of the form methods of the
  element's internals (they keep no form value there, and find every value valid).

### Changed

- **Requires Jadis 1.4** (`@jadis/core` `^1.4.0`, a peer dependency): the components find their children with
  `useRefs`' `ref(Class)`, new in 1.4. Update Jadis along with jlib; nothing else changes for pages.
- **Select**: with a mouse, in Chrome and Edge, its open list looks like the combobox's: a panel with a shadow,
  rounded rows that light up under the pointer and the arrows, a check at the end of the chosen one, and quiet group
  headings. It stays the browser's own select (keyboard, type-ahead, form); touch screens keep the platform's sheet,
  and other browsers their own list. The chevron turns while the list is open.

### Worth a look when you update

- Update Jadis to 1.4 along with jlib. 1.4.1 is recommended: with it, a component written by its class takes
  children in JSX (`<JlDialog>…</JlDialog>`), its inputs type-checked.
- An app in another language calls `setTexts` once at start, before its first component is created: the components
  read their default texts when they are made. Attributes written on every element only to translate a default can
  go.
- An app that folds the side nav with a button of its own can use `collapsible`, and keep the choice from `collapse`.
- Styles that read `jl-side-nav[collapsed]` to style around the rail should read `jl-side-nav[rail]`: in the app
  shell's drawer, a folded side nav shows whole.
- An app shell whose top bar repeats the side nav's header on wide screens can take `narrow-header`.
- A toast that a page dismissed and showed again to report progress can `update()` instead.
- Unit tests that stubbed `ResizeObserver` or `ElementInternals` for jlib can drop the stubs.

No property, event or method was removed or renamed.

## 0.6.0 (2026-10-26)

What swai and swstock still worked around, now jlib's, and one icon per app.

### Added

- **App icon** (`jl-app-icon`): an app's own icon, its glyph in white on a rounded tile of the brand's blue: one
  family for every SyWare app, each telling itself apart where a word does not fit (a folded side nav, a phone's top
  bar, a browser tab). The Logo page says how the apps use it, and keeps the SyWare logo for the company.
- **Auth layout** (`jl-auth-layout`): the sign-in screen every SyWare app shares. The app's brand, a headline whose
  `*words*` take the brand's blue, a sentence, three points and "Made in Switzerland by SyWare" on a dark panel,
  with the SyWare mark large and faint; the form beside it. On a phone, a band with the brand above the form.
- **Split view**: `stack-below` and `pane`. Narrower than `stack-below` pixels, it shows one pane at a time, the
  one `pane` names: a list and the item opened from it become two pages on a phone. The attribute `stacked`, the
  event `stack` and `isStacked()` say when.
- **App shell**: a shell that fills the window writes the height of its tab bar, while it shows, as
  `--jl-shell-bottom` on the document. Toasts keep above it by themselves; a page's floating bars can too.
- **Toaster**: `--edge-bottom`, the distance from the bottom for the bottom placements.
- **Account button**: `current`, while the person's account page is the one shown.
- Token `--jl-on-brand`: what is drawn on the brand's blue, white in both themes.

### Fixed

- **Page**: what a page held with `position: fixed` (a bar along the bottom, a floating button) was fixed to the
  page instead of the window: its padding followed the page's width with a container query, and a size container
  holds what is fixed inside it. The padding now follows the screen's width.
- **Toaster**: on a phone, bottom toasts no longer hide behind an app shell's tab bar.
- **Load state**: a load overtaken by a later one (a search typed on, a poll during a reload) drew its data over
  the later one's, or left the error showing; it now draws nothing, and the latest load decides.
- **Tooltip**: a scroll that started on a word or an icon opened its bubble; a tap does now, a scroll does not. A
  long press on a trigger whose tooltip has no text was swallowed; it stays a press. A pending long press could
  throw once the tooltip left the page.
- **Tooltip**, **menu**: over a button with an `href`, they named and described its hidden inner button instead of
  the link people see, so the link's own title still showed and its long-press menu was blocked.
- **Badge**: a state given with `showStatus()` went back to the attributes' when the badge moved in the page.
- `guardLeave()`: asked twice at once (Back pressed twice), it opened two dialogs; it asks once. Its function no
  longer asks once `signal` ended the guard.
- `formatRelativeTime()` counts days by the calendar ("22 hours ago" for this morning seen tonight, not
  "yesterday"), and gives "" for a date that is not one instead of throwing. `formatDuration()` chooses the unit
  once rounded ("1 min", never "60 secs") and gives "" for what is not a number.
- **Command palette**: on touch screens, its field's text is 16 pixels like every field's, so phones do not zoom in.

### Worth a look when you update

- Pages whose floating bars sat inside a `jl-page` with a workaround can put them back.
- An app shell with a tab bar now lifts bottom toasts on phones; remove any rule of your own that did it.

No property, event or method was removed or renamed.

## 0.5.1 (2026-10-26)

### Fixed

- **Tooltip**: over a button with a `hint`, the browser's own tooltip showed a moment after the bubble, one over the
  other. While the pointer or the focus is on its trigger, the tooltip now sets the trigger's `title` aside, and
  gives it back when the pointer leaves.
- **Tooltip** on touch screens, which have no hover: it never showed. Pressing and holding the trigger now shows
  the bubble (the press does not act), which stays 1.5 seconds after the finger lifts; a trigger that does nothing
  on a tap, such as a word, shows or hides it on a tap. A tap elsewhere puts it away.

## 0.5.0 (2026-10-26)

What swai and swstock each wrote for themselves, made one for every app, and the UX patterns that say how SyWare
apps behave.

### Added

- **Page** (`jl-page`): a page of an app. Its header holds a back link named after the page it leads to (`back`,
  `back-label`), the heading, a sentence or the facts that identify its subject, the status (slot `meta`) and the
  actions; the content is centred at one of four widths (`width`: `form`, `standard`, `wide`, `full`). With
  `app-name` it names the browser tab after its heading: "Order #3 · swstock".
- **Search button** (`jl-search-button`): what opens the command palette, a search field to press with the palette's
  keys (Ctrl K, ⌘K); `compact` for a folded side nav or a phone's top bar. Touch screens show no keys.
- **Account button** (`jl-account-button`): the person signed in, avatar, name and role, at the foot of the side nav
  or (`compact`) in a phone's top bar; a link to their account with `href`, a button otherwise.
- **Load state** (`jl-load-state`): what a list shows while its data comes (nothing for 300 ms, then a skeleton of
  rows, cards or lines), when there is none (slot `empty`), and when it failed (what failed, and Try again).
  `load({ fetch, draw, isEmpty })` moves between the states; a later load keeps the content while it refreshes.
- **Badge**: `hint`, what the state means as a tooltip, and `showStatus(look)`, which shows a state from an app's
  map of them. The type `StatusLook` (`label`, `tone`, `icon`, `hint`) is for those maps.
- `guardLeave({ isDirty, signal })`: closing the tab with changes not saved asks the browser's question, and the
  function it returns asks "Leave without saving?" in the page, for the router to call before it moves on.
- `formatDuration(milliseconds, locale)` and `formatRelativeTime(date, now, locale)`: "< 1 sec", "3 mins",
  "2 hrs 10 mins"; "now", "5 minutes ago", "yesterday", then "12 Mar", in the reader's language.
- Tokens: `--jl-page-form`, `--jl-page-standard` and `--jl-page-wide` (720, 1120 and 1400 pixels), the widest a
  page gets; `--jl-control-font`, the text people type in fields.
- Documentation: **UX patterns**, beside the design system: navigation, page layout, lists and tables, actions,
  forms, loading and errors, feedback, confirm and undo, dialogs and panels, status, search and shortcuts, phones,
  accounts, and a checklist, each with live do's and don'ts.

### Changed

- On touch screens (`pointer: coarse`), controls are 36, 44 and 48 pixels high instead of 30, 36 and 44, and the
  text of fields is 16 pixels, so a finger hits them and phones do not zoom in when a field takes the focus.
- **Toaster**: a toast with an action, or an error, stays 8 seconds instead of 5 when its options give no
  `duration`.

### Worth a look when you update

- Pages on phones and tablets: controls are taller there, and fields' text larger. Check rows of controls in narrow
  places.
- Error toasts and toasts with an action stay longer, unless they set their `duration`.

No property, event or method was removed or renamed.

## 0.4.0 (2026-10-26)

### Added

- **Tab bar** (`jl-tab-bar`): the bar along the bottom of a phone, with the three to five main places of an app, an
  icon over a label, a count over the icon, and the current place in the accent on a pill. Items with an `href` are
  links, the others buttons; both fire `select`. `more` adds a last button that fires `more`.
- **App shell**: slot `tabs`, a bar along the bottom (a `jl-tab-bar`) shown only when narrow, under the drawer; a tab
  bar's `more` opens the drawer.
- **Chip group** (`jl-chip-group`): a row of chips to choose from, one as radios or several (`multiple`), with icons
  and counts, the arrow keys, a row that scrolls sideways when narrow (or `wrap`), three sizes and form support
  (`name`, `required`). `value` and `change` are lists.
- **Button**: `href` (and `target`) make it a real link with the same look: a middle click opens a new tab, the address
  shows on hover, and `press` still fires. A disabled link loses its address.
- **Alert**: `description`, the message as plain text for pages that set it from code; the default slot keeps the
  links and markup. Empty parts no longer leave a blank line.
- **Input**: `inputmode`, the keyboard a phone shows for the field (`numeric` for a barcode, `decimal` for a price),
  as a native input's.

### Fixed

- **Chip** and **tag input**: the accents on capitals (É, Â, Ö, Î) were cut off at the top of the label.
- **App shell**: on a narrow screen, what the page lifted with `z-index` (a sticky bar, a floating button) showed
  above the open drawer and its scrim. The main area is now its own stacking context.
- Components can be created in jsdom, which runs many apps' unit tests: the design tokens go in a style element
  where the document takes no constructed stylesheet, instead of failing with "adoptedStyleSheets is not iterable".

## 0.3.0 (2026-10-26)

What SyWare's swai needed to drop its own components for jlib's.

### `jl-flow`: runs, problems, details and drops

- A node can show how a run went: `status` (`running`, `done`, `waiting`, `failed`) as a round mark and a ring or
  border, and `taken`, the exit it left by. That exit, and its edges to nodes that ran, stand out.
- `problem` marks a node with something to fix, with the text as its explanation (also for screen readers).
- `detail` adds a third line under a dashed rule: what the node is set to do. Such a node is 96 pixels tall instead
  of 64; rows of the layout are as tall as their tallest node.
- `color` gives a node's icon a colour of the page's own (`var(--my-ai)`), for kinds the tones do not cover.
- `drop-type` names a drag-and-drop type the canvas takes: something dragged from the page and dropped on it emits
  `drop`, with what it carried and where the node goes.
- New methods: `reveal(id)` brings a node into view, `centerPosition()` says where a node added without a place goes,
  and `positionAfter(from, port)` where + would put a node after an exit.
- New parts: `detail`, `status`, `problem`, and `taken` on edges.

### Added

- **Switch**: `hide-label` keeps the label for screen readers only, for a switch whose meaning the page shows beside
  it.
- **Input** and **search**: an `enter` event when Enter is pressed in the field. The search's `clear()` is public.
- **Accordion item**: `description`, a quieter line under the heading, and an `icon` slot for a richer icon.
- **Stat**: `tone` colours its icon.
- **Segmented control**: an option's `badge`, a count or a short word after its label.
- `BASE_STYLES`, `CONTROL_STYLES` and `FLOATING_STYLES` are exported, for the components an app writes itself (see
  Theming).

### Changed

- **Select**: a `value` that no option has (a choice since removed, options still loading) shows as an option of its
  own, first, and the form keeps it. It used to show the placeholder or the first option, and the form sent that.

### Worth a look when you update

- Selects whose value is not among their options now show that value instead of the placeholder.
- Flows with `detail` on some nodes lay out with taller rows.

No property, event or method was removed or renamed.

## 0.2.0 (2026-10-26)

### New: a flow editor, `jl-flow`

Nodes joined by edges, to edit: the steps of a workflow, the stages of a pipeline. Made generic from SyWare's
workflow editor.

- The graph is plain data: nodes (a label, a position, and optionally an icon, a tone, a description and exits) and
  edges. Every edit emits the whole new graph in `change`, ready to save.
- People drag nodes, draw an edge from an exit to a node, select and remove edges and nodes, and move and zoom the
  view. With the keyboard, the arrows move a node and Delete removes it.
- `+` on a free exit, or an edge dropped on empty space, emits `add` with where the node should go: the page adds the
  node it wants.
- The wand button (or `layout()`) lays the nodes out again, in rows from the starts down; a loop does not push rows
  down.
- Nodes, exits and edges can be restyled with `::part()`, and `readonly` is for people who only look.
- About 8.8 kB gzipped, and tree-shaken: a page that does not use it does not pay for it.

### Changed, after a UX review

- **Date picker**: the field shows the date in digits, in the locale's order (`25.10.2026`, `10/25/2026`), and takes
  it typed that way, with any separators or none (`25102026`), or year first. Phones show their number keys, and
  letters are refused. Without a placeholder, the field shows the pattern (`dd.mm.yyyy`). `value` and the form still
  hold the ISO date.
- **Toast**: tinted by its tone, as `jl-alert` is, with its tone's icon filled: success, information, warning and
  error read at a glance.
- **Alert**: its tone's icon is filled too.
- **Steps**: the current step's label is in the accent colour, and on a phone it keeps clear of the next step.
- **Timeline**: the time stands beside the marker, in a column, next to its event.
- **Timeline and vertical steps**: the line runs through the centre of the markers.

### Added

- `jl-icon` `filled`: a sign in a circle or a triangle (`circle-check`, `triangle-alert`…) drawn as a solid badge;
  `--cutout` colours the sign.
- `TONE_ICON_FILLED`: which tones' icons read well filled.

### Worth a look when you update

- Date pickers show dates in digits instead of with the month name ("Oct 25, 2026"), and show the date pattern when
  they have no placeholder.
- Toasts with a tone are tinted, and their tone icons are filled; so are alerts' icons.

No property, event or method was removed or renamed.

## 0.1.3 (2026-10-26)

- Published from GitHub: npm stages each version, with a provenance statement linking it to the run that built it,
  and a maintainer approves it.

## 0.1.0 (2026-10-26)

- The first version: 61 components in atomic design (atoms, molecules, organisms, templates), each one tree-shaken,
  with the design tokens, and the documentation site.
