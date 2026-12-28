import { readFileSync } from 'node:fs';

import { describe, expect, it } from 'vitest';

import { FONT_WEIGHTS, RADII, SPACE_SCALE, TYPE_SCALE } from '../site/src/docs/design';
import { TOKEN_GROUPS } from '../site/src/docs/tokens';
import { contrastRatio, parseColour } from '../site/src/lib/contrast';

const css = readFileSync(new URL('../src/styles/tokens.css', import.meta.url), 'utf8');

/** The tokens a rule of tokens.css declares, by name. */
function tokensOf(selector: string): Map<string, string> {
  const start = css.indexOf('{', css.indexOf(selector));
  const body = css.slice(start, css.indexOf('}', start));
  return new Map(
    [...body.matchAll(/(--jl-[\w-]+):\s*([^;]+);/g)].map(([, name = '', value = '']) => [name, value])
  );
}

const LIGHT = tokensOf(':root,\n  [data-theme="light"]');
const SYSTEM_DARK = tokensOf(':root:not([data-theme="light"])');
const CHOSEN_DARK = tokensOf('\n  [data-theme="dark"] {');
const THEMES = { dark: new Map([...LIGHT, ...CHOSEN_DARK]), light: LIGHT };

const TEXT_CONTRAST = 4.5;
const SHAPE_CONTRAST = 3;
const GROUNDS = ['surface', 'surface-2', 'surface-3', 'code-bg', 'accent-soft'];
const CODE_INKS = [...LIGHT.keys()].filter((name) => /^--jl-code-(?!bg)/.test(name)).map((name) => name.slice(5));
const TEXT_INKS = [
  'text',
  'text-2',
  'muted',
  'accent',
  'accent-strong',
  'ok',
  'warn',
  'danger',
  'info',
  ...CODE_INKS,
];
const FILLS = [
  { fill: 'accent', ink: 'on-accent' },
  { fill: 'accent-strong', ink: 'on-accent' },
  { fill: 'danger', ink: 'on-danger' },
];
const STATUSES = ['ok', 'warn', 'danger', 'info'];

/** A colour token as channels, one that names another followed to it. */
function colourOf(tokens: ReadonlyMap<string, string>, name: string): NonNullable<ReturnType<typeof parseColour>> {
  const value = tokens.get(`--jl-${name}`) ?? '';
  const named = /^var\(--jl-([\w-]+)\)$/.exec(value)?.[1];
  const colour = named === undefined ? parseColour(value) : colourOf(tokens, named);
  if (colour === null) {
    throw new Error(`--jl-${name} is not a colour: "${value}"`);
  }
  return colour;
}

const documented = new Set(TOKEN_GROUPS.flatMap((group) => group.tokens.map((token) => token.name)));

describe('the tokens', () => {
  it('has the same dark theme for the system and for data-theme', () => {
    expect([...SYSTEM_DARK]).toEqual([...CHOSEN_DARK]);
    expect(CHOSEN_DARK.size).toBeGreaterThan(0);
  });

  it('gives a dark value only to a token the light theme has', () => {
    expect([...CHOSEN_DARK.keys()].filter((name) => !LIGHT.has(name))).toEqual([]);
  });

  it('are all on the Theming page, which names no other', () => {
    const declared = new Set([...css.matchAll(/(--jl-[\w-]+):/g)].map(([, name = '']) => name));
    expect([...documented].sort()).toEqual([...declared].sort());
  });
});

describe.each(['light', 'dark'] as const)('contrast in the %s theme', (theme) => {
  const tokens = THEMES[theme];
  const ratio = (ink: string, ground: string) => contrastRatio(colourOf(tokens, ink), colourOf(tokens, ground));

  it.each(TEXT_INKS)('%s reads as text on every ground', (ink) => {
    const low = GROUNDS.filter((ground) => ratio(ink, ground) < TEXT_CONTRAST);
    expect(low).toEqual([]);
  });

  it.each(['faint', 'brand'])('%s shows as a shape on every ground', (ink) => {
    expect(GROUNDS.filter((ground) => ratio(ink, ground) < SHAPE_CONTRAST)).toEqual([]);
  });

  it('placeholder reads as text in a field', () => {
    expect(ratio('placeholder', 'surface')).toBeGreaterThanOrEqual(TEXT_CONTRAST);
  });

  it.each(['surface', 'surface-2'])('line-control shows the edge of a control on %s', (ground) => {
    expect(ratio('line-control', ground)).toBeGreaterThanOrEqual(SHAPE_CONTRAST);
  });

  it.each(FILLS)('$ink reads on $fill', ({ fill, ink }) => {
    expect(ratio(ink, fill)).toBeGreaterThanOrEqual(TEXT_CONTRAST);
  });

  it.each(STATUSES)('%s reads on its soft ground', (status) => {
    expect(ratio(status, `${status}-soft`)).toBeGreaterThanOrEqual(TEXT_CONTRAST);
  });
});

describe('the design pages', () => {
  const steps = TYPE_SCALE.filter((step) => step.token !== undefined);

  it.each(steps)('$name has the size of its token', ({ size, token }) => {
    expect(LIGHT.get(token ?? '')).toBe(`${size}px`);
  });

  it('shows every size of text there is a token for', () => {
    const sizes = [...LIGHT.keys()].filter((name) => /^--jl-font-(2?x[sl]|sm|md|lg)$/.test(name));
    expect(steps.map((step) => step.token).sort()).toEqual(sizes.sort());
  });

  it('uses in the scale only the weights it shows', () => {
    const weights = new Set(FONT_WEIGHTS.map((entry) => entry.weight));
    expect(TYPE_SCALE.filter((step) => !weights.has(step.weight))).toEqual([]);
  });

  it.each(SPACE_SCALE)('$token is as wide as it says', ({ px, token }) => {
    expect(LIGHT.get(token)).toBe(`${px}px`);
  });

  it('shows every radius', () => {
    const radii = [...LIGHT.keys()].filter((name) => name.startsWith('--jl-radius'));
    expect(RADII.map((radius) => radius.token).sort()).toEqual(radii.sort());
  });
});
