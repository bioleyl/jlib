import { isShown } from './trigger';

import type { JlAccordionItem } from '../molecules/jl-accordion-item';
import type { JlTabPanel } from '../molecules/jl-tab-panel';
import type { JlTabs } from '../molecules/jl-tabs';

/** What hides the fields it holds while closed. */
type Section = HTMLDetailsElement | JlAccordionItem | JlTabPanel;

const SECTIONS = 'details, jl-accordion-item, jl-tab-panel';

// How long the focus waits for a section that opens to show its fields: it takes two or three.
const SHOWN_FRAMES = 10;

const isPanel = (section: Section): section is JlTabPanel => section.matches('jl-tab-panel');

/** The closest section around an element, also when the form is in the shadow root of a component in that section. */
function sectionOf(element: Element): Section | null {
  const section = element.parentElement?.closest<Section>(SECTIONS);
  if (section) {
    return section;
  }
  const root = element.getRootNode();
  return root instanceof ShadowRoot ? sectionOf(root.host) : null;
}

function open(section: Section): void {
  if (section instanceof HTMLDetailsElement) {
    section.open = true;
    return;
  }
  if (isPanel(section)) {
    section.closest<JlTabs>('jl-tabs')?.value.set(section.name.get());
    return;
  }
  section.open.set(true);
}

/** Opens the closed sections a control is in: an error in one shows nowhere, and the control takes no focus. */
export function openSections(control: Element): void {
  const section = sectionOf(control);
  if (section === null) {
    return;
  }
  open(section);
  openSections(section);
}

/** Focuses a control, once it shows: what a section holds cannot take the focus until its opening has begun. */
export function focusOnceShown(control: HTMLElement, frames = SHOWN_FRAMES): void {
  if (sectionOf(control) === null || frames === 0 || isShown(control)) {
    control.focus();
    return;
  }
  requestAnimationFrame(() => focusOnceShown(control, frames - 1));
}
