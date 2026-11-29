/**
 * Concept cards ("Read the idea"): a short lesson with one picture per card.
 * Card content lives in src/content/cards/<file>.json and is loaded lazily.
 * Check questions are ordinary bank questions (see checkKeys); their answers
 * stay in questions/answers/*.md and are gated like every other question.
 */

/**
 * One character per cell or row:
 * `.` plain · `w` in focus (window, current) · `g` kept / done · `x` dropped / wrong
 * `y` attention · `m` faded · `n` new or NULL-filled
 */
export type ToneCode = '.' | 'w' | 'g' | 'x' | 'y' | 'm' | 'n';

export interface Pointer {
  i: number;
  label: string;
  /** Draw under the cell instead of above it. */
  below?: boolean;
}

export type PictureBlock =
  | { kind: 'array'; label?: string; cells: string[]; tones?: string; pointers?: Pointer[]; index?: boolean; arrows?: boolean }
  | { kind: 'chips'; label: string; items: string[]; tone?: ToneCode }
  | { kind: 'stack'; label?: string; items: string[]; tones?: string }
  | { kind: 'grid'; cells: string[][]; tones?: string[]; rowLabels?: string[]; colLabels?: string[] }
  | { kind: 'tree'; nodes: (string | null)[]; tones?: string }
  | {
      kind: 'graph';
      nodes: { id: string; x: number; y: number }[];
      edges: [string, string][];
      tones?: Record<string, ToneCode>;
      directed?: boolean;
    }
  | { kind: 'bars'; items: { label: string; start: number; end: number; tone?: ToneCode }[]; min: number; max: number }
  | {
      kind: 'flow';
      steps: { label: string; sub?: string; who: 'client' | 'spring' | 'you' | 'missing' | 'db' | 'result' }[];
    }
  | { kind: 'table'; name?: string; cols: string[]; rows: string[][]; tones?: string }
  | { kind: 'code'; text: string }
  | { kind: 'note'; text: string };

export interface PictureFrame {
  /** Short frame name, also used on the frame switch ("Grow", "Shrink"). */
  title: string;
  /** One or two sentences: the "Walk the picture" step for this frame. */
  caption: string;
  blocks: PictureBlock[];
}

export interface ConceptCard {
  id: string;
  track: string;
  group: string;
  leaf?: string;
  title: string;
  why: string;
  idea: string;
  /** Introduces the example and its sample data. */
  intro: string;
  frames: PictureFrame[];
  legend?: { tone: ToneCode; label: string }[];
  gotchas: string[];
  code?: string;
  /** Bank question keys (Track|Topic|ID) for the 2–3 locked checks. */
  checkKeys: string[];
  /** Literal sample inputs used in the example; the tests check they are not taken from bank questions. */
  samples: string[];
}

export interface CardIndexEntry {
  id: string;
  track: string;
  group: string;
  leaf?: string;
  title: string;
  file: 'dsa' | 'buggy' | 'spring' | 'sql' | 'concept';
  /** Names from config/concepts.json whose "Read the idea" opens this card. */
  concepts: string[];
  checkKeys: string[];
}
