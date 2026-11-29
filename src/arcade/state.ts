import type { Grade, Mode, PatternId, Problem, Step } from './types';
import { MODES } from './types';
import { problemById, problemsOf } from './catalog';
import { shuffled } from './lib';

/** One versioned key, separate from the question bank's progress. */
export const ARCADE_KEY = 'drill_arena_arcade_v1';
export const ARCADE_VERSION = 1;

export const XP: Record<Grade, number> = { own: 40, hint: 22, slip: 12 };
const RANK: Record<Grade, number> = { own: 3, hint: 2, slip: 1 };

export interface RoundRef {
  problemId: string;
  mode: Mode;
  /** Learner input (My example) or the second small input after a slip. These rounds are practice: no XP, no grade. */
  input?: string;
  practice?: boolean;
}

export interface RoundProgress {
  /** Original option indices already tried and wrong. */
  wrong: number[];
  hint: boolean;
  solved: boolean;
  grade?: Grade;
  xp?: number;
}

export interface Sitting {
  pattern: PatternId | null;
  items: RoundRef[];
  index: number;
  progress: RoundProgress;
  earned: number;
}

export interface ArcadeSave {
  v: number;
  xp: number;
  /** Best grade per round, keyed "problemId:mode". Kept for ids the catalog no longer lists. */
  grades: Record<string, Grade>;
  /** Rounds whose latest try was a slip; they come back in the next sitting of their pattern. */
  reviews: string[];
  sittingsDone: number;
  rotation: Partial<Record<PatternId, number>>;
  sitting: Sitting | null;
  drafts: Record<string, { pseudo: string; java: string }>;
  examples: Record<string, string>;
  sound: boolean;
}

export const emptyProgress = (): RoundProgress => ({ wrong: [], hint: false, solved: false });

export function freshSave(): ArcadeSave {
  return { v: ARCADE_VERSION, xp: 0, grades: {}, reviews: [], sittingsDone: 0, rotation: {}, sitting: null, drafts: {}, examples: {}, sound: false };
}

export const roundKey = (r: { problemId: string; mode: Mode }) => `${r.problemId}:${r.mode}`;

const isGrade = (g: unknown): g is Grade => g === 'own' || g === 'hint' || g === 'slip';
const isMode = (m: unknown): m is Mode => typeof m === 'string' && (MODES as string[]).includes(m);
const obj = (x: unknown): Record<string, unknown> => (x && typeof x === 'object' && !Array.isArray(x) ? (x as Record<string, unknown>) : {});

function normSitting(raw: unknown): Sitting | null {
  const s = obj(raw);
  if (!Array.isArray(s.items)) return null;
  const items: RoundRef[] = (s.items as unknown[])
    .map((it) => obj(it))
    .filter((it) => typeof it.problemId === 'string' && isMode(it.mode))
    .map((it) => ({
      problemId: it.problemId as string,
      mode: it.mode as Mode,
      ...(typeof it.input === 'string' ? { input: it.input } : {}),
      ...(it.practice ? { practice: true } : {}),
    }));
  if (items.length === 0) return null;
  const p = obj(s.progress);
  const index = Math.min(Math.max(0, Number(s.index) || 0), items.length - 1);
  return {
    pattern: typeof s.pattern === 'string' ? (s.pattern as PatternId) : null,
    items,
    index,
    progress: {
      wrong: Array.isArray(p.wrong) ? (p.wrong as unknown[]).filter((n): n is number => typeof n === 'number') : [],
      hint: Boolean(p.hint),
      solved: Boolean(p.solved),
      ...(isGrade(p.grade) ? { grade: p.grade } : {}),
      ...(typeof p.xp === 'number' ? { xp: p.xp } : {}),
    },
    earned: Number(s.earned) || 0,
  };
}

/**
 * Reads a save field by field, so a save written by an older build (fewer fields, fewer problems)
 * keeps its XP, grades, drafts, examples and unfinished sitting. Unknown problem ids are kept, so a
 * growing catalog never wipes progress. Add a migration step here when ARCADE_VERSION goes up.
 * A broken or missing save gives a fresh one.
 */
export function loadSave(raw: string | null): ArcadeSave {
  const base = freshSave();
  if (!raw) return base;
  let data: Record<string, unknown>;
  try {
    data = obj(JSON.parse(raw));
  } catch {
    return base;
  }
  const grades: Record<string, Grade> = {};
  for (const [k, g] of Object.entries(obj(data.grades))) {
    if (isGrade(g)) grades[k] = g;
  }
  const drafts: ArcadeSave['drafts'] = {};
  for (const [k, d] of Object.entries(obj(data.drafts))) {
    const o = obj(d);
    drafts[k] = { pseudo: typeof o.pseudo === 'string' ? o.pseudo : '', java: typeof o.java === 'string' ? o.java : '' };
  }
  const examples: Record<string, string> = {};
  for (const [k, e] of Object.entries(obj(data.examples))) if (typeof e === 'string') examples[k] = e;
  const rotation: ArcadeSave['rotation'] = {};
  for (const [k, n] of Object.entries(obj(data.rotation))) if (typeof n === 'number' && n >= 0) rotation[k as PatternId] = Math.floor(n);
  return {
    v: ARCADE_VERSION,
    xp: Math.max(0, Number(data.xp) || 0),
    grades,
    reviews: Array.isArray(data.reviews) ? (data.reviews as unknown[]).filter((r): r is string => typeof r === 'string') : [],
    sittingsDone: Math.max(0, Number(data.sittingsDone) || 0),
    rotation,
    sitting: normSitting(data.sitting),
    drafts,
    examples,
    sound: Boolean(data.sound),
  };
}

export const serialize = (s: ArcadeSave) => JSON.stringify({ ...s, v: ARCADE_VERSION });

/** Clears XP, grades, sittings, reviews and the resumable trace. Keeps sound, saved examples and Write it drafts. */
export function resetProgress(s: ArcadeSave): ArcadeSave {
  return { ...freshSave(), sound: s.sound, examples: { ...s.examples }, drafts: { ...s.drafts } };
}

export function gradeOf(p: RoundProgress): Grade {
  return p.wrong.length > 0 ? 'slip' : p.hint ? 'hint' : 'own';
}

/** XP for a finished round: 40 / 22 / 12, half when this round already has a grade. */
export function xpFor(s: ArcadeSave, ref: RoundRef, grade: Grade): number {
  if (ref.practice || ref.input !== undefined) return 0;
  const base = XP[grade];
  return s.grades[roundKey(ref)] ? Math.floor(base / 2) : base;
}

/** Records a finished round: XP, best grade, and the review list. Practice rounds change nothing. */
export function recordRound(s: ArcadeSave, ref: RoundRef, grade: Grade): { save: ArcadeSave; xp: number } {
  if (ref.practice || ref.input !== undefined) return { save: s, xp: 0 };
  const key = roundKey(ref);
  const xp = xpFor(s, ref, grade);
  const prev = s.grades[key];
  const grades = { ...s.grades, [key]: prev && RANK[prev] >= RANK[grade] ? prev : grade };
  const reviews = grade === 'slip' ? (s.reviews.includes(key) ? s.reviews : [...s.reviews, key]) : s.reviews.filter((r) => r !== key);
  return { save: { ...s, xp: s.xp + xp, grades, reviews }, xp };
}

/** Best grade over a problem's four rounds, or undefined when none is graded. */
export function problemGrade(s: ArcadeSave, problemId: string): Grade | undefined {
  let best: Grade | undefined;
  for (const m of MODES) {
    const g = s.grades[`${problemId}:${m}`];
    if (g && (!best || RANK[g] > RANK[best])) best = g;
  }
  return best;
}

/** Every round of a pattern, problems interleaved so consecutive rounds use different modes. */
export function rotationOf(pattern: PatternId): RoundRef[] {
  const probs = problemsOf(pattern);
  const out: RoundRef[] = [];
  for (let pass = 0; pass < MODES.length; pass++) {
    probs.forEach((p, i) => out.push({ problemId: p.id, mode: MODES[(pass + i) % MODES.length] }));
  }
  return out;
}

/** Five traces: up to two earlier slips first, then the rotation from where the last sitting stopped, ungraded rounds first. */
export function buildSitting(s: ArcadeSave, pattern: PatternId, size = 5): { save: ArcadeSave; sitting: Sitting } {
  const rot = rotationOf(pattern);
  const items: RoundRef[] = [];
  const has = (r: RoundRef) => items.some((x) => roundKey(x) === roundKey(r));
  for (const key of s.reviews) {
    if (items.length >= 2) break;
    const r = rot.find((x) => roundKey(x) === key);
    if (r) items.push(r);
  }
  const start = (s.rotation[pattern] ?? 0) % Math.max(1, rot.length);
  let cursor = start;
  const ordered = rot.length ? [...rot.slice(start), ...rot.slice(0, start)] : [];
  for (const pass of [0, 1]) {
    ordered.forEach((r, k) => {
      if (items.length >= size || has(r)) return;
      if (pass === 0 && s.grades[roundKey(r)]) return;
      items.push(r);
      cursor = Math.max(cursor, start + k + 1);
    });
  }
  const sitting: Sitting = { pattern, items, index: 0, progress: emptyProgress(), earned: 0 };
  return { save: { ...s, rotation: { ...s.rotation, [pattern]: cursor % Math.max(1, rot.length) }, sitting }, sitting };
}

// ---------------------------------------------------------------- what a round shows

export interface BuiltRound {
  problem: Problem;
  mode: Mode;
  step: Step;
  inputText: string;
  question: string;
  /** Shuffled; `orig` is the index in the unshuffled list (0 = correct). */
  choices: { text: string; orig: number }[];
  explain: string;
  code?: string;
}

export function keySteps(steps: Step[]): Step[] {
  const k = steps.filter((s) => s.key && s.options.length >= 3);
  return k.length ? k : steps.filter((s) => s.options.length >= 2);
}

export function buildRound(ref: RoundRef): BuiltRound | { error: string } {
  const problem = problemById(ref.problemId);
  if (!problem) return { error: 'This problem is not in the catalog any more.' };
  const inputText = ref.input ?? problem.defaultInput;
  const parsed = problem.parse(inputText);
  if (!parsed.ok) return { error: parsed.error };
  const steps = keySteps(problem.trace(parsed.value).steps);
  if (steps.length === 0) return { error: 'This input has no decision to predict. Try a longer one.' };
  const seed = `${ref.problemId}:${ref.mode}:${inputText}`;
  if (ref.mode === 'next' || ref.mode === 'visual') {
    const step = ref.mode === 'visual' ? steps[1] ?? steps[0] : steps[0];
    const list = step.options.map((o, i) => ({ text: ref.mode === 'next' ? o.text : o.result, orig: i }));
    return {
      problem,
      mode: ref.mode,
      step,
      inputText,
      question: ref.mode === 'next' ? 'What is the next move?' : 'Which picture comes next? Look at the structure, then pick what it holds after this step.',
      choices: shuffled(list, seed),
      explain: step.explain,
    };
  }
  const mcq = ref.mode === 'bug' ? problem.bug : problem.why;
  const list = [mcq.correct, ...mcq.wrong].map((text, i) => ({ text, orig: i }));
  return {
    problem,
    mode: ref.mode,
    step: steps[0],
    inputText,
    question: mcq.question,
    choices: shuffled(list, seed),
    explain: mcq.explain,
    ...(ref.mode === 'bug' ? { code: problem.bug.code } : {}),
  };
}

// ---------------------------------------------------------------- browser storage

export function readSave(): ArcadeSave {
  try {
    return loadSave(localStorage.getItem(ARCADE_KEY));
  } catch {
    return freshSave();
  }
}

export function writeSave(s: ArcadeSave) {
  try {
    localStorage.setItem(ARCADE_KEY, serialize(s));
  } catch {
    /* storage full or blocked: progress stays in memory for this visit */
  }
}
