import type { ComponentDoc } from '../types/docs.types';

// The docs write the names of the API in plain sentences. These read as code whoever writes them: a tag, a custom
// property, an attribute with its value, a call, and a name of two words (`max-height`, `iconEnd`). What is marked
// already, and links, stay as they are.
const PLAINLY_CODE = [
  '`[^`]+`',
  '\\[[^\\]]+\\]\\([^)\\s]+\\)',
  '\\bjl-[a-z]+(?:-[a-z]+)*',
  '--jl-[a-z0-9-]+',
  '\\b[a-z]+(?:-[a-z]+)*="[^"]*"',
  '\\b[a-zA-Z]+\\(\\)',
];
// A one-word name ("value", "open") is also an English word: it is the name where a sentence starts with it in lower
// case, and after the words that switch it on or off.
const BEFORE_A_NAME = '(?<=^|[.:;] |\\b(?:[Ww]ith|[Ww]ithout|[Uu]nless|[Ss]et) )';
// An event's name is a verb: it is the name after what sends it.
const BEFORE_AN_EVENT = '(?<=\\b(?:emits|fires) )';
const TWO_WORDS = /-|[a-z][A-Z]/;
const MARKED = /^[`[]/;

/** The names of a component's API, the longest first, so that `icon-end` is not read as `icon`. */
function namesOf(doc: ComponentDoc): string[] {
  const names = doc.props.flatMap((prop) => [prop.name, prop.attribute ?? prop.name]);
  return [...new Set(names)].sort((a, b) => b.length - a.length);
}

/** Marks the names of the component's API in a text as `code`, for `richText` to draw. */
export function withCodeNames(text: string, doc: ComponentDoc): string {
  const names = namesOf(doc);
  const long = names.filter((name) => TWO_WORDS.test(name));
  const short = names.filter((name) => !TWO_WORDS.test(name));
  const events = (doc.events ?? []).map((event) => event.name);
  const patterns = [
    ...PLAINLY_CODE,
    ...(long.length === 0 ? [] : [`(?<![\\w-])(?:${long.join('|')})(?![\\w-])`]),
    ...(short.length === 0 ? [] : [`${BEFORE_A_NAME}(?:${short.join('|')})(?![\\w-])`]),
    ...(events.length === 0 ? [] : [`${BEFORE_AN_EVENT}(?:${events.join('|')})(?![\\w-])`]),
  ];
  return text.replace(new RegExp(patterns.join('|'), 'g'), (name) => (MARKED.test(name) ? name : `\`${name}\``));
}
