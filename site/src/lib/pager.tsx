import { JlIcon } from '@syware/jlib';

import { pageHref } from '../services/navigation';

import type { GuideLink } from '../types/site.types';

const PAGER_ICON_SIZE = 15;

type Direction = 'previous' | 'next';

const DIRECTION_LABELS: Record<Direction, string> = { next: 'Next', previous: 'Previous' };

function pagerLink(page: GuideLink | undefined, direction: Direction): Node {
  if (page === undefined) {
    return <span />;
  }
  return (
    <a class={`pager-link ${direction}`} href={pageHref(page.path)}>
      <span class="label">{DIRECTION_LABELS[direction]}</span>
      <span class="pager-name">
        {direction === 'previous' ? <JlIcon name="arrow-left" size={PAGER_ICON_SIZE} /> : null}
        {page.label}
        {direction === 'next' ? <JlIcon name="arrow-right" size={PAGER_ICON_SIZE} /> : null}
      </span>
    </a>
  );
}

/** The pages before and after this one in its section, at the end of a page. */
export const pager = (section: string, previous: GuideLink | undefined, next: GuideLink | undefined): Node => (
  <nav class="pager" aria-label={section}>
    {pagerLink(previous, 'previous')}
    {pagerLink(next, 'next')}
  </nav>
);
