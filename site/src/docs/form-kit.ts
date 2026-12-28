// What the pages of the forms section are written with, beside the words of the pattern pages (pattern-kit.ts).
import { shownSnippet } from '../lib/snippets';

import type { FormBlock, FormExample, FormSection } from '../types/form-docs.types';

export const formSection = (heading: string, ...blocks: FormBlock[]): FormSection => ({ blocks, heading });

/** A component of an app that runs in the page, with its file. */
export const formExample = (example: Omit<FormExample, 'script'>, source: string): FormBlock => ({
  example: { ...example, script: shownSnippet(source) },
  kind: 'example',
});

/** What an example's component gives, written under it: the element, and the listener of the component's event. */
export function shownValues(hint: string): { out: HTMLElement; show: (values: unknown) => void } {
  const out = document.createElement('pre');
  out.className = 'muted values';
  out.textContent = hint;
  const show = (values: unknown): void => {
    out.textContent = JSON.stringify(
      values,
      (_key, value: unknown) => (value instanceof File ? `File ${value.name}` : value),
      2
    );
  };
  return { out, show };
}
