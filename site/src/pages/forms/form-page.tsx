import { css } from '@jadis/core';
import { JlElement, JlLoadState } from '@syware/jlib';
import { BASE_STYLES } from '@syware/jlib/styles/shared';

import { SiteExample } from '../../components/site-example';
import { loadFormPage } from '../../docs/form-docs';
import { FORM_PAGES, FORMS_SECTION } from '../../docs/form-pages';
import { pageIntro } from '../../lib/design-blocks';
import { missingPage } from '../../lib/missing-page';
import { pager } from '../../lib/pager';
import { patternBlock } from '../../lib/pattern-blocks';
import { DESIGN_STYLES, EXAMPLE_STYLES, PAGER_STYLES, PROSE_STYLES } from '../../styles/site-styles';
import styles from './form-page.css?inline';

import type { RoutedPage } from '@jadis/core';
import type { FormBlock } from '../../types/form-docs.types';

type FoundForm = NonNullable<Awaited<ReturnType<typeof loadFormPage>>>;

/**
 * A page of the forms section, drawn from its doc: its sections, and the forms that run in it. The page of an example
 * that guards its form asks before it is left.
 */
export class FormPage extends JlElement implements RoutedPage {
  static readonly selector = 'site-form-page';

  /** The page's slug, from the route: `errors` for `/forms/errors`, none for `/forms`. */
  readonly name = this.useChange('', (slug) => this.render(slug), { attribute: 'name', immediate: true });

  /** Asked by the router before it leaves the page: an example may guard it. */
  canLeave = (): Promise<boolean> => Promise.resolve(true);

  private readonly _refs = this.useRefs((ref) => ({ page: ref('.page'), state: ref(JlLoadState) }));

  templateHtml(): Node {
    return (
      <JlLoadState skeleton="lines">
        <div class="page" />
      </JlLoadState>
    );
  }

  templateCss(): string {
    return css`${BASE_STYLES}${PROSE_STYLES}${EXAMPLE_STYLES}${DESIGN_STYLES}${PAGER_STYLES}${styles}`;
  }

  private render(slug: string): void {
    void this._refs.state.load({ draw: (found) => this.draw(slug, found), fetch: () => loadFormPage(slug) });
  }

  private draw(slug: string, found: FoundForm | undefined): void {
    if (found === undefined) {
      this._refs.page.replaceChildren(missingPage('No such page', slug));
      return;
    }
    document.title = `${found.doc.title} · ${FORMS_SECTION} · jlib`;
    this._refs.page.replaceChildren(this.article(found));
  }

  private article({ doc, page }: FoundForm): Node {
    const index = FORM_PAGES.indexOf(page);
    return (
      <article>
        {pageIntro(doc.title, doc.lead)}
        {doc.sections.map((part) => (
          <section>
            <h2>{part.heading}</h2>
            {part.blocks.map((block) => this.block(block))}
          </section>
        ))}
        {pager(FORMS_SECTION, FORM_PAGES[index - 1], FORM_PAGES[index + 1])}
      </article>
    );
  }

  private block(block: FormBlock): Node {
    if (block.kind !== 'example') {
      return patternBlock(block);
    }
    const { draw, ...example } = block.example;
    const setup = (root: HTMLElement): void =>
      root.append(
        ...draw((canLeave) => {
          this.canLeave = canLeave;
        })
      );
    return <SiteExample codeShown example={{ ...example, html: '', setup }} />;
  }
}

FormPage.register();
