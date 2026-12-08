import { Jadis } from '@jadis/core';
import { JlTabStrip } from '@syware/jlib';

import type { TabStripItem } from '@syware/jlib';

type Doc = 'readme' | 'invoice' | 'notes';

declare function closeDoc(doc: Doc): void; // (not shown)

const OPEN: TabStripItem<Doc>[] = [
  { href: '#/docs/readme', id: 'readme', label: 'README' },
  { description: 'Shop', href: '#/docs/invoice', id: 'invoice', label: 'Invoice 12' },
];

export class AppOpenDocs extends Jadis {
  static readonly selector = 'app-open-docs';

  templateHtml(): Node {
    // value="settings" does not compile.
    return <JlTabStrip<Doc> items={OPEN} value="readme" closable onClose={(doc) => closeDoc(doc)} />;
  }
}

AppOpenDocs.register();
