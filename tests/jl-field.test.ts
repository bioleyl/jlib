// @vitest-environment jsdom
// jl-field as an app's tests meet it, in jsdom: the one message under its control, and what the control is told.
import { beforeEach, describe, expect, it } from 'vitest';

import { JlIcon } from '../src/atoms/jl-icon';
// biome-ignore lint/style/useImportType: the module registers the element the test creates
import { JlInput } from '../src/atoms/jl-input';
// biome-ignore lint/style/useImportType: the module registers the element the test creates
import { JlField } from '../src/molecules/jl-field';
import { settle } from './support/jsdom';

const ERROR = 'Enter a date.';
const HINT = 'As on the work order.';
const WARNING = 'This is not a date: it will be kept as text.';

const mount = async (attributes: Record<string, string> = {}): Promise<{ field: JlField; input: JlInput }> => {
  const field = document.createElement('jl-field') as JlField;
  const input = document.createElement('jl-input') as JlInput;
  for (const [name, value] of Object.entries(attributes)) {
    field.setAttribute(name, value);
  }
  field.append(input);
  document.body.append(field);
  await settle();
  return { field, input };
};

const textOf = (field: JlField): Element | null | undefined => field.shadowRoot?.querySelector('.message-text');

const iconOf = (field: JlField): string | undefined =>
  field.shadowRoot?.querySelector<JlIcon>(JlIcon.selector)?.name.get();

/** What screen readers say of the control besides its name. */
const descriptionOf = (input: JlInput): string =>
  input.shadowRoot?.getElementById('field-note')?.textContent ?? '';

describe('a warning on jl-field', () => {
  beforeEach(() => {
    document.body.replaceChildren();
  });

  it('shows, and leaves the control valid', async () => {
    const { field, input } = await mount({ warning: WARNING });
    expect(textOf(field)?.textContent).toBe(WARNING);
    expect(iconOf(field)).toBe('triangle-alert');
    expect(field.hasAttribute('has-warning')).toBe(true);
    expect(field.hasAttribute('has-error')).toBe(false);
    expect(input.invalid.get()).toBe(false);
    expect(input.checkValidity()).toBe(true);
  });

  it('describes the control before the hint, which stays', async () => {
    const { field, input } = await mount({ hint: HINT, warning: WARNING });
    expect(descriptionOf(input)).toBe(`${WARNING} ${HINT}`);
    field.warning.set('');
    expect(descriptionOf(input)).toBe(HINT);
    expect(field.hasAttribute('has-warning')).toBe(false);
  });

  it('gives way to an error, and comes back once it is cleared', async () => {
    const { field, input } = await mount({ error: ERROR, hint: HINT, warning: WARNING });
    expect(textOf(field)?.textContent).toBe(ERROR);
    expect(iconOf(field)).toBe('circle-alert');
    expect(descriptionOf(input)).toBe(ERROR);
    expect(input.invalid.get()).toBe(true);

    field.error.set('');
    expect(textOf(field)?.textContent).toBe(WARNING);
    expect(iconOf(field)).toBe('triangle-alert');
    expect(descriptionOf(input)).toBe(`${WARNING} ${HINT}`);
    expect(input.invalid.get()).toBe(false);
  });

  it('is not written again when it has not changed, or the live region would repeat it', async () => {
    const { field } = await mount({ warning: WARNING });
    const written = textOf(field)?.firstChild;
    field.warning.set(WARNING);
    expect(textOf(field)?.firstChild).toBe(written);
  });

  it('makes nothing in a field without a message', async () => {
    const { field } = await mount({ hint: HINT });
    expect(textOf(field)).toBeNull();
  });
});
