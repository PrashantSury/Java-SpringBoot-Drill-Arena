/**
 * DSA Pattern Arcade: predict the next move on a short dry run, then see the picture that move made.
 * Everything runs in the browser. Arcade progress lives in its own localStorage key and never touches
 * the question bank (no bank answer is unlocked, no bank attempt is recorded).
 */
import type { PictureBlock } from '../content/types';

export type PatternId =
  | 'stack'
  | 'hashing'
  | 'window'
  | 'pointers'
  | 'bsearch'
  | 'linked'
  | 'trees'
  | 'heap'
  | 'backtracking'
  | 'tries';

export type Mode = 'next' | 'visual' | 'bug' | 'explain';
export const MODES: Mode[] = ['next', 'visual', 'bug', 'explain'];
export const MODE_LABEL: Record<Mode, string> = {
  next: 'Next move',
  visual: 'Visual trace',
  bug: 'Bug detective',
  explain: 'Explain why',
};

export type Level = 'Warm-up' | 'Easy' | 'Medium' | 'Hard';
export const LEVELS: Level[] = ['Warm-up', 'Easy', 'Medium', 'Hard'];

/** own = on your own, hint = with a hint, slip = after a slip (a wrong pick before the right one). */
export type Grade = 'own' | 'hint' | 'slip';
export const GRADE_LABEL: Record<Grade | 'none', string> = {
  none: 'Not yet',
  own: 'On your own',
  hint: 'With a hint',
  slip: 'After a slip',
};

/** One choice. `result` is the picture this move would leave, in words (used by Visual trace). */
export interface Option {
  text: string;
  result: string;
}

/** One decision in a dry run: the picture before, the right move and a few wrong ones, the picture after. */
export interface Step {
  /** The index or pointer this step is about, e.g. "i = 1 (value 5)". */
  at: string;
  /** What the structure holds before the choice. Never describes the move. */
  context: string;
  before: PictureBlock[];
  after: PictureBlock[];
  /** What the structure holds after the correct move. */
  afterContext: string;
  /** options[0] is the correct move. The round shuffles them. */
  options: Option[];
  explain: string;
  /** Steps worth asking about (a real decision, not a filler step). */
  key?: boolean;
}

export interface Trace<R = unknown> {
  steps: Step[];
  result: R;
}

export interface Mcq {
  question: string;
  correct: string;
  wrong: string[];
  explain: string;
}

export interface BugRound extends Mcq {
  /** Java with exactly one real mistake (the known bug for this problem). */
  code: string;
}

export interface Rule {
  re: RegExp;
  msg: string;
}

export interface PseudoSpec {
  /** Each decision passes when any of its patterns matches. Order does not matter. */
  decisions: { label: string; any: RegExp[] }[];
  /** A known wrong decision (for example "sort the input" or "divide"). */
  reject?: Rule[];
}

export interface JavaSpec {
  must: Rule[];
  mustNot?: Rule[];
  /** Extra structural check. Return an error message, or null when the code passes. */
  custom?: (code: string) => string | null;
}

export type Parsed<I> = { ok: true; value: I } | { ok: false; error: string };

export interface Problem<I = any, R = any> {
  id: string;
  pattern: PatternId;
  title: string;
  level: Level;
  summary: string;
  takeaway: string;
  /** Input as typed (the same format My example accepts). */
  defaultInput: string;
  /** A second small input, offered after a slip. */
  secondInput: string;
  /** Whether My example is offered. */
  custom: boolean;
  inputHint: string;
  parse(text: string): Parsed<I>;
  trace(input: I): Trace<R>;
  /** Independent reference used by the trace validator (tests). */
  solve(input: I): R;
  hint: string;
  java: string;
  bug: BugRound;
  why: Mcq;
  pseudo: PseudoSpec;
  javaCheck: JavaSpec;
}

/** A problem from the catalog that has no traced rounds yet (shown as "coming soon", never playable). */
export interface Planned {
  id: string;
  pattern: PatternId;
  title: string;
  level: Level;
  summary: string;
}

export interface PatternInfo {
  id: PatternId;
  label: string;
  line: string;
}
