// What the site's search finds inside the pages (site/src/generated/search.json, loaded the first time the search
// opens): each component's properties, events, methods, slots and examples, and the sections of each form and pattern page, with the
// place of the page they stand in. The names of the places are those the site gives its titles (lib/anchors.ts).

const API = 'api';
const EXAMPLES = 'examples';
const TAG_PREFIX = /^jl-/;

const unique = (words) => [...new Set(words.filter((word) => word !== undefined && word !== ''))];

/** A part of the API: its names, under the title of its table; nothing for a component without any. */
const apiPlace = (kind, hash, names) => {
  const words = unique(names);
  return words.length === 0 ? [] : [{ hash, kind, words }];
};

const summaryPlace = (page) => ({ hash: '', kind: 'summary', words: [page.summary] });

function componentEntry(doc, { subtitleSlug }) {
  const names = (list) => (list ?? []).map((entry) => entry.name);
  return {
    page: doc.name,
    path: `/components/${doc.tag.replace(TAG_PREFIX, '')}`,
    places: [
      summaryPlace(doc),
      ...apiPlace(
        'property',
        subtitleSlug(API, 'Properties'),
        doc.props.flatMap((prop) => [prop.attribute, prop.name])
      ),
      ...apiPlace('event', subtitleSlug(API, 'Events'), names(doc.events)),
      ...apiPlace('slot', subtitleSlug(API, 'Slots'), names(doc.slots)),
      ...apiPlace('method', subtitleSlug(API, 'Methods'), names(doc.methods)),
      ...doc.examples.map((example) => ({
        hash: subtitleSlug(EXAMPLES, example.title),
        kind: 'example',
        words: [example.title],
      })),
    ],
  };
}

const patternEntry = (pattern, { slugOf }) => ({
  page: pattern.label,
  path: pattern.path,
  places: [
    summaryPlace(pattern),
    ...pattern.sections.map(({ heading }) => ({ hash: slugOf(heading), kind: 'section', words: [heading] })),
  ],
});

const formEntry = ({ doc, page }, { slugOf, subtitleSlug }) => ({
  page: page.label,
  path: page.path,
  places: [
    summaryPlace(page),
    ...doc.sections.flatMap(({ blocks, heading }) => [
      { hash: slugOf(heading), kind: 'section', words: [heading] },
      ...blocks
        .filter((block) => block.kind === 'example')
        .map(({ example }) => ({
          hash: subtitleSlug(slugOf(heading), example.title),
          kind: 'example',
          words: [example.title],
        })),
    ]),
  ],
});

/** The entries of every component, form and pattern page; `anchors` is the site's own naming of the places. */
export const searchIndex = ({ docs, forms, patterns }, anchors) => [
  ...docs.map((doc) => componentEntry(doc, anchors)),
  ...forms.map((form) => formEntry(form, anchors)),
  ...patterns.map((pattern) => patternEntry(pattern, anchors)),
];
