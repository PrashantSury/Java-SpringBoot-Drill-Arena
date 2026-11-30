import type { PatternId, Problem } from './types';
import { LEVELS } from './types';
import { problemsOf } from './catalog';
import { problemGrade, type ArcadeSave } from './state';

/** Path order for Arcade's Start here. PATTERNS (the chip order) is left as it is. */
export const START_ORDER: PatternId[] = ['hashing', 'pointers', 'window', 'stack', 'bsearch', 'linked', 'trees', 'heap', 'backtracking', 'tries'];

const byLevel = (ps: Problem[]) => [...ps].sort((a, b) => LEVELS.indexOf(a.level) - LEVELS.indexOf(b.level));

/** The earliest playable problem not yet tried: pattern by pattern, Warm-up → Easy → Medium → Hard. Coming soon is skipped. */
export function arcadeStartHere(save: ArcadeSave): Problem | undefined {
  for (const pattern of START_ORDER) {
    const next = byLevel(problemsOf(pattern)).find((p) => !problemGrade(save, p.id));
    if (next) return next;
  }
  return undefined;
}

/** The optional warm-up offered next to Start here. */
export function arcadeWarmUp(save: ArcadeSave): Problem | undefined {
  return byLevel(problemsOf('stack')).find((p) => p.level === 'Warm-up' && !problemGrade(save, p.id));
}

/** Coverage group (DSA) → Arcade pattern. */
export const GROUP_PATTERN: Record<string, PatternId> = {
  'Arrays & Hashing': 'hashing',
  'Two Pointers': 'pointers',
  'Sliding Window': 'window',
  Stack: 'stack',
  'Binary Search': 'bsearch',
  'Linked List': 'linked',
  Trees: 'trees',
  'Heap / Priority Queue': 'heap',
  Backtracking: 'backtracking',
  Tries: 'tries',
};

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '');

/**
 * The Arcade problem that practises a DSA coverage leaf: the problem with the same name when it
 * is playable, otherwise the pattern's first problem not yet tried (or its first one). Undefined
 * when the pattern has no playable traces yet (Practice then means walking the card's picture).
 */
export function arcadeForLeaf(track: string, group: string, leaf: string, save?: ArcadeSave): Problem | undefined {
  if (track !== 'DSA') return undefined;
  const pattern = GROUP_PATTERN[group];
  if (!pattern) return undefined;
  const playable = byLevel(problemsOf(pattern));
  if (playable.length === 0) return undefined;
  const n = norm(leaf);
  const exact = playable.find((p) => norm(p.title) === n) ?? playable.find((p) => n.startsWith(norm(p.title)) || norm(p.title).startsWith(n));
  if (exact) return exact;
  return (save && playable.find((p) => !problemGrade(save, p.id))) ?? playable[0];
}
