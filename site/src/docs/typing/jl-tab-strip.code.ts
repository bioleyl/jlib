import type { JlTabStrip } from '@syware/jlib';

type Doc = 'readme' | 'invoice' | 'notes';

declare function show(doc: Doc): void; // (not shown)

const strip = document.querySelector<JlTabStrip<Doc>>('jl-tab-strip');
strip?.items.set([
  { href: '#/docs/readme', id: 'readme', label: 'README' },
  { description: 'Shop', href: '#/docs/invoice', id: 'invoice', label: 'Invoice 12' },
]);
// @ts-expect-error: 'settings' is not one of the strip's tabs
strip?.value.set('settings');
strip?.events.register('select', (doc) => show(doc)); // doc: Doc
strip?.events.register('close', (doc) => strip.items.set(strip.items.get().filter((tab) => tab.id !== doc)));
