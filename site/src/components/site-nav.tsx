import { css } from '@jadis/core';
import { JlElement, JlIcon, JlInput } from '@syware/jlib';
import { BASE_STYLES } from '@syware/jlib/styles/shared';

import { DESIGN_PAGES } from '../docs/design-pages';
import { FORM_PAGES, FORMS_SECTION } from '../docs/form-pages';
import { PATTERN_PAGES, PATTERNS_SECTION } from '../docs/patterns';
import { docRoute, docsOfJob, GUIDES, JOB_LABELS, JOBS } from '../docs/registry';
import { goesBy } from '../lib/page-search';
import { namesOfPage } from '../lib/search-commands';
import { router } from '../router';
import { currentRoute, pageHref } from '../services/navigation';
import styles from './site-nav.css?inline';

const ICON_SIZE = 15;
const CHEVRON_SIZE = 14;
const FILTER_LABEL = 'Filter pages';

const linkTo = (path: string, label: string, icon?: string): HTMLElement => (
  <li>
    <a href={pageHref(path)} data-path={path}>
      {icon === undefined ? null : <JlIcon name={icon} size={ICON_SIZE} />}
      <span>{label}</span>
    </a>
  </li>
);

/** A group of pages, folded under its name: the guide alone starts open, the others as the page shown needs them. */
const group = (label: string, links: readonly HTMLElement[], open = false): HTMLElement => (
  <details class="group" open={open}>
    <summary>
      {label}
      <JlIcon class="chevron" name="chevron-right" size={CHEVRON_SIZE} />
    </summary>
    <ul>{links}</ul>
  </details>
);

const isFound = (link: HTMLAnchorElement, query: string): boolean =>
  goesBy(namesOfPage(link.dataset.path ?? ''), query);

/**
 * The side navigation: the guide, the forms, the design system, the UX patterns, then the components by what they are for, each
 * group folded until its page shows, with a filter on top that knows the words the search knows.
 */
export class SiteNav extends JlElement {
  static readonly selector = 'site-nav';

  // The groups people had open before they filtered: the filter opens those it finds pages in.
  private readonly _state = { openBefore: null as ReadonlySet<HTMLDetailsElement> | null };

  private readonly _refs = this.useRefs((ref) => ({
    empty: ref('.empty'),
    filter: ref(JlInput),
    groups: ref('.groups'),
  }));

  templateHtml(): Node {
    return (
      <nav aria-label="Documentation">
        <div class="search">
          <JlInput icon="search" placeholder={FILTER_LABEL} size="sm" label={FILTER_LABEL} clearable />
        </div>
        <div class="groups">
          {group(
            'Guide',
            GUIDES.map((guide) => linkTo(guide.path, guide.label, guide.icon)),
            true
          )}
          {group(
            FORMS_SECTION,
            FORM_PAGES.map((page) => linkTo(page.path, page.label, page.icon))
          )}
          {group(
            'Design system',
            DESIGN_PAGES.map((page) => linkTo(page.path, page.label, page.icon))
          )}
          {group(
            PATTERNS_SECTION,
            PATTERN_PAGES.map((page) => linkTo(page.path, page.label, page.icon))
          )}
          <p class="label">Components</p>
          {JOBS.map((job) =>
            group(
              JOB_LABELS[job],
              docsOfJob(job).map((doc) => linkTo(docRoute(doc), doc.name))
            )
          )}
        </div>
        <p class="empty" role="status" />
      </nav>
    );
  }

  templateCss(): string {
    return css`${BASE_STYLES}${styles}`;
  }

  onConnect(): void {
    this.markCurrent();
    this.onBus(router.bus, 'change', () => this.markCurrent());
    this._refs.filter.events.register('input', (text) => this.filter(text.trim()));
  }

  private groups(): HTMLDetailsElement[] {
    return [...this._refs.groups.querySelectorAll('details')];
  }

  private markCurrent(): void {
    const path = currentRoute();
    for (const link of this._refs.groups.querySelectorAll<HTMLAnchorElement>('a[data-path]')) {
      if (link.dataset.path !== path) {
        link.removeAttribute('aria-current');
        continue;
      }
      link.setAttribute('aria-current', 'page');
      link.closest('details')?.setAttribute('open', '');
      link.scrollIntoView({ block: 'nearest' });
    }
  }

  private filter(query: string): void {
    const groups = this.groups();
    this._state.openBefore ??= new Set(groups.filter((details) => details.open));
    for (const details of groups) {
      const links = [...details.querySelectorAll('a')];
      for (const link of links) {
        link.hidden = !isFound(link, query);
      }
      details.hidden = links.every((link) => link.hidden);
      details.open = query === '' ? this._state.openBefore.has(details) : !details.hidden;
    }
    if (query === '') {
      this._state.openBefore = null;
    }
    this.reflect('filtering', query !== '');
    this._refs.empty.textContent = groups.every((details) => details.hidden) ? `No page matches “${query}”.` : '';
  }
}

SiteNav.register();
