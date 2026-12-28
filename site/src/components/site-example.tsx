import { css } from '@jadis/core';
import { JlButton, JlCodeBlock, JlElement } from '@syware/jlib';
import { dedent } from '@syware/jlib/lib/text';
import { setTriggerAria } from '@syware/jlib/lib/trigger';
import { BASE_STYLES } from '@syware/jlib/styles/shared';

import { richText } from '../lib/pattern-blocks';
import styles from './site-example.css?inline';

import type { Example } from '../types/docs.types';

/**
 * One example of a component: it runs in the page, with its code a press away. Its HTML is rendered in the light
 * DOM, so the classes `row` and `stack` of the page's example styles lay it out. Without HTML, its `setup` draws it.
 */
export class SiteExample extends JlElement {
  static readonly selector = 'site-example';

  /** The example, set as a property. */
  readonly example = this.useChange<Example | null>(null, () => this.build());

  /** Shows the code from the start, on a page that is about how it is written. */
  readonly codeShown = this.useChange(false, (shown) => this.showCode(shown));

  private readonly _refs = this.useRefs((ref) => ({
    code: ref('.code'),
    description: ref('.description'),
    heading: ref('h3'),
    html: ref<JlCodeBlock>('.html-code'),
    script: ref<JlCodeBlock>('.script-code'),
    toggle: ref<JlButton>('.toggle'),
  }));

  templateHtml(): Node {
    return (
      <section class="example">
        <header>
          <div class="titles">
            {/* biome-ignore lint/a11y/useHeadingContent: the title is the example's, set when it arrives */}
            <h3 />
            <p class="description" hidden />
          </div>
          <JlButton class="toggle" variant="ghost" size="sm" icon="code" label="Code" />
        </header>
        <div class="preview">
          <slot />
        </div>
        <div class="code" hidden>
          <JlCodeBlock class="html-code" language="html" />
          <JlCodeBlock class="script-code" language="ts" hidden />
        </div>
      </section>
    );
  }

  templateCss(): string {
    return css`${BASE_STYLES}${styles}`;
  }

  onConnect(): void {
    this._refs.toggle.events.register('press', () => this.showCode(this._refs.code.hidden !== false));
  }

  private showCode(shown: boolean): void {
    this._refs.code.hidden = !shown;
    setTriggerAria(this._refs.toggle, 'aria-expanded', String(shown));
  }

  private build(): void {
    const example = this.example.get();
    if (example === null) {
      return;
    }
    const html = dedent(example.html);
    this._refs.heading.textContent = example.title;
    // A page has several of these buttons: each says whose code it shows.
    this._refs.toggle.hint.set(`The code of “${example.title}”`);
    setTriggerAria(this._refs.toggle, 'aria-expanded', String(!this._refs.code.hidden));
    this._refs.description.replaceChildren(...richText(example.description ?? ''));
    this._refs.description.hidden = example.description === undefined;
    this._refs.html.code.set(html);
    this._refs.html.hidden = html === '';
    this._refs.script.code.set(dedent(example.script ?? ''));
    this._refs.script.hidden = example.script === undefined;
    const preview = <div class="example-root" />;
    preview.innerHTML = html;
    this.replaceChildren(preview);
    example.setup?.(preview);
  }
}

SiteExample.register();
