import { css } from '@jadis/core';
import { JlButton, JlElement, JlInput, JlSelect } from '@syware/jlib';
import { BASE_STYLES } from '@syware/jlib/styles/shared';

import { SPACE_SCALE } from '../../docs/design';
import { codeSample } from '../../lib/blocks';
import { pageIntro } from '../../lib/design-blocks';
import { pageHref } from '../../services/navigation';
import { DESIGN_STYLES, PROSE_STYLES } from '../../styles/site-styles';

import type { ControlSize } from '@syware/jlib';

const CONTROL_HEIGHTS: readonly { size: ControlSize; px: number; token: string }[] = [
  { px: 30, size: 'sm', token: '--jl-control-sm' },
  { px: 36, size: 'md', token: '--jl-control-md' },
  { px: 44, size: 'lg', token: '--jl-control-lg' },
];

const WIDTHS: readonly { what: string; value: string }[] = [
  { value: '--jl-page-form (720px)', what: 'One column of fields: a form, settings' },
  { value: '--jl-page-standard (1120px)', what: 'Most pages' },
  { value: '--jl-page-wide (1400px)', what: 'Tables and grids that need the room' },
  { value: 'the whole main area', what: 'Work surfaces: a board, an editor, a split view' },
];

const CONTAINERS: readonly { what: string; value: string }[] = [
  { value: '960px', what: 'App shell: the navigation becomes a drawer' },
  { value: '720px', what: 'Navbar: the links fold into a menu' },
  { value: '560px', what: 'Steps: only the current step keeps its text' },
  { value: '420px', what: 'Horizontal field and facts: the label goes above' },
];

const WINDOWS: readonly { what: string; value: string }[] = [
  { value: '860px', what: 'Auth layout: the panel beside the form goes' },
  { value: '720px', what: 'Page: less room at its sides' },
  { value: '520px', what: 'Command palette: the keys at its foot go' },
  { value: '480px', what: 'Pagination: the page numbers go, the current one stays' },
];

const pairTable = (title: string, rows: readonly { what: string; value: string }[]): Node => (
  <div class="table-wrap">
    <table>
      <thead>
        <tr>
          <th>{title}</th>
          <th>Width</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr>
            <td>{row.what}</td>
            <td>
              <code>{row.value}</code>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

/** The spacing scale, the heights of controls, and the widths and breakpoints of layouts. */
export class SpacingPage extends JlElement {
  static readonly selector = 'site-spacing-page';

  templateHtml(): Node {
    return (
      <article class="page">
        {pageIntro(
          'Spacing and layout',
          'Space comes in steps of a 4px grid, controls in three heights, and components adapt to the room they are given rather than to the window.'
        )}

        <section>
          <h2>Spacing scale</h2>
          <p>
            Between things, space takes these steps, which are tokens for the layouts you build:{' '}
            <code>gap: var(--jl-space-4)</code>. Inside a control, where a glyph meets its label, the components
            also use the half steps, 2, 6, 10 and 14px.
          </p>
          <div class="space-rows">
            {SPACE_SCALE.map((step) => (
              <div class="space-row">
                <code>{step.token}</code>
                <span class="space-px">{`${step.px}px`}</span>
                <span class="space-bar" style={`width: ${step.px}px`} />
                <span class="space-use">{step.use}</span>
              </div>
            ))}
          </div>
          <p>
            Related things sit close, groups further apart: a label is 6px above its field, fields 16px apart, the
            sections of a form 32px, the sections of a page 48px.
          </p>
        </section>

        <section>
          <h2>Control heights</h2>
          <p>
            Buttons, fields, selects and segmented controls share three heights, so a row of mixed controls lines
            up.
            <code>md</code> is the default; <code>sm</code> for dense panels and toolbars, <code>lg</code> where a
            thumb presses it. On touch screens (<code>pointer: coarse</code>) the three grow to 36, 44 and 48
            pixels, and the text of fields to 16, so a finger hits them and phones do not zoom in.
          </p>
          <div class="heights">
            {CONTROL_HEIGHTS.map((height) => (
              <div class="height-row">
                <span class="scale-meta">
                  <strong>{`${height.size} · ${height.px}px`}</strong>
                  <code>{height.token}</code>
                </span>
                <div class="height-controls">
                  <JlButton size={height.size} variant="primary" label="Save" />
                  <JlInput size={height.size} label="Search" placeholder="Search" icon="search" />
                  <JlSelect
                    size={height.size}
                    label="Period"
                    value="week"
                    options={[
                      { label: 'This week', value: 'week' },
                      { label: 'This month', value: 'month' },
                    ]}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2>Widths</h2>
          {pairTable('Page or column', WIDTHS)}
          <p>
            The pages of an app take one of these four, which <a href={pageHref('/components/page')}>jl-page</a>{' '}
            applies. See <a href={pageHref('/patterns/page-layout')}>Page layout</a>.
          </p>
        </section>

        <section>
          <h2>Responsive components</h2>
          <p>
            Most components respond to their own width, with container queries, not to the window: a navbar folds
            its links whether it is in a phone or in a narrow side panel of a large screen.
          </p>
          {pairTable('Component, by its own width', CONTAINERS)}
          <p>
            Those that hold a page or cover it follow the window: a container would become the frame of what is
            fixed to the window inside it.
          </p>
          {pairTable("Component, by the window's width", WINDOWS)}
          {codeSample(
            'css',
            `
            .toolbar {
              display: flex;
              flex-wrap: wrap;
              gap: var(--jl-space-2);
              padding: var(--jl-space-3) var(--jl-space-4);
            }`
          )}
        </section>
      </article>
    );
  }

  templateCss(): string {
    return css`${BASE_STYLES}${PROSE_STYLES}${DESIGN_STYLES}`;
  }

  onConnect(): void {
    document.title = 'Spacing and layout · jlib';
  }
}

SpacingPage.register();
