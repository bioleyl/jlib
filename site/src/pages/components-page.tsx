import { css } from '@jadis/core';
import { JlBadge, JlElement, JlSearch } from '@syware/jlib';
import { BASE_STYLES } from '@syware/jlib/styles/shared';

import { COMPONENTS, docRoute, docsOfJob, JOB_LABELS, JOBS, LEVEL_SINGULAR, slugOf } from '../docs/registry';
import { goesBy } from '../lib/page-search';
import { namesOfPage } from '../lib/search-commands';
import { pageHref } from '../services/navigation';
import { PROSE_STYLES } from '../styles/site-styles';
import styles from './components-page.css?inline';

import type { ComponentEntry } from '../types/docs.types';

const FILTER_LABEL = 'Filter components';
const TILE = '.tile-card';

/** A component's card: the link covers it whole, and the picture over it is only to look at. */
const card = (doc: ComponentEntry): Node => (
  <div class="tile-card" data-route={docRoute(doc)}>
    <div class="preview" data-slug={slugOf(doc)} inert aria-hidden="true" />
    <a class="tile" href={pageHref(docRoute(doc))}>
      <span class="tile-name">{doc.name}</span>
      <span class="tile-summary">{doc.summary}</span>
    </a>
    <p class="tile-foot">
      <code>{`<${doc.tag}>`}</code>
      <JlBadge label={LEVEL_SINGULAR[doc.level]} />
    </p>
  </div>
);

/** Every component, by what it is for, each a card with its picture that opens its page. */
export class ComponentsPage extends JlElement {
  static readonly selector = 'site-components-page';

  private readonly _refs = this.useRefs((ref) => ({
    count: ref('.count'),
    filter: ref(JlSearch),
    page: ref('.page'),
  }));

  templateHtml(): Node {
    return (
      <article class="page">
        <header class="intro">
          <h1>Components</h1>
          <p class="lead">
            Each by what it is for. The badge says how much it holds, in atomic design: an atom is one element, a
            molecule combines a few for one job, an organism is a section with behaviour, a template lays out the
            rest.
          </p>
          <div class="finder">
            <JlSearch label={FILTER_LABEL} placeholder="Filter by name, tag or use: modal, upload, date…" />
            <p class="count" role="status">{`${COMPONENTS.length} components`}</p>
          </div>
        </header>
        {JOBS.map((job) => (
          <section class="job">
            <h2>{JOB_LABELS[job]}</h2>
            <div class="grid">{docsOfJob(job).map(card)}</div>
          </section>
        ))}
      </article>
    );
  }

  templateCss(): string {
    return css`${BASE_STYLES}${PROSE_STYLES}${styles}`;
  }

  onConnect(): void {
    document.title = 'Components · jlib';
    this._refs.filter.events.register('input', (text) => this.filter(text.trim()));
    void this.drawPreviews();
  }

  /** The pictures bring every component with them: they come once the list shows, in the room kept for them. */
  private async drawPreviews(): Promise<void> {
    const { COMPONENT_PREVIEWS } = await import('../docs/component-previews');
    for (const preview of this._refs.page.querySelectorAll<HTMLElement>('.preview:empty')) {
      preview.innerHTML = COMPONENT_PREVIEWS[preview.dataset.slug ?? ''] ?? '';
    }
  }

  private filter(query: string): void {
    const tiles = [...this._refs.page.querySelectorAll<HTMLElement>(TILE)];
    for (const tile of tiles) {
      tile.hidden = !goesBy(namesOfPage(tile.dataset.route ?? ''), query);
    }
    const shown = tiles.filter((tile) => !tile.hidden).length;
    this._refs.count.textContent = query === '' ? `${shown} components` : `${shown} of ${tiles.length} components`;
  }
}

ComponentsPage.register();
