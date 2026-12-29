import type { JlAccordionItem } from '../molecules/jl-accordion-item';
import type { JlField } from '../molecules/jl-field';
import type {
  FormCheck,
  FormCheckOptions,
  FormValues,
  SchemaCheckOptions,
  SchemaIssue,
  SchemaName,
  StandardSchema,
} from '../types/form-check.types';

/** A named control of a form: jlib's, or a native one. */
type Control = HTMLElement & { readonly validationMessage: string };

type Problem = { name: string; message: string };

type Outcome = { problems: Problem[]; values: unknown };

type Errors = ReadonlyMap<string, string>;

type AnyOptions = FormCheckOptions | SchemaCheckOptions<StandardSchema>;

// Named, and able to say what is wrong with their value, but not answers.
const NOT_ANSWERS = 'button, fieldset, output, object';

// What hides the fields it holds while closed.
const SECTIONS = 'details, jl-accordion-item';

// How long the focus waits for a section that opens to show its fields: it takes two or three.
const SHOWN_FRAMES = 10;

const isControl = (element: Element): element is Control =>
  'validationMessage' in element && !element.matches(NOT_ANSWERS);

const nameOf = (control: Element): string => control.getAttribute('name') ?? '';

/** The value of an input of a component (`value`, `checked`); undefined for a native element, which has none. */
function inputValue(control: Element, name: string): unknown {
  const input: unknown = Reflect.get(control, name);
  const readable = typeof input === 'object' && input !== null && typeof Reflect.get(input, 'get') === 'function';
  return readable ? (input as { get(): unknown }).get() : undefined;
}

// Not `:disabled`: jsdom, where apps test their views, matches it on every component with a `disabled` input.
const isOff = (control: Element): boolean =>
  (inputValue(control, 'disabled') ?? Reflect.get(control, 'disabled')) === true
  || control.closest('fieldset[disabled]') !== null;

const controlsOf = (form: HTMLFormElement): Control[] =>
  [...form.querySelectorAll('[name]')]
    .filter(isControl)
    .filter((control) => nameOf(control) !== '' && !isOff(control));

const fieldOf = (control: Element): JlField | null => control.closest<JlField>('jl-field');

/**
 * A control's answer, typed: a number from a number input, a list from a tag input, whether a box is ticked. A native
 * control answers what the form sends for it.
 */
function answerOf(control: Control, sent: FormData): unknown {
  const checked = inputValue(control, 'checked');
  if (typeof checked === 'boolean') {
    return checked;
  }
  const files: unknown = Reflect.get(control, 'files');
  if (Array.isArray(files)) {
    return files;
  }
  const single = inputValue(control, 'value');
  // Not `??`: an empty number input answers null.
  const value = single === undefined ? inputValue(control, 'values') : single;
  // A text is the one the form sends: a select without a placeholder shows its first option, and its value stays ''.
  return typeof value === 'string' || value === undefined ? (sent.get(nameOf(control)) ?? value) : value;
}

/** The answer of the controls that share a name: the values of the boxes ticked, the radio chosen, or every answer. */
function answerTogether(controls: readonly Control[], sent: FormData): unknown {
  const [first] = controls;
  if (first === undefined || first.matches('[type="radio"]')) {
    return first && sent.get(nameOf(first));
  }
  if (inputValue(first, 'value') === undefined) {
    return sent.getAll(nameOf(first));
  }
  return inputValue(first, 'checked') === undefined
    ? controls.map((control) => answerOf(control, sent))
    : controls.filter((control) => inputValue(control, 'checked')).map((control) => inputValue(control, 'value'));
}

function valuesOf(form: HTMLFormElement): FormValues {
  const sent = new FormData(form);
  const byName = Map.groupBy(controlsOf(form), nameOf);
  return Object.fromEntries(
    [...byName].map(([name, controls]) => {
      const [only, ...others] = controls;
      return [
        name,
        only !== undefined && others.length === 0 ? answerOf(only, sent) : answerTogether(controls, sent),
      ];
    })
  );
}

/** The name of the control an issue is about: the first step of its path (`['tags', 2]` is about `tags`). */
function issueName({ path }: SchemaIssue): string {
  const [first] = path ?? [];
  return String(typeof first === 'object' ? first.key : (first ?? ''));
}

/** The errors by their name, the first of each: what a field has room for. */
const errorsOf = (problems: readonly Problem[]): Errors =>
  new Map(problems.toReversed().map(({ name, message }) => [name, message]));

/** What the controls' own constraints say, in the words of the browser or of jlib. */
const ownProblems = (form: HTMLFormElement): Problem[] =>
  controlsOf(form)
    .filter((control) => control.validationMessage)
    .map((control) => ({ message: control.validationMessage, name: nameOf(control) }));

/** Writes the errors under their fields, and clears the one of a control that has none. */
function writeErrors(controls: readonly Control[], errors: Errors): void {
  for (const control of controls) {
    fieldOf(control)?.error.set(errors.get(nameOf(control)) ?? '');
  }
}

const sectionOf = (element: Element): HTMLDetailsElement | JlAccordionItem | null | undefined =>
  element.parentElement?.closest<HTMLDetailsElement | JlAccordionItem>(SECTIONS);

/** Opens the closed sections a control is in: an error in one shows nowhere, and the control takes no focus. */
function openSections(control: Element): void {
  const section = sectionOf(control);
  if (!section) {
    return;
  }
  if (section instanceof HTMLDetailsElement) {
    section.open = true;
  } else {
    section.open.set(true);
  }
  openSections(section);
}

/** Focuses a control, once it shows: what a section holds cannot take the focus until its opening has begun. */
function focusOnceShown(control: HTMLElement, frames = SHOWN_FRAMES): void {
  if (!sectionOf(control) || frames === 0 || control.checkVisibility()) {
    control.focus();
    return;
  }
  requestAnimationFrame(() => focusOnceShown(control, frames - 1));
}

const showsError = (control: Control): boolean => (fieldOf(control)?.error.get() ?? '') !== '';

class FormChecker implements FormCheck {
  // `refused` names the fields whose error came from outside: checking the others again must not clear it.
  private _refused = new Set<string>();
  // The last check asked for: a slow schema (one that asks the server) may answer after the next one.
  private _asked = 0;
  private _submitting = false;

  constructor(
    private readonly _form: HTMLFormElement,
    private readonly _options: AnyOptions
  ) {}

  listen(): void {
    const { signal } = this._options;
    this._form.noValidate = true;
    this._form.addEventListener('submit', (event) => void this.onSubmit(event), { signal });
    this._form.addEventListener('reset', () => this.clear(), { signal });
    // The events of jlib's controls do not bubble: the form hears them on their way down.
    for (const type of ['input', 'change']) {
      this._form.addEventListener(type, (event) => void this.onChange(event.target), { capture: true, signal });
    }
  }

  showErrors(errors: Partial<Record<string, string>>): void {
    const given = Object.entries(errors).filter((entry): entry is [string, string] => Boolean(entry[1]));
    const shown = new Map(given);
    this._refused = new Set(shown.keys());
    this._asked += 1;
    this.show(shown);
  }

  private async onSubmit(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    if (this._submitting) {
      return;
    }
    this._submitting = true;
    await this.send().finally(() => {
      this._submitting = false;
    });
  }

  private async send(): Promise<void> {
    const { signal, submit } = this._options;
    this.clear();
    const { problems, values } = await this.check();
    if (signal.aborted) {
      return;
    }
    if (problems.length > 0) {
      this.show(errorsOf(problems));
      return;
    }
    // The overloads of checkForm tie what `submit` takes to what the schema gives.
    await (submit as (values: unknown, check: FormCheck) => unknown)(values, this);
  }

  /** Checks the fields that show an error again: no other gets one before the next submission. */
  private async onChange(changed: EventTarget | null): Promise<void> {
    if (changed instanceof Element) {
      this._refused.delete(nameOf(changed));
    }
    if (this._submitting || !controlsOf(this._form).some(showsError)) {
      return;
    }
    this._asked += 1;
    const asked = this._asked;
    const { problems } = await this.check();
    if (asked !== this._asked || this._options.signal.aborted) {
      return;
    }
    const checked = controlsOf(this._form).filter(
      (control) => showsError(control) && !this._refused.has(nameOf(control))
    );
    writeErrors(checked, errorsOf(problems));
  }

  private async check(): Promise<Outcome> {
    const values = valuesOf(this._form);
    const result = (await this._options.schema?.['~standard'].validate(values)) ?? { value: values };
    const own = ownProblems(this._form);
    if (result.issues === undefined) {
      return { problems: own, values: result.value };
    }
    const found = result.issues.map((issue) => ({ message: issue.message, name: issueName(issue) }));
    // The schema's words come first: the page wrote them, where the browser says "Please fill out this field."
    return { problems: [...found, ...own], values };
  }

  private clear(): void {
    this._refused.clear();
    this._asked += 1;
    writeErrors(controlsOf(this._form), new Map());
    this._options.alert?.toggleAttribute('hidden', true);
  }

  private show(errors: Errors): void {
    const wrong = controlsOf(this._form).filter((control) => errors.has(nameOf(control)));
    writeErrors(wrong, errors);
    // The first again, last: among sections that open one at a time, it is the one left open.
    const first = wrong.slice(0, 1);
    for (const control of [...wrong, ...first]) {
      openSections(control);
    }
    for (const control of first) {
      focusOnceShown(control);
    }
    const placed = new Set(wrong.filter((control) => fieldOf(control) !== null).map(nameOf));
    this.showOthers([...errors].filter(([name]) => !placed.has(name)));
  }

  /** Shows what no field has room for, or fails: a form that refuses to submit must say why. */
  private showOthers(others: readonly (readonly [name: string, message: string])[]): void {
    const { alert } = this._options;
    if (others.length === 0) {
      return;
    }
    if (alert === undefined) {
      const list = others.map(([name, message]) => `${name || 'the whole form'}: ${message}`).join('; ');
      throw new Error(`checkForm() has neither a jl-field nor an alert to show: ${list}`);
    }
    alert.description.set(others.map(([, message]) => message).join(' '));
    alert.hidden = false;
  }
}

/**
 * Checks a form as SyWare's forms do: when it is submitted, then each time a field that shows an error changes. What
 * is wrong is written under its `jl-field`, and the first wrong control gets the focus; `submit` runs once every
 * answer is right, with the values the schema gives. The schema is of any library that follows Standard Schema (Zod,
 * Valibot, ArkType…); its keys are the names of the controls. The controls' own constraints (`required`, `min`,
 * `type="email"`…) are checked too, or alone without a schema.
 *
 * ```ts
 * checkForm(form, { schema: Order, signal: this.killSignal, submit: (order, check) => this.save(order, check) });
 * check.showErrors({ customer: 'No customer has this name.' }); // in save: what the server refused
 * ```
 */
export function checkForm<Schema extends StandardSchema>(
  form: HTMLFormElement,
  options: SchemaCheckOptions<Schema>
): FormCheck<SchemaName<Schema>>;
export function checkForm(form: HTMLFormElement, options: FormCheckOptions): FormCheck;
export function checkForm(form: HTMLFormElement, options: AnyOptions): FormCheck {
  const checker = new FormChecker(form, options);
  checker.listen();
  return checker;
}
