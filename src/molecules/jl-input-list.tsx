import { css } from '@jadis/core';
import { Plus, X } from 'lucide';

import { JlButton } from '../atoms/jl-button';
import { INPUT_TYPES, JlInput } from '../atoms/jl-input';
import { JlSelect } from '../atoms/jl-select';
import { JlTextarea } from '../atoms/jl-textarea';
import { JlFormControl } from '../base/jl-form-control';
import { clampedNumber, jsonOf, oneOf, stringList } from '../lib/attributes';
import { registerIcons } from '../lib/icons';
import {
  canAddRow,
  emptyRow,
  filledOrigins,
  filledValues,
  filledValuesOf,
  rowsOf,
  withoutRowAt,
  withRowAt,
} from '../lib/input-list';
import { jlText } from '../lib/texts';
import { BASE_STYLES } from '../styles/shared';
import styles from './jl-input-list.css?inline';

import type { InputType } from '../types/jl-input.types';
import type { SelectOption } from '../types/jl-select.types';

registerIcons({ plus: Plus, x: X });

const NO_LIMIT = 0;
const MAX_LIMIT = 1000;

/** The control of each row: a select among the options, a text area when multiline, or an input. */
type RowKind = 'select' | 'textarea' | 'input';
type RowControl = JlSelect | JlTextarea | JlInput;
/** A row drawn: its control, and the button that removes it. */
type DrawnRow = { control: RowControl; remove: JlButton };

/**
 * Hears a row's control or button for as long as the row lives. `events.register` stops at the element's
 * disconnection, and a list taken out of the page and put back keeps its rows: they heard nothing any more.
 */
function hear<Detail = string>(element: HTMLElement, name: string, heard: (detail: Detail) => void): void {
  element.addEventListener(name, (event) => heard((event as CustomEvent<Detail>).detail));
}

/**
 * A field with several values, each in its own row: typed in an input (or a text area when `multiline`), or picked
 * from `options`. People add a row and remove one; `max` caps how many. `values` holds those filled in, in their
 * order, and `change` fires with them. Put it in a `jl-field` for its label, hint and error. The form gets each value
 * under the field's name.
 */
export class JlInputList extends JlFormControl {
  static readonly selector = 'jl-input-list';

  readonly events = this.useEvents<{ change: string[] }>();

  /** The values filled in, in their order; rows left empty are not among them. */
  readonly values = this.useChange<string[]>([], (values) => this.follow(values), {
    attribute: 'values',
    // Texts, whatever the JSON holds: `values='[1,2]'` for a list of numbers.
    parse: stringList,
  });
  /** The input of each row: text, a number, a date, a link… */
  readonly type = this.useChange<InputType>('text', () => this.drawRows(), {
    attribute: 'type',
    parse: oneOf(INPUT_TYPES, 'text'),
  });
  /** Each value on several lines, in a text area. */
  readonly multiline = this.useChange(false, () => this.drawRows(), { attribute: 'multiline' });
  /** The values to pick from, each row a select; none lets people type. */
  readonly options = this.useChange<SelectOption[]>([], () => this.drawRows(), {
    attribute: 'options',
    parse: jsonOf<SelectOption[]>([]),
  });
  /** How many values it takes at most; 0 takes any number. */
  readonly max = this.useChange(NO_LIMIT, () => this.renderAdd(), {
    attribute: 'max',
    parse: clampedNumber(NO_LIMIT, NO_LIMIT, MAX_LIMIT),
  });
  readonly placeholder = this.useChange('', () => this.drawRows(), { attribute: 'placeholder' });
  /** The name of each row for screen readers: the field's label. */
  readonly label = this.useChange('', () => this.drawRows(), { attribute: 'label' });
  /** Asks for one value at least. */
  readonly required = this.useChange(
    false,
    (value) => {
      this.reflect('required', value);
      this.drawRows();
      this.renderValidity();
    },
    { attribute: 'required' }
  );
  /** Draws every row in the danger colour, for an error the page found. */
  readonly invalid = this.useChange(false, () => this.drawRows(), { attribute: 'invalid' });
  readonly disabled = this.useChange(false, (value) => this.renderDisabled(value), { attribute: 'disabled' });
  /** The add button's text; jlib's own when empty. */
  readonly addLabel = this.useChange('', () => this.renderAdd(), { attribute: 'add-label' });
  /** The text a screen reader says for each row's remove button; jlib's own when empty. */
  readonly removeLabel = this.useChange('', () => this.drawRows(), {
    attribute: 'remove-label',
  });

  // The rows shown, those left empty included (`values` keeps the filled ones), and what describes each of them.
  private readonly _state = { description: '', rows: rowsOf([]) };
  // The rows as drawn and their kind of control: the inputs change them in place.
  private readonly _drawn: { kind: RowKind | undefined; rows: DrawnRow[] } = { kind: undefined, rows: [] };
  // Set around the list's own `values.set`, so `follow` knows the rows need no work.
  private readonly _publishing = { on: false };

  // The form's entries carry the field's name: they are written again when it changes.
  private readonly _nameWatch = new MutationObserver(() => this.renderFormValue());

  private readonly _refs = this.useRefs((ref) => ({ add: ref<JlButton>('.add'), rows: ref('.rows') }));

  /** Focuses the first row. */
  override focus(options?: FocusOptions): void {
    this._drawn.rows[0]?.control.focus(options);
  }

  templateHtml(): Node {
    return (
      <div class="list" attrs={{ part: 'base' }}>
        <div class="rows" />
        <div>
          <JlButton class="add" variant="ghost" size="sm" icon="plus" />
        </div>
      </div>
    );
  }

  templateCss(): string {
    return css`${BASE_STYLES}${styles}`;
  }

  /**
   * The origin of each value of `values`: the index it had in the values last set from outside, and undefined for a
   * row added since. A row keeps it while it is typed in, a removed row takes it away, so a corrected value is not
   * taken for a removal beside an addition.
   */
  origins(): (number | undefined)[] {
    return filledOrigins(this._state.rows);
  }

  /** Says more about each row to screen readers: `jl-field` calls it with the text it shows. */
  override describe(text: string): void {
    this._state.description = text;
    this.whenRendered(() => this.drawRows());
  }

  onConnect(): void {
    this._nameWatch.observe(this, { attributeFilter: ['name'], attributes: true });
    this.renderFormValue();
    this._refs.add.events.register('press', () => this.addRow());
    this.on(this._refs.rows, 'keydown', (event) => this.onRowKey(event));
  }

  onDisconnect(): void {
    this._nameWatch.disconnect();
  }

  protected resetValue(): void {
    this.values.set(stringList(this.getAttribute('values')));
  }

  /** A row of one line belongs to no form, being in this shadow root: its Enter submits the list's. */
  private onRowKey(event: KeyboardEvent): void {
    if (event.key === 'Enter' && event.target instanceof JlInput) {
      this.submitImplicitly(event);
    }
  }

  /**
   * Values set from outside start the rows again, the blank ones left out of `values`; those the rows themselves
   * gave change nothing. A list given the values its rows already holds takes their origins, so a page that saves
   * and shows the values again gets origins that count in what it saved.
   */
  private follow(values: string[]): void {
    if (this._publishing.on) {
      return;
    }
    this._state.rows = rowsOf(values);
    this.setValues(filledValuesOf(values));
    this.renderRows();
  }

  protected drawTexts(): void {
    this.drawRows();
    this.renderValidity();
  }

  /**
   * Draws the rows as the inputs say: in place, or built again for another kind of control. Every input's callback
   * runs as the list appears: a build in each made about ten per list.
   */
  private drawRows(): void {
    if (this._drawn.kind !== this.rowKind()) {
      this.renderRows();
      return;
    }
    for (const row of this._drawn.rows) {
      this.drawRow(row);
    }
    this.renderAdd();
  }

  /** Builds every row again, from the rows in `_state`. */
  private renderRows(): void {
    this._drawn.kind = this.rowKind();
    this._drawn.rows = this._state.rows.map((row, index) => this.row(row.value, index));
    this._refs.rows.replaceChildren(
      ...this._drawn.rows.map(({ control, remove }) => (
        <div class="row">
          {control}
          {remove}
        </div>
      ))
    );
    this.renderAdd();
    // The first row is where the browser points at a missing value.
    this.renderValidity();
  }

  /** The add button: its text, and hidden at `max`; the CSS hides it in a disabled list. */
  private renderAdd(): void {
    const add = this._refs.add;
    add.label.set(this.addLabel.get() || jlText('addValue'));
    add.hidden = !canAddRow(this._state.rows.length, this.max.get());
  }

  private renderDisabled(disabled: boolean): void {
    this.reflect('disabled', disabled);
    this.drawDisabled();
  }

  /** Without the attribute: the form says its state before the `disabled` input has taken the attribute's change. */
  protected drawDisabled(): void {
    this.drawRows();
  }

  private renderFormValue(): void {
    const name = this.getAttribute('name') ?? '';
    if (name === '') {
      this.internals.setFormValue(null);
      return;
    }
    const data = new FormData();
    for (const value of this.values.get()) {
      data.append(name, value);
    }
    this.internals.setFormValue(data);
  }

  /** What the browser focuses to say the list is missing: a native field, since a component takes no focus itself. */
  private firstNative(): HTMLElement | undefined {
    return this._drawn.rows[0]?.control.shadowRoot?.querySelector<HTMLElement>('.native') ?? undefined;
  }

  private renderValidity(): void {
    if (this.required.get() && this.values.get().length === 0) {
      this.internals.setValidity({ valueMissing: true }, jlText('enterValue'), this.firstNative());
      return;
    }
    this.internals.setValidity({});
  }

  private row(value: string, index: number): DrawnRow {
    const control = this.control(value, (text) => this.change(index, text));
    const remove: JlButton = <JlButton class="remove" variant="ghost" size="sm" icon="x" />;
    hear<undefined>(remove, 'press', () => this.removeRow(index));
    const row = { control, remove };
    this.drawRow(row);
    return row;
  }

  /** Gives a row the list's label, placeholder, type, options and state; the CSS shows or hides its remove button. */
  private drawRow({ control, remove }: DrawnRow): void {
    control.label.set(this.label.get());
    control.disabled.set(this.isOff(this.disabled.get()));
    control.invalid.set(this.invalid.get());
    control.describe(this._state.description);
    remove.hint.set(this.removeLabel.get() || jlText('removeValue'));
    if (control instanceof JlSelect) {
      control.options.set(this.options.get());
      return;
    }
    control.placeholder.set(this.placeholder.get());
    if (control instanceof JlInput) {
      control.type.set(this.type.get());
    }
  }

  private rowKind(): RowKind {
    if (this.options.get().length > 0) {
      return 'select';
    }
    return this.multiline.get() ? 'textarea' : 'input';
  }

  /** A row's control, of the list's kind, holding `value`; `onInput` hears it. drawRow gives it the rest. */
  private control(value: string, onInput: (text: string) => void): RowControl {
    const controls: Record<RowKind, () => RowControl> = {
      input: () => {
        const input: JlInput = <JlInput type={this.type.get()} value={value} />;
        hear(input, 'input', onInput);
        return input;
      },
      select: () => {
        // Its options first: the value is chosen among them.
        const select: JlSelect = <JlSelect options={this.options.get()} />;
        select.value.set(value);
        hear(select, 'change', onInput);
        return select;
      },
      textarea: () => {
        const area: JlTextarea = <JlTextarea value={value} autosize />;
        hear(area, 'input', onInput);
        return area;
      },
    };
    return controls[this.rowKind()]();
  }

  private change(index: number, text: string): void {
    this._state.rows = withRowAt(this._state.rows, index, text);
    this.publish();
  }

  private addRow(): void {
    if (!canAddRow(this._state.rows.length, this.max.get())) {
      return;
    }
    this._state.rows = [...this._state.rows, emptyRow()];
    this.renderRows();
    const added = this._refs.rows.lastElementChild?.firstElementChild;
    if (added instanceof HTMLElement) {
      added.focus();
    }
  }

  private removeRow(index: number): void {
    this._state.rows = withoutRowAt(this._state.rows, index);
    this.renderRows();
    this.publish();
  }

  private publish(): void {
    this.setValues(filledValues(this._state.rows));
    this.events.emit('change', this.values.get());
  }

  /** Keeps `values` without drawing the rows again: the list's own, and the filled ones of those set from outside. */
  private setValues(values: string[]): void {
    this._publishing.on = true;
    this.values.set(values);
    this._publishing.on = false;
    this.renderFormValue();
    this.renderValidity();
  }
}

JlInputList.register();
