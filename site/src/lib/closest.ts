import type { ClosestCandidate } from '../types/search.types';

// How much of a word may be mistyped: "buton" is near "button", "xyz" is near nothing.
const TYPO_SHARE = 0.34;
const NOT_A_WORD = /[^a-z0-9]+/;

/** How many letters to add, take away or change to turn one word into the other. */
export function editDistance(from: string, to: string): number {
  const first = Array.from({ length: to.length + 1 }, (_, index) => index);
  const last = [...from].reduce<number[]>((above, letter, row) => {
    const line = [row + 1];
    for (const [column, other] of [...to].entries()) {
      const changed = (above[column] ?? 0) + (letter === other ? 0 : 1);
      line.push(Math.min(changed, (above[column + 1] ?? 0) + 1, (line[column] ?? 0) + 1));
    }
    return line;
  }, first);
  return last[to.length] ?? 0;
}

const squeezed = (text: string): string => text.toLowerCase().split(NOT_A_WORD).join('');

/** How far a wanted name is from one a page goes by; infinite when it is no typing mistake of it. */
function distance(wanted: string, name: string): number {
  // "data-table" holds the whole word "table": near, though not as near as a typing mistake of the full name.
  if (wanted.split(NOT_A_WORD).includes(name.toLowerCase())) {
    return 1;
  }
  const edits = editDistance(squeezed(wanted), squeezed(name));
  return edits <= Math.floor(squeezed(name).length * TYPO_SHARE) ? edits : Number.POSITIVE_INFINITY;
}

/** The pages whose name or other words are nearest to the wanted one, the nearest first, `limit` at most. */
export function closest<Candidate extends ClosestCandidate>(
  wanted: string,
  candidates: readonly Candidate[],
  limit: number
): Candidate[] {
  const text = wanted.toLowerCase();
  return candidates
    .map((candidate) => ({
      candidate,
      near: Math.min(...candidate.names.map((name) => distance(text, name))),
    }))
    .filter(({ near }) => Number.isFinite(near))
    .sort((a, b) => a.near - b.near)
    .slice(0, limit)
    .map(({ candidate }) => candidate);
}
