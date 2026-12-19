// @vitest-environment jsdom
// download() and the signals that stop it: its own Cancel's, and the page's.
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';

import { download } from '../src/organisms/jl-toaster';
import { fillBrowserGaps } from './support/jsdom';

/** A server that never answers: the request ends when its signal says so. */
const pending = (_url: string, init: RequestInit): Promise<Response> =>
  new Promise((_resolve, reject) => {
    const signal = init.signal as AbortSignal;
    const stop = (): void => reject(signal.reason);
    signal.aborted ? stop() : signal.addEventListener('abort', stop);
  });

describe('download', () => {
  beforeAll(() => {
    fillBrowserGaps();
    // Reduced motion: jsdom has no animations.
    vi.stubGlobal('matchMedia', () => ({ matches: true }));
  });

  afterEach(() => {
    for (const toaster of document.querySelectorAll('jl-toaster')) {
      toaster.replaceChildren();
    }
  });

  it("is canceled by the page's signal", async () => {
    vi.stubGlobal('fetch', pending);
    const controller = new AbortController();
    const result = download('/files/a.pdf', { init: { signal: controller.signal } });
    controller.abort();
    expect(await result).toEqual({ outcome: 'canceled' });
  });

  it('fails when a time limit of the page runs out', async () => {
    vi.stubGlobal('fetch', pending);
    const signal = AbortSignal.abort(new DOMException('Too long', 'TimeoutError'));
    expect(await download('/files/a.pdf', { init: { signal } })).toMatchObject({
      error: expect.stringContaining('Too long'),
      outcome: 'failed',
    });
  });
});
