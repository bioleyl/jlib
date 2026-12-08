import type { JlOutline } from '@syware/jlib';

type Part = 'general' | 'access';

declare function sectionOf(part: Part): Element; // (not shown)

const outline = document.querySelector<JlOutline<Part>>('jl-outline');
outline?.items.set([
  { id: 'general', label: 'General' },
  { id: 'access', label: 'Access' },
]);
// @ts-expect-error: 'billing' is not one of the outline's sections
outline?.value.set('billing');
outline?.events.register('select', (part) => sectionOf(part).scrollIntoView()); // part: Part
