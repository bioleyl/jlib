import { css } from '@jadis/core';
import { CircleAlert, TriangleAlert } from 'lucide';

import { JlIcon } from '../atoms/jl-icon';
import { JlElement } from '../base/jl-element';
import { oneOf } from '../lib/attributes';
import { registerIcons } from '../lib/icons';
import { BASE_STYLES } from '../styles/shared';
import styles from './jl-field.css?inline';

import type { FieldOrientation } from '../types/jl-field.types';

// The icons it draws itself: a page registers only the names it writes.
registerIcons({ 'circle-alert': CircleAlert, 'triangle-alert': TriangleAlert });

export const FIELD_ORIENTATIONS: readonly FieldOrientation[] = ['vertical', 'horizontal'];

const ERROR_ICON = 'circle-alert';
const WARNING_ICON = 'triangle-alert';
const MESSAGE_ICON_SIZE = 14;
// Their label is the text drawn beside them, not a name for screen readers: the field leaves it alone.
const VISIBLE_LABEL_TAGS: readonly string[] = ['jl-checkbox', 'jl-switch'];

/** A component input the field drives, such as a control's `invalid` or `label`. */
type Settable<Value> = { get(): Value; set(value: Value): void };

/** A control screen readers can be told more about: jlib's form controls. */
type Describable = { describe(text: string): void };

const isDescribable = (control: HTMLElement): control is HTMLElement & Describable =>
  typeof Reflect.get(control, 'describe') === 'function';

function inputOf<Value>(element: Element, name: string): Settable<Value> | null {
  const candidate: unknown = Reflect.get(element, name);
  const settable =
    typeof candidate === 'object' && candidate !== null && typeof Reflect.get(candidate, 'set') === 'function';
  return settable ? (candidate as Settable<Value>) : null;
}

/** Writes a text of the live region only when it changed: screen readers would say the same one again. */
function changeText(element: Element, text: string): void {
  if (element.textContent !== text) {
    element.textContent = text;
  }
}

/**
 * A control with its label, a hint under it, and an error that replaces the hint. Pressing the label focuses the
 * control; an `error` draws the control as invalid, a `warning` remarks on a value that stands. The control goes in
 * the default slot.
 */
export class JlField extends JlElement {
  static readonly selector = 'jl-field';

  readonly label = this.useChange(
    '',
    (value) => {
      // The CSS hides the label's row while it is empty.
      this._refs.label.textContent = value;
      this.withControl((control) => this.syncLabel(control));
    },
    { attribute: 'label' }
  );
  /** Help under the control, hidden while there is an error. */
  readonly hint = this.useChange(
    '',
    (value) => {
      // The CSS hides it while empty, and while there is an error.
      this._refs.hint.textContent = value;
      this.withControl((control) => this.syncDescription(control));
    },
    { attribute: 'hint' }
  );
  /** What is wrong with the value, in the danger colour; the control is drawn as invalid meanwhile. */
  readonly error = this.useChange(
    '',
    (value) => {
      this.reflect('has-error', value !== '');
      this.renderMessage();
      this.withControl((control) => {
        this.syncInvalid(control);
        this.syncDescription(control);
      });
    },
    { attribute: 'error' }
  );
  /**
   * A remark on a value that is accepted, under the hint: the control stays valid. An error shows in its place, and
   * the warning comes back once the error is cleared.
   */
  readonly warning = this.useChange(
    '',
    (value) => {
      this.reflect('has-warning', value !== '');
      this.renderMessage();
      this.withControl((control) => this.syncDescription(control));
    },
    { attribute: 'warning' }
  );
  /** Adds an asterisk to the label. Set `required` on the control too, for the form to check it. */
  readonly required = this.useChange(
    false,
    (value) => {
      this._refs.asterisk.hidden = !value;
    },
    { attribute: 'required' }
  );
  readonly orientation = this.useChange<FieldOrientation>(
    'vertical',
    (value) => this.reflect('orientation', value),
    { attribute: 'orientation', parse: oneOf(FIELD_ORIENTATIONS, 'vertical') }
  );

  private readonly _state = {
    invalidated: null as Element | null,
    /** The control this field named, and with which label: a label of the control's own is told from it. */
    named: { control: null as Element | null, label: '' },
  };

  private readonly _refs = this.useRefs((ref) => ({
    asterisk: ref('.asterisk'),
    hint: ref('.hint'),
    label: ref('.label'),
    labelRow: ref('.label-row'),
    messageRegion: ref('.message-region'),
    slot: ref('slot'),
  }));

  templateHtml(): Node {
    return (
      <div class="field" attrs={{ part: 'base' }}>
        <div class="label-row">
          <span class="label" />
          <span class="asterisk" aria-hidden="true" hidden>
            *
          </span>
        </div>
        <div class="body">
          <slot />
          <p class="hint" />
          <div class="message-region" aria-live="polite" />
        </div>
      </div>
    );
  }

  templateCss(): string {
    return css`${BASE_STYLES}${styles}`;
  }

  onConnect(): void {
    this.on(this._refs.labelRow, 'click', () => this.focusControl());
    // The first slotchange can come before onConnect, and the control upgrades after the field: sync now too.
    this.syncControl();
    this.on(this._refs.slot, 'slotchange', () => this.syncControl());
  }

  /** The control in the slot: the first element the page put there. */
  private control(): HTMLElement | null {
    const [first] = this._refs.slot.assignedElements({ flatten: true });
    return first instanceof HTMLElement ? first : null;
  }

  private focusControl(): void {
    this.control()?.focus();
  }

  /**
   * Shows the error, or else the warning, which the CSS colours and hides with the field's `has-error` and
   * `has-warning`: the paragraph is made at the first message, then only its icon and text change. A field that never
   * has one makes no icon.
   */
  private renderMessage(): void {
    const error = this.error.get();
    const message = error || this.warning.get();
    const icon = error === '' ? WARNING_ICON : ERROR_ICON;
    const region = this._refs.messageRegion;
    const text = region.querySelector('.message-text');
    if (text !== null) {
      region.querySelector<JlIcon>(JlIcon.selector)?.name.set(icon);
      changeText(text, message);
      return;
    }
    if (message === '') {
      return;
    }
    region.append(
      <p class="message">
        <JlIcon name={icon} size={MESSAGE_ICON_SIZE} />
        <span class="message-text">{message}</span>
      </p>
    );
  }

  private syncControl(): void {
    this.withControl((control) => {
      this.syncLabel(control);
      this.syncInvalid(control);
      this.syncDescription(control);
    });
  }

  /** Runs `sync` on the control in the slot, when there is one. */
  private withControl(sync: (control: HTMLElement) => void): void {
    const control = this.control();
    if (control !== null) {
      sync(control);
    }
  }

  /**
   * Names the control for screen readers with the field's label, unless it has a label of its own: one written as
   * an attribute, or given in code (a JSX prop writes no attribute), which is any label this field did not give.
   */
  private syncLabel(control: HTMLElement): void {
    const input = inputOf<string>(control, 'label');
    const shown = control.hasAttribute('label') || VISIBLE_LABEL_TAGS.includes(control.localName);
    if (input === null || shown || this.hasOwnLabel(control, input.get())) {
      return;
    }
    const label = this.label.get();
    this._state.named = { control, label };
    // set() runs the control's callback even with the label it has.
    if (input.get() !== label) {
      input.set(label);
    }
  }

  private hasOwnLabel(control: HTMLElement, label: string): boolean {
    const { named } = this._state;
    return label !== '' && !(named.control === control && named.label === label);
  }

  /** Tells the control the text under it, for screen readers to say with its name: the live region says it only once. */
  private syncDescription(control: HTMLElement): void {
    if (isDescribable(control)) {
      control.describe(this.error.get() || this.remarks());
    }
  }

  /** What is said of a value without an error: the warning first, then the hint, which still helps. */
  private remarks(): string {
    return [this.warning.get(), this.hint.get()].filter((text) => text !== '').join(' ');
  }

  /** Marks the control invalid, remembering it unless the page had marked it already. */
  private invalidate(control: HTMLElement, input: Settable<boolean>): void {
    if (input.get()) {
      return;
    }
    input.set(true);
    this._state.invalidated = control;
  }

  /** Marks the control invalid while there is an error, and clears only what the field itself marked. */
  private syncInvalid(control: HTMLElement): void {
    const input = inputOf<boolean>(control, 'invalid');
    if (input === null) {
      return;
    }
    if (this.error.get() !== '') {
      this.invalidate(control, input);
      return;
    }
    if (this._state.invalidated === control) {
      input.set(false);
      this._state.invalidated = null;
    }
  }
}

JlField.register();
