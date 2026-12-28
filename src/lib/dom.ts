/** Sets an attribute, or removes it when the value is empty. */
export function setOrRemove(element: Element, name: string, value: string): void {
  if (value === '') {
    element.removeAttribute(name);
    return;
  }
  element.setAttribute(name, value);
}

const ARIA_TRUE = 'true';

/**
 * Says an ARIA state is on, or removes it: `aria-invalid`, `aria-required`, `aria-disabled`, `aria-busy`. A bare
 * attribute, as `toggleAttribute` writes it (`aria-invalid=""`), is one browsers read as false.
 */
export function setAriaFlag(element: Element, name: `aria-${string}`, on: boolean): void {
  setOrRemove(element, name, on ? ARIA_TRUE : '');
}

const sequence = { next: 0 };

/** A unique id within the page, for wiring `aria-controls`, `aria-labelledby` and the like inside a shadow root. */
export function uniqueId(prefix: string): string {
  sequence.next += 1;
  return `${prefix}-${sequence.next}`;
}

const NOTE_ID = 'field-note';

/**
 * Describes an element of a shadow root to screen readers, after what already describes it there (a checkbox's own
 * description, a text area's counter). The text is copied into a hidden element beside it, made for the first one:
 * an id does not reach out of a shadow root, to the text the page shows.
 */
export function describeElement(element: Element, text: string): void {
  const root = element.getRootNode() as ShadowRoot;
  const note = root.getElementById(NOTE_ID);
  if (note !== null) {
    note.textContent = text;
    return;
  }
  if (text === '') {
    return;
  }
  const added = document.createElement('span');
  added.id = NOTE_ID;
  added.hidden = true;
  added.textContent = text;
  root.append(added);
  const others = element.getAttribute('aria-describedby');
  element.setAttribute('aria-describedby', others === null ? NOTE_ID : `${others} ${NOTE_ID}`);
}

const SVG_NS = 'http://www.w3.org/2000/svg';

/** An SVG element with its attributes: JSX makes HTML elements only. */
export function svgElement<Tag extends keyof SVGElementTagNameMap>(
  tag: Tag,
  attributes: Record<string, string>
): SVGElementTagNameMap[Tag] {
  const element = document.createElementNS(SVG_NS, tag);
  for (const [name, value] of Object.entries(attributes)) {
    element.setAttribute(name, value);
  }
  return element;
}

/** Whether a click asks the browser for something of its own: a new tab or window, a download. */
export const isModifiedClick = (event: MouseEvent): boolean =>
  event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0;
