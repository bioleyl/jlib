// @vitest-environment jsdom
// The focus of a dialog in an app's tests, where jsdom has neither layout nor `checkVisibility`.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { focusModal } from '../src/lib/modal';

const active = (): string | undefined => document.activeElement?.id;

function open(body: string, footer = ''): void {
  document.body.innerHTML = `<dialog open><button id="close"></button><div id="body">${body}</div><div id="footer">${footer}</div></dialog>`;
  const part = (id: string): HTMLElement => document.getElementById(id) as HTMLElement;
  part('close').focus();
  focusModal(document.querySelector('dialog') as HTMLDialogElement, part('body'), part('footer'));
}

describe('focusModal', () => {
  beforeEach(() => {
    expect(Element.prototype.checkVisibility).toBeUndefined();
  });

  afterEach(() => {
    document.body.replaceChildren();
  });

  it('goes to the first control of the body', () => {
    open('<p>A form.</p><input id="first"><input id="second">', '<button id="save"></button>');
    expect(active()).toBe('first');
  });

  it('goes to the control marked autofocus, unless it is disabled', () => {
    open('<input id="first"><input id="second" autofocus>');
    expect(active()).toBe('second');
    open('<input id="first"><input id="second" autofocus disabled>');
    expect(active()).toBe('first');
  });

  it('goes to the first control of the footer when the body has none', () => {
    open('<p>A text.</p>', '<button id="cancel"></button><button id="save"></button>');
    expect(active()).toBe('cancel');
  });

  it('stays where the browser put it when there is nothing else to press', () => {
    open('<p>A text.</p>');
    expect(active()).toBe('close');
  });
});
