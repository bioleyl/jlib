import type { PatternBlock } from './patterns.types';

/** Has the router ask before it leaves the page an example runs in. */
export type GuardPage = (canLeave: () => Promise<boolean>) => void;

/** A component of an app that runs in the page, with its code. */
export type FormExample = {
  title: string;
  description?: string;
  /** What the page shows of it: the component, and what it gave. Called once the page is drawn. */
  draw: (guard: GuardPage) => Node[];
  script: string;
};

/** A piece of a page of the forms section: those of the pattern pages, and forms that run. */
export type FormBlock = PatternBlock | { kind: 'example'; example: FormExample };

export type FormSection = { heading: string; blocks: readonly FormBlock[] };

/** What a page of the forms section says; its name and address are in `docs/form-pages.ts`. */
export type FormDoc = { title: string; lead: string; sections: readonly FormSection[] };
