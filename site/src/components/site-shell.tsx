import { css } from '@jadis/core';
import { JlBadge, JlButton, JlCommandPalette, JlElement, JlIcon, JlKbd } from '@syware/jlib';
import { setTriggerAria } from '@syware/jlib/lib/trigger';
import { BASE_STYLES } from '@syware/jlib/styles/shared';

import { version } from '../../../package.json';
import { githubMark, REPOSITORY_URL } from '../lib/project';
import { actionOf, searchCommands } from '../lib/search-commands';
import { LOGO_MIN_HEIGHT } from '../lib/syware-logo';
import { router } from '../router';
import { placesBus } from '../services/anchors';
import { pageHref } from '../services/navigation';
import { commandsFound, searchBus } from '../services/search';
import { setTheme } from '../services/theme';
import { SiteBrand } from './site-brand';
import { SiteLogo } from './site-logo';
import { SiteNav } from './site-nav';
import styles from './site-shell.css?inline';
import { SiteThemeSwitch } from './site-theme-switch';
import { SiteToc } from './site-toc';

import type { PagePlace } from '../types/anchors.types';

// The published version, read from package.json when the site is built: it follows every release.
const VERSION = `v${version}`;
const GITHUB_MARK_SIZE = 17;
const CONTENT_ID = 'content';
const COMMANDS = searchCommands();
const NOTHING_TYPED = '';
// Wider than this, the navigation is a column of the page, not a drawer over it (site-shell.css).
const WIDE = '(width > 960px)';

/**
 * The frame of the site: the top bar, the side navigation (a drawer on small screens), the page, slotted, and the
 * page's outline, on the right of a wide window, in a bar under the top one elsewhere. The router mounts pages inside it, so the frame keeps its state
 * between pages.
 */
export class SiteShell extends JlElement {
  static readonly selector = 'site-shell';

  // What was last searched for: an answer that comes after a newer search is dropped.
  private readonly _search = { query: NOTHING_TYPED };

  private readonly _refs = this.useRefs((ref) => ({
    main: ref('main'),
    menu: ref<JlButton>('.menu'),
    palette: ref(JlCommandPalette),
    scrim: ref('.scrim'),
    search: ref('.search'),
    side: ref('.side'),
    skip: ref('.skip'),
    toc: ref(SiteToc),
  }));

  templateHtml(): Node {
    return (
      <div class="app">
        <a class="skip" href={`#${CONTENT_ID}`}>
          Skip to content
        </a>
        <header class="top">
          <JlButton class="menu" variant="ghost" icon="menu" hint="Menu" />
          <SiteBrand />
          <JlBadge class="version" label={VERSION} />
          <span class="spacer" />
          <button type="button" class="search" aria-label="Search the docs">
            <JlIcon name="search" size={15} />
            <span class="search-text">Search</span>
            <JlKbd keys="mod+k" />
          </button>
          <a class="top-link" href={pageHref('/getting-started')}>
            Docs
          </a>
          <a class="top-link" href={pageHref('/components')}>
            Components
          </a>
          <a
            class="top-link github"
            href={REPOSITORY_URL}
            target="_blank"
            rel="noopener"
            aria-label="jlib on GitHub">
            {githubMark(GITHUB_MARK_SIZE)}
            <span class="github-text">GitHub</span>
          </a>
          <SiteThemeSwitch />
        </header>
        <aside class="side" tabIndex={-1} aria-label="Pages">
          <SiteNav />
        </aside>
        <div class="scrim" />
        <aside class="outline" aria-label="Outline">
          <SiteToc />
        </aside>
        <main id={CONTENT_ID} tabIndex={-1}>
          <slot />
          <footer class="credit">
            <SiteLogo class="credit-logo" height={LOGO_MIN_HEIGHT} />
            <p>
              jlib is made by <strong>SyWare</strong>, for SyWare's own apps. It is free for anyone to use, change
              and ship, under the MIT licence. The source is{' '}
              <a href={REPOSITORY_URL} target="_blank" rel="noopener">
                on GitHub
              </a>
              .
            </p>
          </footer>
        </main>
        <JlCommandPalette placeholder="Search pages, properties, examples…" commands={COMMANDS} />
      </div>
    );
  }

  templateCss(): string {
    return css`${BASE_STYLES}${styles}`;
  }

  onConnect(): void {
    this.drawNav(this.isNavOpen());
    this._refs.menu.events.register('press', () => (this.isNavOpen() ? this.closeNav() : this.openNav()));
    this.on(this._refs.scrim, 'click', () => this.closeNav());
    this.on(this._refs.skip, 'click', () => this._refs.main.focus());
    document.addEventListener('keydown', (event) => this.closeNavOnEscape(event), { signal: this.killSignal });
    window.matchMedia(WIDE).addEventListener('change', () => this.drawNav(false), { signal: this.killSignal });
    this.on(this._refs.search, 'click', () => this._refs.palette.show());
    this._refs.palette.events.register('select', (id) => this.run(id));
    this._refs.palette.events.register('search', (query) => void this.search(query));
    this.onBus(searchBus, 'open', () => this._refs.palette.show());
    this.onBus(router.bus, 'change', () => this.drawNav(false));
    this.onBus(placesBus, 'change', (places) => this.showOutline(places));
  }

  /** The outline of the page shown; a page without titles leaves its column to the page. */
  private showOutline(places: PagePlace[]): void {
    this._refs.toc.places.set(places);
    this.reflect('has-outline', places.length > 0);
  }

  /** Does what a search result says: open a page, or switch the theme. */
  private run(id: string): void {
    const action = actionOf(id);
    if (action.kind === 'go') {
      router.gotoPath(action.path);
      return;
    }
    if (action.kind === 'open') {
      window.open(action.url, '_blank', 'noopener');
      return;
    }
    if (action.kind === 'theme') {
      setTheme(action.mode);
    }
  }

  /** Lists what the pages say about the words typed, after the pages they name. */
  private async search(query: string): Promise<void> {
    this._search.query = query;
    const found = await commandsFound(query);
    if (this._search.query !== query) {
      return;
    }
    this._refs.palette.emptyText.set(`Nothing matches “${query}”. Try another word, or a tag such as jl-table.`);
    this._refs.palette.commands.set([...COMMANDS, ...found]);
  }

  private isNavOpen(): boolean {
    return this.hasAttribute('nav-open');
  }

  private openNav(): void {
    this.drawNav(true);
    this._refs.side.focus();
  }

  /** Closes the drawer from inside it: the focus goes back to the button that opened it. */
  private closeNav(): void {
    this.drawNav(false);
    this._refs.menu.focus();
  }

  private closeNavOnEscape(event: KeyboardEvent): void {
    if (event.key === 'Escape' && this.isNavOpen() && !this._refs.palette.open.get()) {
      this.closeNav();
    }
  }

  /** The drawer of small screens, open or closed; the page under it takes no focus while it is open. */
  private drawNav(open: boolean): void {
    this.reflect('nav-open', open);
    this._refs.main.inert = open;
    setTriggerAria(this._refs.menu, 'aria-expanded', String(open));
  }
}

SiteShell.register();
