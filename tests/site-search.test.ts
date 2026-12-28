import { describe, expect, it } from 'vitest';

import { closest, editDistance } from '../site/src/lib/closest';
import { withCodeNames } from '../site/src/lib/code-names';
import { goesBy, searchPages } from '../site/src/lib/page-search';

import type { ComponentDoc } from '../site/src/types/docs.types';
import type { SearchEntry } from '../site/src/types/search.types';

const ENTRIES: SearchEntry[] = [
  {
    page: 'Table',
    path: '/components/table',
    places: [
      { hash: '', kind: 'summary', words: ['Rows of records, with a key each.'] },
      { hash: 'examples-frozen-columns', kind: 'example', words: ['Frozen columns'] },
      { hash: 'api-properties', kind: 'property', words: ['sort-key', 'sortKey', 'row-key'] },
    ],
  },
];

describe('searchPages', () => {
  it('finds the names of an API whole, by their words, and says where they stand', () => {
    expect(searchPages(ENTRIES, 'row-key')[0]).toEqual({
      hash: 'api-properties',
      kind: 'property',
      page: 'Table',
      path: '/components/table',
      text: 'row-key',
    });
    expect(searchPages(ENTRIES, 'sort key').map((found) => found.text)).toEqual(['sort-key']);
  });

  it('lists the names of the API before what a summary says', () => {
    expect(searchPages(ENTRIES, 'key').map((found) => found.kind)).toEqual(['property', 'summary']);
  });

  it('waits for three letters, and finds nothing for a word no page has', () => {
    expect(searchPages(ENTRIES, 'ke')).toEqual([]);
    expect(searchPages(ENTRIES, 'xyzzy')).toEqual([]);
    expect(searchPages(ENTRIES, '')).toEqual([]);
  });
});

describe('goesBy', () => {
  const names = ['Dialog', 'jl-dialog', 'JlDialog', 'modal'];

  it('takes a name, a tag, a class or another word, as far as it is typed', () => {
    for (const query of ['dia', 'jl-dialog', 'JlDialog', 'Modal', '']) {
      expect(goesBy(names, query)).toBe(true);
    }
  });

  it('refuses the middle of a word', () => {
    expect(goesBy(names, 'log')).toBe(false);
  });
});

describe('closest', () => {
  const pages = [{ names: ['button'] }, { names: ['table', 'data grid'] }, { names: ['date-picker'] }];

  it('counts the letters to change', () => {
    expect(editDistance('', '')).toBe(0);
    expect(editDistance('buton', 'button')).toBe(1);
    expect(editDistance('', 'abc')).toBe(3);
  });

  it('finds the page a mistyped address meant', () => {
    expect(closest('buton', pages, 3)).toEqual([pages[0]]);
    expect(closest('datepicker', pages, 3)).toEqual([pages[2]]);
    expect(closest('data-table', pages, 3)).toEqual([pages[1]]);
  });

  it('proposes nothing for an address near no page, and no more than asked', () => {
    expect(closest('zzzzzz', pages, 3)).toEqual([]);
    expect(closest('button', [...pages, ...pages], 1)).toHaveLength(1);
  });
});

describe('withCodeNames', () => {
  const doc = {
    events: [{ description: '', detail: '', name: 'sort' }],
    props: [
      { attribute: 'max-height', default: '', description: '', name: 'maxHeight', type: '' },
      { attribute: 'open', default: '', description: '', name: 'open', type: '' },
    ],
  } as unknown as ComponentDoc;

  it('marks the names of two words, tags and attributes with a value', () => {
    expect(withCodeNames('Scrolls within max-height, in a jl-card with size="sm".', doc)).toBe(
      'Scrolls within `max-height`, in a `jl-card` with `size="sm"`.'
    );
  });

  it('marks a one-word name only where the sentence means the name', () => {
    expect(withCodeNames('It can open. open shows it; unless open, it emits sort. A sort of list.', doc)).toBe(
      'It can open. `open` shows it; unless `open`, it emits `sort`. A sort of list.'
    );
  });

  it('leaves what is marked, and links, as they are', () => {
    const text = 'Set `max-height`, as [max-height](/design/spacing) says.';
    expect(withCodeNames(text, doc)).toBe(text);
  });
});
