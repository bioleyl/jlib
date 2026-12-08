import { css } from '@jadis/core';
import { X } from 'lucide';

import { JlIcon } from '../atoms/jl-icon';
import { JlElement } from '../base/jl-element';
import { jsonOf, textOf } from '../lib/attributes';
import { setOrRemove } from '../lib/dom';
import { registerIcons } from '../lib/icons';
import { jlText } from '../lib/texts';
import { BASE_STYLES } from '../styles/shared';
import styles from './jl-tab-strip.css?inline';

import type { TabStripItem } from '../types/jl-tab-strip.types';

// The icons it draws itself: a page registers only the names it writes.
registerIcons({ x: X });

const ICON_SIZE = 14;
const TAB_SELECTOR = '.tab';
const NO_TAB = '';
// The middle button: browsers close a tab with it.
const MIDDLE_BUTTON = 1;

/** A JSON attribute that should hold a list of tabs; anything else gives none. */
const parseItems = <Id extends string>(value: string | null): TabStripItem<Id>[] => {
  const parsed = jsonOf<unknown>([])(value);
  return Array.isArray(parsed) ? (parsed as TabStripItem<Id>[]) : [];
};

/** What a tab says on hover and to screen readers: its hint, else its label and description. */
const hintOf = (item: TabStripItem): string =>
  item.hint ?? [item.label, item.description].filter((part) => part !== undefined && part !== '').join(' · ');

/**
 * A row of tabs over a page, one per page people opened and keep coming back to, as an editor or a browser has
 * them: the one shown (`value`) joins the page under it. Tabs with an `href` are links, the others buttons; both fire
 * `select`. `closable` gives each tab a close button, which fires `close` with its id, as a middle click does: the app
 * takes the tab out of `items` (and shows another when it was the one shown). More tabs than fit scroll sideways,
 * the shown one kept in view. Typed by its ids, `JlTabStrip<'a' | 'b'>` takes tabs of those ids and gives them back.
 */
export class JlTabStrip<Id extends string = string> extends JlElement {
  static readonly selector = 'jl-tab-strip';

  readonly events = this.useEvents<{ select: Id; close: Id }>();

  /** Whether each tab has a close button. */
  readonly closable = this.useChange(false, () => this.render(), { attribute: 'closable' });
  readonly items = this.useChange<TabStripItem<Id>[]>([], () => this.render(), {
    attribute: 'items',
    parse: parseItems<Id>,
  });
  /** The id of the tab shown. */
  readonly value = this.useChange<Id | typeof NO_TAB>(NO_TAB, (value) => this.renderCurrent(value), {
    attribute: 'value',
    parse: textOf<Id | typeof NO_TAB>(NO_TAB),
  });
  /** The name of the row for screen readers. */
  readonly label = this.useChange('', () => this.drawTexts(), { attribute: 'label' });

  private readonly _refs = this.useRefs((ref) => ({ nav: ref('nav'), tabs: ref('.tabs') }));

  templateHtml(): Node {
    return (
      <nav attrs={{ part: 'base' }}>
        <ul class="tabs" />
      </nav>
    );
  }

  templateCss(): string {
    return css`${BASE_STYLES}${styles}`;
  }

  protected drawTexts(): void {
    this._refs.nav.setAttribute('aria-label', this.label.get() || jlText('openPages'));
    this.render();
  }

  onConnect(): void {
    this.on(this._refs.tabs, 'click', (event) => this.onClick(event));
    this.on(this._refs.tabs, 'auxclick', (event) => this.onAuxClick(event));
  }

  private idOf(event: Event): Id | undefined {
    const pressed = (event.target as Element).closest<HTMLElement>(TAB_SELECTOR)?.dataset.id;
    return this.items.get().find((item) => item.id === pressed)?.id;
  }

  private onClick(event: MouseEvent): void {
    const id = this.idOf(event);
    if (id === undefined) {
      return;
    }
    const closing = (event.target as Element).closest('.close') !== null;
    closing ? this.events.emit('close', id) : this.select(id);
  }

  /** A middle click closes a tab, as in a browser, rather than opening its link in a new one. */
  private onAuxClick(event: MouseEvent): void {
    const id = this.idOf(event);
    if (id === undefined || event.button !== MIDDLE_BUTTON || !this.closable.get()) {
      return;
    }
    event.preventDefault();
    this.events.emit('close', id);
  }

  private select(id: Id): void {
    this.value.set(id);
    this.events.emit('select', id);
  }

  private render(): void {
    this._refs.tabs.replaceChildren(...this.items.get().map((item) => this.renderItem(item)));
    this.renderCurrent(this.value.get());
  }

  private renderItem(item: TabStripItem<Id>): Node {
    const hint = hintOf(item);
    const content = (
      <>
        {item.icon === undefined ? null : <JlIcon class="icon" name={item.icon} size={ICON_SIZE} />}
        <span class="label">{item.label}</span>
        {item.description === undefined ? null : <span class="description">{item.description}</span>}
      </>
    );
    return (
      <li class="tab" data-id={item.id}>
        {item.href === undefined ? (
          <button class="open" type="button" title={hint} aria-label={hint}>
            {content}
          </button>
        ) : (
          <a class="open" href={item.href} title={hint} aria-label={hint}>
            {content}
          </a>
        )}
        {this.closable.get() ? this.closeButton(item) : null}
      </li>
    );
  }

  private closeButton(item: TabStripItem<Id>): Node {
    const hint = jlText('closeTab', { name: item.label });
    return (
      <button class="close" type="button" title={hint} aria-label={hint}>
        <JlIcon name="x" size={ICON_SIZE} />
      </button>
    );
  }

  /** The tab shown says so (`aria-current="page"` on its link), joins the page, and scrolls into view. */
  private renderCurrent(value: string): void {
    for (const tab of this._refs.tabs.querySelectorAll<HTMLElement>(TAB_SELECTOR)) {
      const current = tab.dataset.id === value;
      tab.toggleAttribute('data-current', current);
      const open = tab.querySelector<HTMLElement>('.open');
      if (open) {
        setOrRemove(open, 'aria-current', current ? 'page' : '');
      }
    }
    this._refs.tabs
      .querySelector<HTMLElement>(`${TAB_SELECTOR}[data-current]`)
      ?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
  }
}

JlTabStrip.register();
