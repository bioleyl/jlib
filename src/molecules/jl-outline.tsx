import { css } from '@jadis/core';

import { JlElement } from '../base/jl-element';
import { jsonOf, textOf } from '../lib/attributes';
import { setOrRemove } from '../lib/dom';
import { jlText } from '../lib/texts';
import { BASE_STYLES } from '../styles/shared';
import styles from './jl-outline.css?inline';

import type { OutlineItem } from '../types/jl-outline.types';

const NO_ITEM = '';
const ENTRY_SELECTOR = '.entry';
// A section counts as the one read once its top passes this share of the window's height, from the top.
const READ_LINE = 0.3;

/** A JSON attribute that should hold a list of sections; anything else gives none. */
// What only a person scrolling sends: a wheel, a finger, a key.
const PERSON_SCROLLS = ['wheel', 'touchmove', 'keydown'] as const;

const parseItems = <Id extends string>(value: string | null): OutlineItem<Id>[] => {
  const parsed = jsonOf<unknown>([])(value);
  return Array.isArray(parsed) ? (parsed as OutlineItem<Id>[]) : [];
};

/**
 * The outline of a long page, beside it: one entry per section, the one read marked. Pressed, an entry fires `select`
 * and the app scrolls its section into view (or follows its `href`). `watch(sections)` gives it the sections, by id:
 * it then marks the one read as the page scrolls, and fires `change`. Typed by its ids, `JlOutline<'a' | 'b'>`.
 */
export class JlOutline<Id extends string = string> extends JlElement {
  static readonly selector = 'jl-outline';

  /** `select`: an entry was pressed; `change`: another section is now the one read, as the page scrolled. */
  readonly events = this.useEvents<{ select: Id; change: Id }>();

  readonly items = this.useChange<OutlineItem<Id>[]>([], () => this.render(), {
    attribute: 'items',
    parse: parseItems<Id>,
  });
  /**
   * The id of the section read. One the app sets, or an entry pressed, stays marked while the page scrolls to it, until
   * the person scrolls themselves: a section near the page's end may never reach the read line.
   */
  readonly value = this.useChange<Id | typeof NO_ITEM>(
    NO_ITEM,
    (value) => {
      if (!this._reading) {
        this._held = value !== NO_ITEM;
      }
      this.renderCurrent(value);
    },
    { attribute: 'value', parse: textOf<Id | typeof NO_ITEM>(NO_ITEM) }
  );
  /** The outline's name for screen readers; jlib's own (“On this page”) when empty. */
  readonly label = this.useChange('', () => this.drawTexts(), { attribute: 'label' });

  private _observer: IntersectionObserver | undefined;
  // Which watched sections are past the read line now, by id.
  private readonly _passed = new Map<Id, boolean>();
  // Whether the section marked was chosen (pressed, or set by the app) rather than read: the scroll then leaves it.
  private _held = false;
  // Whether the value is being set from the scroll, which holds nothing.
  private _reading = false;

  private readonly _refs = this.useRefs((ref) => ({ list: ref('.list'), nav: ref('nav') }));

  templateHtml(): Node {
    return (
      <nav attrs={{ part: 'base' }}>
        <ul class="list" />
      </nav>
    );
  }

  templateCss(): string {
    return css`${BASE_STYLES}${styles}`;
  }

  protected drawTexts(): void {
    this._refs.nav.setAttribute('aria-label', this.label.get() || jlText('onThisPage'));
  }

  onConnect(): void {
    this.on(this._refs.list, 'click', (event) => this.onClick(event));
    // The person scrolling: the scroll decides again what is read.
    for (const type of PERSON_SCROLLS) {
      this.on(window, type, () => this.release());
    }
  }

  private release(): void {
    this._held = false;
  }

  onDisconnect(): void {
    this._observer?.disconnect();
  }

  /**
   * The sections it follows, by id: the last one whose top went past the upper part of the window is the one read.
   * Called again with others, it follows those instead.
   */
  watch(sections: ReadonlyMap<Id, Element>): void {
    this._observer?.disconnect();
    this._passed.clear();
    const bottomMargin = `${-Math.round((1 - READ_LINE) * 100)}%`;
    this._observer = new IntersectionObserver((entries) => this.onSeen(entries, sections), {
      rootMargin: `0px 0px ${bottomMargin} 0px`,
    });
    for (const section of sections.values()) {
      this._observer.observe(section);
    }
  }

  private onSeen(entries: readonly IntersectionObserverEntry[], sections: ReadonlyMap<Id, Element>): void {
    for (const entry of entries) {
      const id = [...sections].find(([, section]) => section === entry.target)?.[0];
      if (id !== undefined) {
        this._passed.set(id, entry.isIntersecting || entry.boundingClientRect.top < 0);
      }
    }
    const read = this.items
      .get()
      .filter((item) => this._passed.get(item.id))
      .at(-1)?.id;
    if (this._held || read === undefined || read === this.value.get()) {
      return;
    }
    this._reading = true;
    this.value.set(read);
    this._reading = false;
    this.events.emit('change', read);
  }

  private onClick(event: MouseEvent): void {
    const pressed = (event.target as Element).closest<HTMLElement>(ENTRY_SELECTOR)?.dataset.id;
    const item = this.items.get().find((each) => each.id === pressed);
    if (item === undefined) {
      return;
    }
    this.value.set(item.id);
    this.events.emit('select', item.id);
  }

  private render(): void {
    this._refs.list.replaceChildren(...this.items.get().map((item) => this.entryNode(item)));
    this.renderCurrent(this.value.get());
  }

  private entryNode(item: OutlineItem<Id>): Node {
    return (
      <li>
        {item.href === undefined ? (
          <button class="entry" type="button" data-id={item.id}>
            {item.label}
          </button>
        ) : (
          <a class="entry" href={item.href} data-id={item.id}>
            {item.label}
          </a>
        )}
      </li>
    );
  }

  /** The section read says so, `aria-current="location"` on its entry. */
  private renderCurrent(value: string): void {
    for (const entry of this._refs.list.querySelectorAll<HTMLElement>(ENTRY_SELECTOR)) {
      setOrRemove(entry, 'aria-current', entry.dataset.id === value ? 'location' : '');
    }
  }
}

JlOutline.register();
