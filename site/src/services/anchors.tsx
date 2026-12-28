import { Bus } from '@jadis/core';
import { JlLoadState } from '@syware/jlib';
import { deepActiveElement } from '@syware/jlib/lib/trigger';

import { freeSlug, slugOf, subtitleSlug } from '../lib/anchors';
import styles from '../styles/anchors.css?inline';

import type { JlPageOutlet } from '@syware/jlib';
import type { PagePlace } from '../types/anchors.types';

// The titles a link can point at; the page's own title (h1) is the page.
const TITLE = 'h2';
const PLACES = 'h2, h3';
const PAGE_TITLE = 'h1';
// A subtitle that repeats under every title (a version's Added, Fixed) can be linked to, but does not fill the outline.
const NOT_IN_OUTLINE = '[data-outline="off"]';
const TYPED_IN = 'input, textarea';
// What shows other people's markup: an example's headings are the example's, not the page's.
const NOT_THE_PAGE = '.example-root, .preview-area, site-playground';
const ANCHOR = 'anchor';
const ANCHOR_MARK = '#';
const ANCHOR_LABEL = 'Link to this section';
const HASH = '#';

/** One sheet for every shadow root that holds a title: the pages, the examples, the API tables. */
const sheet = new CSSStyleSheet();
sheet.replaceSync(styles);

/** The places of the page that shows, by name. A page's titles live in several shadow roots: no id lookup finds them. */
const places = new Map<string, HTMLElement>();

/** Says, once a page that shows has its anchors, its titles and subtitles in its order: the page's outline lists them. */
export const placesBus = new Bus<{ change: PagePlace[] }>();

/** The elements under a node as the page shows them, shadow roots first, without what shows other markup. */
function shownElements(parent: ParentNode): Element[] {
  return [...parent.children]
    .filter((child) => !child.matches(NOT_THE_PAGE))
    .flatMap((child) => [
      child,
      ...(child.shadowRoot === null ? [] : shownElements(child.shadowRoot)),
      ...shownElements(child),
    ]);
}

/** The root a title is drawn in gets the anchors' styles, once. */
function styleRootOf(title: HTMLElement): void {
  const root = title.getRootNode();
  if (root instanceof ShadowRoot && !root.adoptedStyleSheets.includes(sheet)) {
    root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
  }
}

/** Names a title and puts its link beside it. */
function anchor(title: HTMLElement, slug: string): void {
  title.id = slug;
  styleRootOf(title);
  title.append(
    <a class={ANCHOR} href={`${HASH}${slug}`} aria-label={ANCHOR_LABEL}>
      {ANCHOR_MARK}
    </a>
  );
  places.set(slug, title);
}

/** The titles of a page that match, in its order. It draws in its shadow root; one that loads late holds the real one. */
const titlesOf = (page: HTMLElement, selector: string): HTMLElement[] =>
  [...(page.shadowRoot === null ? [] : shownElements(page.shadowRoot)), ...shownElements(page)].filter(
    (element): element is HTMLElement => element instanceof HTMLElement && element.matches(selector)
  );

/** Gives every title and subtitle of the page its name and its link, in the order the page shows them. */
function anchorPage(page: HTMLElement): void {
  places.clear();
  const titles = titlesOf(page, PLACES);
  // The title the subtitles that follow stand under.
  const under = { title: '' };
  const named: PagePlace[] = [];
  for (const title of titles) {
    // Drawn again for a page shown again: the link of the last time is not part of the title.
    title.querySelector(`.${ANCHOR}`)?.remove();
    const text = title.textContent ?? '';
    const isTitle = title.matches(TITLE);
    const slug = isTitle ? slugOf(text) : subtitleSlug(under.title, text);
    if (slug !== '' && text.trim() !== '') {
      const free = freeSlug(slug, new Set(places.keys()));
      anchor(title, free);
      if (!title.matches(NOT_IN_OUTLINE)) {
        named.push({ element: title, kind: isTitle ? 'title' : 'subtitle', slug: free, text: text.trim() });
      }
      under.title = isTitle ? free : under.title;
    }
  }
  placesBus.emit('change', named);
}

/** The place the address names; none for an address without one, or with one the page lacks. */
const namedPlace = (): HTMLElement | undefined =>
  places.get(decodeURIComponent(window.location.hash.slice(HASH.length)));

/** Brings the place the address names into view; without one, nothing moves. */
const showNamedPlace = (): void => namedPlace()?.scrollIntoView({ block: 'start' });

/**
 * Puts the focus on the title of what was opened, as a page the browser loads starts from its top: a screen reader
 * reads it, and the next Tab goes into the page. Someone typing meanwhile (the navigation's filter) keeps the field.
 */
function focusTitle(page: HTMLElement): void {
  const title = namedPlace() ?? titlesOf(page, PAGE_TITLE)[0];
  if (title === undefined || deepActiveElement(document)?.matches(TYPED_IN) === true) {
    return;
  }
  title.tabIndex = -1;
  styleRootOf(title);
  title.focus({ preventScroll: true });
}

/** The place a link points at (`#api-events`), or nothing for a link elsewhere, or to `#` alone. */
function placeOfLink(link: HTMLAnchorElement): string {
  const href = link.getAttribute('href') ?? '';
  return href.startsWith(HASH) ? decodeURIComponent(href.slice(HASH.length)) : '';
}

/**
 * A press on a link to a place of the page, a title's own or the outline's, names the place in the address, to copy
 * and send, and brings it into view.
 */
function followAnchor(event: MouseEvent): void {
  const link = event
    .composedPath()
    .find(
      (target): target is HTMLAnchorElement =>
        target instanceof HTMLAnchorElement && places.has(placeOfLink(target))
    );
  if (link === undefined) {
    return;
  }
  window.history.replaceState(window.history.state, '', link.getAttribute('href'));
  showNamedPlace();
}

/**
 * A page that shows gets its anchors once it has its data (its titles come with it), then the place its address
 * names comes into view; without one, the page starts at its top. A page opened from another takes the focus.
 */
async function showPlace(page: HTMLElement, signal: AbortSignal, takesFocus: boolean): Promise<void> {
  if (window.location.hash === '') {
    window.scrollTo({ top: 0 });
  }
  await JlLoadState.whenSettled(page, signal);
  if (signal.aborted || !page.isConnected) {
    return;
  }
  anchorPage(page);
  showNamedPlace();
  if (takesFocus) {
    focusTitle(page);
  }
}

/**
 * Every title and subtitle of the pages the outlet shows can be linked to: `/components/table#api-events`.
 * For as long as `signal` lives.
 */
export function followAnchors(outlet: JlPageOutlet, signal: AbortSignal): void {
  // The first page is the browser's to begin: it starts at the top, before the skip link.
  const shown = { any: false };
  outlet.events.register('show', (page) => {
    void showPlace(page, signal, shown.any);
    shown.any = true;
  });
  document.addEventListener('click', followAnchor, { signal });
  window.addEventListener('hashchange', showNamedPlace, { signal });
}
