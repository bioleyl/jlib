import { css } from '@jadis/core';
import { JlBadge, JlCodeBlock, JlElement, JlIcon, JlLoadState } from '@syware/jlib';
import { BASE_STYLES } from '@syware/jlib/styles/shared';

import { SiteApi } from '../components/site-api';
import { SiteExample } from '../components/site-example';
import { SitePlayground } from '../components/site-playground';
import { SiteTyping } from '../components/site-typing';
import { COMPONENTS, docRoute, LEVEL_SINGULAR, loadDoc } from '../docs/registry';
import { withCodeNames } from '../lib/code-names';
import { missingPage } from '../lib/missing-page';
import { richText } from '../lib/pattern-blocks';
import { importSnippet } from '../lib/snippets';
import { pageHref } from '../services/navigation';
import { EXAMPLE_STYLES, PROSE_STYLES } from '../styles/site-styles';
import styles from './component-page.css?inline';

import type { ComponentDoc, ComponentEntry } from '../types/docs.types';

const BLANK_LINE = /\n\s*\n/;

/** The paragraphs of a component's description, its API's names in code. */
const paragraphs = (doc: ComponentDoc): Node[] =>
  (doc.description ?? '')
    .split(BLANK_LINE)
    .map((paragraph) => paragraph.trim())
    .filter((paragraph) => paragraph !== '')
    .map((paragraph) => <p>{richText(withCodeNames(paragraph, doc))}</p>);

/** The doc with the names of its API in code wherever its examples and its typing describe them. */
const withMarkedNames = (doc: ComponentDoc): ComponentDoc => ({
  ...doc,
  examples: doc.examples.map((example) => ({
    ...example,
    description: example.description && withCodeNames(example.description, doc),
  })),
  typing: doc.typing && { ...doc.typing, description: withCodeNames(doc.typing.description, doc) },
});

function pagerLink(doc: ComponentEntry | undefined, direction: 'previous' | 'next'): Node {
  if (doc === undefined) {
    return <span />;
  }
  return (
    <a class={`pager-link ${direction}`} href={pageHref(docRoute(doc))}>
      <span class="label">{direction === 'previous' ? 'Previous' : 'Next'}</span>
      <span class="pager-name">
        {direction === 'previous' ? <JlIcon name="arrow-left" size={15} /> : null}
        {doc.name}
        {direction === 'next' ? <JlIcon name="arrow-right" size={15} /> : null}
      </span>
    </a>
  );
}

/**
 * The page of one component, made from its documentation: intro, playground, examples, how it behaves, how it is typed
 * for a component typed by what it holds, then the API. The doc loads when the page opens, in a load state the page outlet
 * waits for.
 */
export class ComponentPage extends JlElement {
  static readonly selector = 'site-component-page';

  /** The component's slug, from the route: `button` for `jl-button`. */
  readonly name = this.useChange('', (slug) => this.render(slug), { attribute: 'name' });

  private readonly _refs = this.useRefs((ref) => ({ page: ref('.page'), state: ref(JlLoadState) }));

  templateHtml(): Node {
    return (
      <JlLoadState skeleton="lines">
        <div class="page" />
      </JlLoadState>
    );
  }

  templateCss(): string {
    return css`${BASE_STYLES}${PROSE_STYLES}${EXAMPLE_STYLES}${styles}`;
  }

  private render(slug: string): void {
    void this._refs.state.load({ draw: (doc) => this.draw(slug, doc), fetch: () => loadDoc(slug) });
  }

  private draw(slug: string, doc: ComponentDoc | undefined): void {
    if (doc === undefined) {
      this._refs.page.replaceChildren(missingPage('No such component', slug));
      return;
    }
    document.title = `${doc.name} · jlib`;
    this._refs.page.replaceChildren(this.article(withMarkedNames(doc)));
  }

  private article(doc: ComponentDoc): Node {
    const index = COMPONENTS.findIndex((component) => component.tag === doc.tag);
    const behaviour = paragraphs(doc);
    return (
      <article>
        <header class="intro">
          <div class="kicker">
            <JlBadge label={LEVEL_SINGULAR[doc.level]} tone="accent" />
            <code>{`<${doc.tag}>`}</code>
          </div>
          <h1>{doc.name}</h1>
          <p class="lead">{doc.summary}</p>
          <JlCodeBlock language="ts" code={importSnippet(doc.className)} />
          <p class="define-hint">
            Writing <code>{`<${doc.tag}>`}</code> in HTML without using the class in your code? Also call{' '}
            <code>{`define(${doc.className})`}</code>, or the bundler drops it.{' '}
            <a href={pageHref('/getting-started')}>Why</a>
          </p>
        </header>
        <section class="block">
          <h2>Playground</h2>
          <SitePlayground doc={doc} />
        </section>
        <section class="block">
          <h2>Examples</h2>
          {doc.examples.map((example) => (
            <SiteExample example={example} />
          ))}
        </section>
        {behaviour.length === 0 ? null : (
          <section class="block">
            <h2>Behaviour</h2>
            {behaviour}
          </section>
        )}
        {doc.typing === undefined ? null : (
          <section class="block">
            <h2>Typing</h2>
            <SiteTyping typing={doc.typing} />
          </section>
        )}
        <section class="block">
          <h2>API</h2>
          <SiteApi doc={doc} />
        </section>
        <nav class="pager" aria-label="Components">
          {pagerLink(COMPONENTS[index - 1], 'previous')}
          {pagerLink(COMPONENTS[index + 1], 'next')}
        </nav>
      </article>
    );
  }
}

ComponentPage.register();
