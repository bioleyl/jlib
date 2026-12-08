import { Jadis } from '@jadis/core';
import { JlOutline } from '@syware/jlib';

import type { OutlineItem } from '@syware/jlib';

type Part = 'general' | 'access';

declare function scrollTo(part: Part): void; // (not shown)

const PARTS: OutlineItem<Part>[] = [
  { id: 'general', label: 'General' },
  { id: 'access', label: 'Access' },
];

export class AppSettingsOutline extends Jadis {
  static readonly selector = 'app-settings-outline';

  templateHtml(): Node {
    // value="billing" does not compile.
    return <JlOutline<Part> items={PARTS} value="general" onSelect={(part) => scrollTo(part)} />;
  }
}

AppSettingsOutline.register();
