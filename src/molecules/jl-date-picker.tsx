import { css } from '@jadis/core';
import { Calendar, X } from 'lucide';

import { JlIcon } from '../atoms/jl-icon';
import { JlFormControl } from '../base/jl-form-control';
import { clampedNumber, oneOf } from '../lib/attributes';
import {
  compareDates,
  dateOrder,
  datePattern,
  formatDate,
  isDateText,
  NUMERIC_DATE,
  parseIsoDate,
  parseTypedDate,
  toIsoDate,
} from '../lib/calendar';
import { setAriaFlag, setOrRemove, uniqueId } from '../lib/dom';
import { followAnchor } from '../lib/floating';
import { registerIcons } from '../lib/icons';
import { pageLocale } from '../lib/locale';
import { CONTROL_SIZES } from '../lib/options';
import { jlText } from '../lib/texts';
import { BASE_STYLES, CONTROL_STYLES, FLOATING_STYLES } from '../styles/shared';
import { JlCalendar } from './jl-calendar';
import styles from './jl-date-picker.css?inline';

import type { Weekday } from '../types/calendar.types';
import type { Placement } from '../types/floating.types';
import type { ControlSize } from '../types/options.types';

// The icons it draws itself: a page registers only the names it writes.
registerIcons({ calendar: Calendar, x: X });

const ICON_SIZE = 16;
const ACTION_ICON_SIZE = 14;
const PLACEMENT: Placement = 'bottom-start';
const MONDAY: Weekday = 1;
const SUNDAY: Weekday = 0;
const SATURDAY: Weekday = 6;

const parseWeekday = (value: string | null): Weekday =>
  Math.round(clampedNumber(MONDAY, SUNDAY, SATURDAY)(value)) as Weekday;

/**
 * A field for a date: it shows the date in digits, in the `locale`'s order (`25.10.2026`, `10/25/2026`), and opens a
 * calendar from its button, Alt + Down or Down. People may also type the date: as it shows, with any separators or
 * none (`25102026`), or year first. Phones show their number keys; letters are refused. `value` and the form hold
 * the ISO date.
 */
export class JlDatePicker extends JlFormControl {
  static readonly selector = 'jl-date-picker';

  readonly events = this.useEvents<{ change: string }>();

  /** The date, as ISO (`2026-10-25`); empty for none. */
  readonly value = this.useChange('', () => this.renderValue(), { attribute: 'value' });
  /** Without one, the field shows how a date is typed in its locale: `dd.mm.yyyy`. */
  readonly placeholder = this.useChange('', () => this.renderPlaceholder(), { attribute: 'placeholder' });
  /** The field's name for screen readers, when no visible label names it. */
  readonly label = this.useChange('', (value) => setOrRemove(this._refs.native, 'aria-label', value), {
    attribute: 'label',
  });
  /** The first day that can be chosen, as ISO. */
  readonly min = this.useChange('', (value) => this.renderBound('min', value), { attribute: 'min' });
  /** The last day that can be chosen, as ISO. */
  readonly max = this.useChange('', (value) => this.renderBound('max', value), { attribute: 'max' });
  /** The language the date and the calendar are written in: `fr-CH`. The page's by default. */
  readonly locale = this.useChange(
    '',
    (value) => {
      this.shownCalendar()?.locale.set(value);
      this.renderPlaceholder();
      this.renderValue();
    },
    { attribute: 'locale' }
  );
  /** The day the calendar's weeks start on: 0 for Sunday, 1 for Monday. */
  readonly firstDay = this.useChange<Weekday>(MONDAY, (value) => this.shownCalendar()?.firstDay.set(value), {
    attribute: 'first-day',
    parse: parseWeekday,
  });
  /** Shows a button that empties the field while it holds a date. */
  readonly clearable = this.useChange(false, () => this.renderClear(), { attribute: 'clearable' });
  readonly required = this.useChange(
    false,
    (value) => {
      setAriaFlag(this._refs.native, 'aria-required', value);
      this.reflect('required', value);
      this.renderValidity();
    },
    { attribute: 'required' }
  );
  readonly disabled = this.useChange(false, (value) => this.renderDisabled(value), { attribute: 'disabled' });
  /** Draws the field in the danger colour, for an error the page found itself. */
  readonly invalid = this.useChange(
    false,
    (value) => {
      this.reflect('invalid', value);
      setAriaFlag(this._refs.native, 'aria-invalid', value);
    },
    { attribute: 'invalid' }
  );
  readonly size = this.useChange<ControlSize>('md', (value) => this.reflect('size', value), {
    attribute: 'size',
    parse: oneOf(CONTROL_SIZES, 'md'),
  });

  private readonly _popupId = uniqueId('jl-date-picker-popup');

  private readonly _state = {
    /** Whether the text typed is no date: the field is wrong until it is corrected. */
    isUnread: false,
    opening: new AbortController(),
    /** Whether a press on the button should open: read before the press closes the calendar by light dismiss. */
    openOnPress: null as boolean | null,
  };

  private readonly _refs = this.useRefs((ref) => ({
    clear: ref<HTMLButtonElement>('.clear'),
    control: ref('.control'),
    native: ref<HTMLInputElement>('input'),
    open: ref<HTMLButtonElement>('.open'),
    popup: ref('.popup'),
  }));

  override focus(options?: FocusOptions): void {
    this._refs.native.focus(options);
  }

  /** Opens the calendar, with the focus on its day. */
  show(): void {
    this.whenRendered(() => this.openPopup());
  }

  /** Closes the calendar. */
  hide(): void {
    this.whenRendered(() => this.closePopup());
  }

  templateHtml(): Node {
    return (
      <>
        <div class="control" attrs={{ part: 'base' }}>
          <input
            class="native"
            id="field"
            role="combobox"
            autocomplete="off"
            spellcheck={false}
            inputMode="decimal"
            aria-haspopup="dialog"
            aria-expanded="false"
            aria-controls={this._popupId}
          />
          <button class="action clear" type="button" tabIndex={-1} hidden>
            <JlIcon name="x" size={ACTION_ICON_SIZE} />
          </button>
          <button
            class="action open"
            type="button"
            aria-haspopup="dialog"
            aria-expanded="false"
            aria-controls={this._popupId}>
            <JlIcon name="calendar" size={ICON_SIZE} />
          </button>
        </div>
        <div
          class="floating panel popup"
          id={this._popupId}
          popover="auto"
          role="dialog"
          attrs={{ part: 'popup' }}
        />
      </>
    );
  }

  templateCss(): string {
    return css`${BASE_STYLES}${CONTROL_STYLES}${FLOATING_STYLES}${styles}`;
  }

  protected drawTexts(): void {
    this._refs.clear.setAttribute('aria-label', jlText('clear'));
    this._refs.open.setAttribute('aria-label', jlText('chooseDate'));
    this._refs.popup.setAttribute('aria-label', jlText('chooseDate'));
    this.renderValidity();
  }

  onConnect(): void {
    const native = this._refs.native;
    const open = this._refs.open;
    // The native event crosses the shadow root: our change carries the date.
    this.on(native, 'input', (event) => {
      event.stopPropagation();
      this.renderClear();
    });
    // Digits and separators only: letters never reach the field (and phones show their number keys).
    this.on(native, 'beforeinput', (event) => {
      if (event.data !== null && !isDateText(event.data)) {
        event.preventDefault();
      }
    });
    this.on(native, 'change', () => this.commitText());
    this.on(native, 'keydown', (event) => this.onKey(event));
    this.on(open, 'pointerdown', () => {
      this._state.openOnPress = !this.isOpen();
    });
    this.on(open, 'click', () => this.onOpenPress());
    this.on(this._refs.clear, 'mousedown', (event) => event.preventDefault());
    this.on(this._refs.clear, 'click', () => this.clearValue());
    this.on(this._refs.popup, 'toggle', (event) => this.onToggle(event as ToggleEvent));
    this.on(this._refs.popup, 'keydown', (event) => this.onPopupKey(event));
    // A calendar made before a move keeps its day, and is heard again.
    this.shownCalendar()?.events.register('pick', (iso) => this.onPick(iso));
  }

  onDisconnect(): void {
    this._state.opening.abort();
  }

  protected resetValue(): void {
    this.value.set(this.getAttribute('value') ?? '');
    this.renderValue();
  }

  private isOpen(): boolean {
    return this._refs.popup.matches(':popover-open');
  }

  /** Down (with or without Alt) opens the calendar. */
  private onKey(event: KeyboardEvent): void {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      this.openPopup();
      return;
    }
    // Enter takes the typed date (the native change comes after the key), then submits the form.
    if (event.key === 'Enter') {
      this.commitText();
      this.submitImplicitly(event);
    }
  }

  private onOpenPress(): void {
    const shouldOpen = this._state.openOnPress ?? !this.isOpen();
    this._state.openOnPress = null;
    if (shouldOpen) {
      this.openPopup();
      return;
    }
    this.closePopup();
  }

  private onToggle(event: ToggleEvent): void {
    const open = event.newState === 'open';
    this._refs.native.setAttribute('aria-expanded', String(open));
    this._refs.open.setAttribute('aria-expanded', String(open));
    this.reflect('open', open);
    if (!open) {
      this._state.opening.abort();
    }
  }

  /** Escape closes the calendar and brings the focus back to the field, where it came from. */
  private onPopupKey(event: KeyboardEvent): void {
    if (event.key !== 'Escape') {
      return;
    }
    event.preventDefault();
    this.closePopup();
    this.focus();
  }

  private onPick(iso: string): void {
    this.closePopup();
    this.commit(iso);
    this.focus();
  }

  /**
   * The calendar, made the first time the popup opens with the field's language, week, bounds and value: a closed
   * picker draws no month, and a form may hold many pickers.
   */
  private calendar(): JlCalendar {
    const shown = this.shownCalendar();
    if (shown !== null) {
      return shown;
    }
    const calendar: JlCalendar = (
      <JlCalendar
        class="calendar"
        locale={this.locale.get()}
        firstDay={this.firstDay.get()}
        min={this.min.get()}
        max={this.max.get()}
        value={this.validIso()}
      />
    );
    calendar.events.register('pick', (iso) => this.onPick(iso));
    this._refs.popup.append(calendar);
    return calendar;
  }

  private shownCalendar(): JlCalendar | null {
    return this._refs.popup.querySelector<JlCalendar>(JlCalendar.selector);
  }

  private openPopup(): void {
    if (this.isOpen() || this.isOff(this.disabled.get())) {
      return;
    }
    this.commitText();
    const calendar = this.calendar();
    calendar.value.set(this.validIso());
    const popup = this._refs.popup;
    popup.showPopover();
    this._state.opening.abort();
    this._state.opening = new AbortController();
    followAnchor(this._refs.control, popup, PLACEMENT, this._state.opening.signal);
    calendar.focus();
  }

  private closePopup(): void {
    if (this.isOpen()) {
      this._refs.popup.hidePopover();
    }
  }

  /**
   * The typed text: a date in the locale's order (any separators, or none) or year first sets the value, an empty
   * field clears it. Anything else stays as it was typed, and makes the field wrong: the value is still the date
   * there was.
   */
  private commitText(): void {
    const native = this._refs.native;
    const text = native.value.trim();
    if (text === this.display(this.value.get()) && !this._state.isUnread) {
      return;
    }
    if (text === '') {
      this.commit('');
      return;
    }
    const date = parseTypedDate(text, dateOrder(pageLocale(this.locale.get())));
    if (date === null) {
      this._state.isUnread = true;
      this.renderValidity();
      this.renderClear();
      return;
    }
    this.commit(toIsoDate(date));
  }

  /** Sets the value as people chose it, and says so when it changed or came after a text that is no date. */
  private commit(iso: string): void {
    const changed = iso !== this.value.get() || this._state.isUnread;
    this.value.set(iso);
    // The same date again leaves the text to write: it may be one that could not be read.
    this.renderValue();
    if (changed) {
      this.events.emit('change', iso);
    }
  }

  private clearValue(): void {
    this.commit('');
    this.focus();
  }

  /** The value when it is a real ISO date, otherwise nothing. */
  private validIso(): string {
    const date = parseIsoDate(this.value.get());
    return date === null ? '' : toIsoDate(date);
  }

  private display(value: string): string {
    const date = parseIsoDate(value);
    return date === null ? '' : formatDate(date, pageLocale(this.locale.get()), NUMERIC_DATE);
  }

  private renderPlaceholder(): void {
    this._refs.native.placeholder = this.placeholder.get() || datePattern(pageLocale(this.locale.get()));
  }

  private renderValue(): void {
    const value = this.validIso();
    this._refs.native.value = this.display(value);
    this.shownCalendar()?.value.set(value);
    this.internals.setFormValue(value);
    this._state.isUnread = false;
    this.renderValidity();
    this.renderClear();
  }

  private renderBound(bound: 'min' | 'max', value: string): void {
    this.shownCalendar()?.[bound].set(value);
    this.renderValidity();
  }

  /** Required, and within min and max, as a native date field checks it. */
  private renderValidity(): void {
    const date = parseIsoDate(this.value.get());
    const anchor = this._refs.native;
    if (this._state.isUnread) {
      this.internals.setValidity({ badInput: true }, jlText('dateUnread'), anchor);
      return;
    }
    if (date === null) {
      this.renderMissing(anchor);
      return;
    }
    const min = parseIsoDate(this.min.get());
    const max = parseIsoDate(this.max.get());
    const locale = pageLocale(this.locale.get());
    if (min !== null && compareDates(date, min) < 0) {
      this.internals.setValidity(
        { rangeUnderflow: true },
        jlText('chooseDateFrom', { date: formatDate(min, locale) }),
        anchor
      );
      return;
    }
    if (max !== null && compareDates(date, max) > 0) {
      this.internals.setValidity(
        { rangeOverflow: true },
        jlText('chooseDateUntil', { date: formatDate(max, locale) }),
        anchor
      );
      return;
    }
    this.internals.setValidity({});
  }

  private renderMissing(anchor: HTMLElement): void {
    if (this.required.get()) {
      this.internals.setValidity({ valueMissing: true }, jlText('chooseDateMissing'), anchor);
      return;
    }
    this.internals.setValidity({});
  }

  private renderClear(): void {
    const editable = !this.isOff(this.disabled.get());
    this._refs.clear.hidden = !(this.clearable.get() && editable && this._refs.native.value !== '');
  }

  private renderDisabled(disabled: boolean): void {
    this.reflect('disabled', disabled);
    this.drawDisabled();
  }

  /** Without the attribute: the form says its state before the `disabled` input has taken the attribute's change. */
  protected drawDisabled(): void {
    this._refs.native.disabled = this.isOff(this.disabled.get());
    this._refs.open.disabled = this.isOff(this.disabled.get());
    this.closePopup();
    this.renderClear();
  }
}

JlDatePicker.register();
