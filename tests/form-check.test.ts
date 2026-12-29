// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';

import { Order as ArktypeOrder } from '../site/src/docs/forms/demos/schemas/arktype';
import { Order as ValibotOrder } from '../site/src/docs/forms/demos/schemas/valibot';
import { Order as ZodOrder } from '../site/src/docs/forms/demos/schemas/zod';
import {
  checkForm,
  define,
  JlAccordion,
  JlAccordionItem,
  JlAlert,
  JlCheckbox,
  JlField,
  JlInput,
  JlInputList,
  JlNumberInput,
  JlTabPanel,
  JlTabs,
  JlTagInput,
} from '../src/index';
import { fillBrowserGaps, settle } from './support/jsdom';

import type { FormCheck, FormValues } from '../src/index';

const Order = z.object({
  customer: z.string().min(1, 'Enter the customer.'),
  tags: z.array(z.string().max(5, 'Five letters at most.')),
  total: z.number('Enter the total.').min(1, 'At least 1.'),
});

const FIELDS = `
  <jl-field label="Customer"><jl-input name="customer"></jl-input></jl-field>
  <jl-field label="Total"><jl-number-input name="total"></jl-number-input></jl-field>
  <jl-field label="Tags"><jl-tag-input name="tags"></jl-tag-input></jl-field>`;

const guard = { controller: new AbortController() };

async function mountForm(html: string): Promise<HTMLFormElement> {
  document.body.innerHTML = `<form>${html}</form>`;
  await settle();
  return document.querySelector('form') as HTMLFormElement;
}

const controlOf = <Control extends HTMLElement>(name: string): Control =>
  document.querySelector(`[name="${name}"]`) as Control;

const errorOf = (name: string): string | undefined => controlOf(name).closest<JlField>('jl-field')?.error.get();

const errors = (): (string | undefined)[] => ['customer', 'total', 'tags'].map(errorOf);

async function submit(form: HTMLFormElement): Promise<void> {
  form.dispatchEvent(new SubmitEvent('submit', { cancelable: true }));
  await settle();
}

/** Answers as a person does: the value, then the control's own event. */
async function answer(name: string, value: string | number): Promise<void> {
  const control = controlOf<JlInput>(name);
  control.value.set(value as string);
  control.events.emit('input', value as string);
  await settle();
}

beforeAll(() => {
  fillBrowserGaps();
  define(
    JlAccordion,
    JlAccordionItem,
    JlAlert,
    JlCheckbox,
    JlField,
    JlInput,
    JlInputList,
    JlNumberInput,
    JlTabPanel,
    JlTabs,
    JlTagInput
  );
});

afterEach(() => {
  guard.controller.abort();
  guard.controller = new AbortController();
});

describe('checkForm with a schema', () => {
  const start = async (
    save: (order: z.output<typeof Order>) => void | Promise<void> = () => undefined
  ): Promise<{ check: FormCheck<keyof z.input<typeof Order>>; form: HTMLFormElement }> => {
    const form = await mountForm(FIELDS);
    return { check: checkForm(form, { schema: Order, signal: guard.controller.signal, submit: save }), form };
  };

  it('writes what is wrong under each field, focuses the first, and submits nothing', async () => {
    const save = vi.fn();
    const { form } = await start(save);
    expect(errors()).toEqual(['', '', '']);
    await submit(form);
    expect(errors()).toEqual(['Enter the customer.', 'Enter the total.', '']);
    expect(controlOf<JlInput>('customer').invalid.get()).toBe(true);
    expect(document.activeElement).toBe(controlOf('customer'));
    expect(save).not.toHaveBeenCalled();
  });

  it('gives the values with their types once they are right', async () => {
    const save = vi.fn();
    const { form } = await start(save);
    controlOf<JlInput>('customer').value.set('Alpine');
    controlOf<JlNumberInput>('total').value.set(120.5);
    controlOf<JlTagInput>('tags').value.set(['a', 'b']);
    await submit(form);
    expect(save).toHaveBeenCalledOnce();
    expect(save.mock.calls[0]?.[0]).toEqual({ customer: 'Alpine', tags: ['a', 'b'], total: 120.5 });
    expect(errors()).toEqual(['', '', '']);
  });

  it('puts what is wrong with one value of a list under its field', async () => {
    const { form } = await start();
    controlOf<JlTagInput>('tags').value.set(['short', 'too long']);
    await submit(form);
    expect(errorOf('tags')).toBe('Five letters at most.');
  });

  it('checks a field again as it changes, and gives no other one an error meanwhile', async () => {
    const { form } = await start();
    await answer('total', 0);
    expect(errors()).toEqual(['', '', '']);
    await submit(form);
    expect(errorOf('total')).toBe('At least 1.');
    await answer('total', 3);
    expect(errors()).toEqual(['Enter the customer.', '', '']);
    await answer('total', 0);
    expect(errors()).toEqual(['Enter the customer.', '', '']);
  });

  it('shows what the server refused until that field changes', async () => {
    const { check } = await start();
    await answer('customer', 'Alpine');
    await answer('total', 3);
    check.showErrors({ customer: 'No such customer.', total: 'Over the limit.' });
    expect(document.activeElement).toBe(controlOf('customer'));
    await answer('total', 2);
    expect(errors()).toEqual(['No such customer.', '', '']);
    await answer('customer', 'Dupont');
    expect(errors()).toEqual(['', '', '']);
  });

  it('waits for a submission to end before it takes another', async () => {
    const saving = Promise.withResolvers<void>();
    const save = vi.fn(() => saving.promise);
    const { form } = await start(save);
    await answer('customer', 'Alpine');
    await answer('total', 3);
    await submit(form);
    await submit(form);
    expect(save).toHaveBeenCalledOnce();
    saving.resolve();
    await settle();
    await submit(form);
    expect(save).toHaveBeenCalledTimes(2);
  });

  it('forgets its errors with a reset, and stops with its signal', async () => {
    const { form } = await start();
    await submit(form);
    form.reset();
    await settle();
    expect(errors()).toEqual(['', '', '']);
    guard.controller.abort();
    await submit(form);
    expect(errors()).toEqual(['', '', '']);
  });
});

describe('checkForm and what has no field', () => {
  const Dates = z
    .object({ from: z.string(), to: z.string() })
    .refine(({ from, to }) => from <= to, 'The end is before the start.');
  const datesHtml = `<jl-alert tone="danger" hidden></jl-alert>
    <jl-field label="From"><jl-input name="from" value="2"></jl-input></jl-field>
    <jl-field label="To"><jl-input name="to" value="1"></jl-input></jl-field>`;

  it('shows it in the alert, until the next submission', async () => {
    const form = await mountForm(datesHtml);
    const alert = document.querySelector('jl-alert') as JlAlert;
    checkForm(form, { alert, schema: Dates, signal: guard.controller.signal, submit: () => undefined });
    await submit(form);
    expect([alert.hidden, alert.description.get()]).toEqual([false, 'The end is before the start.']);
    controlOf<JlInput>('to').value.set('3');
    await submit(form);
    expect(alert.hidden).toBe(true);
  });

  it('lists several there in the order the schema gives them, the first of each name', async () => {
    const form = await mountForm(datesHtml);
    const alert = document.querySelector('jl-alert') as JlAlert;
    const Hidden = z.object({
      code: z.string('No code.').min(9, 'Too short.'),
      place: z.string('No place.'),
    });
    checkForm(form, { alert, schema: Hidden, signal: guard.controller.signal, submit: () => undefined });
    await submit(form);
    expect(alert.description.get()).toBe('No code. No place.');
  });

  it('fails when there is no alert either', async () => {
    const form = await mountForm(datesHtml);
    const check = checkForm(form, { schema: Dates, signal: guard.controller.signal, submit: () => undefined });
    expect(() => check.showErrors({ from: '', to: 'Too late.' })).not.toThrow();
    const failure = (): void => (check as FormCheck).showErrors({ postcode: 'Unknown.' });
    expect(failure).toThrow('postcode: Unknown.');
  });
});

describe('checkForm and a field with several values', () => {
  const Record = z.object({
    titles: z.array(z.string().max(5, 'Five letters at most.')).min(1, 'Enter a title.'),
  });

  it('puts what is wrong under it, and gives its values once they are right', async () => {
    const save = vi.fn();
    const form = await mountForm(
      '<jl-field label="Titles"><jl-input-list name="titles"></jl-input-list></jl-field>'
    );
    checkForm(form, { schema: Record, signal: guard.controller.signal, submit: save });
    const list = controlOf<JlInputList>('titles');
    await submit(form);
    expect(errorOf('titles')).toBe('Enter a title.');
    expect(list.invalid.get()).toBe(true);
    expect(document.activeElement).toBe(list);
    list.values.set(['short', 'too long']);
    list.events.emit('change', list.values.get());
    await settle();
    expect(errorOf('titles')).toBe('Five letters at most.');
    list.values.set(['short', 'long']);
    await submit(form);
    expect(errorOf('titles')).toBe('');
    expect(save.mock.calls[0]?.[0]).toEqual({ titles: ['short', 'long'] });
  });
});

describe('checkForm and closed sections', () => {
  const field = (name: string): string => `<jl-field label="A"><jl-input name="${name}"></jl-input></jl-field>`;
  const Both = z.object({ one: z.string().min(1, 'Enter one.'), two: z.string().min(1, 'Enter two.') });

  it('opens those that hold a wrong field, and only those', async () => {
    const form = await mountForm(`
      <jl-accordion-item class="right" heading="Right">${field('fine')}</jl-accordion-item>
      <jl-accordion-item class="wrong" heading="Wrong"><details>${field('one')}</details></jl-accordion-item>
      <details class="other">${field('two')}</details>`);
    checkForm(form, { schema: Both, signal: guard.controller.signal, submit: () => undefined });
    await submit(form);
    const isOpen = (selector: string): boolean | undefined =>
      form.querySelector<JlAccordionItem>(selector)?.open.get();
    expect([isOpen('.right'), isOpen('.wrong')]).toEqual([false, true]);
    expect([...form.querySelectorAll('details')].map((section) => section.open)).toEqual([true, true]);
    expect(document.activeElement).toBe(controlOf('one'));
  });

  it('shows the tab of a wrong field, around the component that holds the form too', async () => {
    document.body.innerHTML = `
      <jl-tabs value="links">
        <jl-tab-panel name="fields" label="Fields"><div class="view"></div></jl-tab-panel>
        <jl-tab-panel name="links" label="Links"></jl-tab-panel>
      </jl-tabs>`;
    const view = document.querySelector('.view')?.attachShadow({ mode: 'open' }) as ShadowRoot;
    view.innerHTML = `<form>${field('one')}</form>`;
    await settle();
    const form = view.querySelector('form') as HTMLFormElement;
    checkForm(form, {
      schema: Both.pick({ one: true }),
      signal: guard.controller.signal,
      submit: () => undefined,
    });
    await submit(form);
    expect(document.querySelector<JlTabs>('jl-tabs')?.value.get()).toBe('fields');
    expect(view.activeElement).toBe(view.querySelector('[name="one"]'));
  });
});

describe('checkForm submitted from outside the form', () => {
  it('resolves once the submission is over: refused, or saved', async () => {
    const form = await mountForm(FIELDS);
    const steps: string[] = [];
    const saving = Promise.withResolvers<void>();
    const check = checkForm(form, {
      schema: Order,
      signal: guard.controller.signal,
      submit: async () => {
        await saving.promise;
        steps.push('saved');
      },
    });
    await check.submit();
    expect([errors()[0], steps]).toEqual(['Enter the customer.', []]);

    await answer('customer', 'Ada');
    controlOf<JlNumberInput>('total').value.set(3);
    const both = Promise.all([check.submit(), check.submit()]).then(() => steps.push('over'));
    await settle();
    expect(steps).toEqual([]);
    saving.resolve();
    await both;
    expect(steps).toEqual(['saved', 'over']);
  });
});

describe('checkForm with a slow schema', () => {
  it('keeps the answer to the last change', async () => {
    // Zod asks an async rule twice: as a sync one first.
    const asked: { name: string; answer: (free: boolean) => void }[] = [];
    const isFree = (name: string): Promise<boolean> =>
      new Promise((resolve) => asked.push({ answer: resolve, name }));
    const reply = async (name: string, free: boolean): Promise<void> => {
      for (const question of asked.filter((one) => one.name === name)) {
        question.answer(free);
      }
      await settle();
    };
    const form = await mountForm('<jl-field label="Name"><jl-input name="name" value="a"></jl-input></jl-field>');
    checkForm(form, {
      schema: z.object({ name: z.string().refine(isFree, 'Taken.') }),
      signal: guard.controller.signal,
      submit: () => undefined,
    });
    await submit(form);
    await reply('a', false);
    expect(errorOf('name')).toBe('Taken.');
    await answer('name', 'b');
    await answer('name', 'c');
    await reply('c', true);
    await reply('b', false);
    expect(errorOf('name')).toBe('');
  });
});

describe('the values of a form', () => {
  const read = async (html: string): Promise<FormValues> => {
    const form = await mountForm(html);
    const save = vi.fn();
    checkForm(form, { signal: guard.controller.signal, submit: save });
    await submit(form);
    return save.mock.calls[0]?.[0] as FormValues;
  };

  it('say whether one box is ticked, and which of several of one name are', async () => {
    expect(
      await read(`<jl-checkbox name="terms" checked></jl-checkbox>
        <jl-checkbox name="days" value="mon" checked></jl-checkbox>
        <jl-checkbox name="days" value="tue"></jl-checkbox>
        <jl-checkbox name="days" value="wed" checked></jl-checkbox>`)
    ).toEqual({ days: ['mon', 'wed'], terms: true });
  });

  it('are null for a number left empty, and a list for a field with several values', async () => {
    const list = `<jl-input-list name="titles" values='["a","b"]'></jl-input-list>`;
    expect(await read(`<jl-number-input name="total"></jl-number-input>${list}`)).toEqual({
      titles: ['a', 'b'],
      total: null,
    });
  });

  it('leave out what is disabled or has no name', async () => {
    expect(
      await read(`<jl-input value="x"></jl-input><jl-input name="off" value="x" disabled></jl-input>
        <fieldset disabled><jl-input name="group" value="x"></jl-input></fieldset>
        <jl-input name="kept" value="x"></jl-input>`)
    ).toEqual({ kept: 'x' });
  });

  it('hold native controls as the form sends them', async () => {
    expect(
      await read(`<input type="hidden" name="id" value="7" /><button name="go" value="1">Go</button>
        <input type="radio" name="size" value="s" /><input type="radio" name="size" value="m" checked />`)
    ).toEqual({ id: '7', size: 'm' });
  });
});

// The three the documentation shows: what they share is Standard Schema, and nothing else of them is used.
describe.each([
  ['Zod', ZodOrder],
  ['Valibot', ValibotOrder],
  ['ArkType', ArktypeOrder],
])('checkForm with a schema of %s', (_library, schema) => {
  it('writes its messages under the fields, then gives its values', async () => {
    const form = await mountForm(FIELDS);
    const save = vi.fn();
    checkForm(form, { schema, signal: guard.controller.signal, submit: (order) => save(order) });
    await submit(form);
    expect(errorOf('customer')).toBe('Enter the customer.');
    expect(errorOf('total')).toMatch(/^Enter (the|a) total/);
    await answer('customer', 'Alpine');
    await answer('total', 120.5);
    await submit(form);
    expect(errors()).toEqual(['', '', '']);
    expect(save.mock.calls[0]?.[0]).toMatchObject({ customer: 'Alpine', total: 120.5 });
  });
});
