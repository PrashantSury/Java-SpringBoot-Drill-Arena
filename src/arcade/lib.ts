import type { PictureBlock, Pointer, ToneCode } from '../content/types';
import type { Option, Parsed } from './types';

// ---------- input parsing (never sorts or rearranges what the learner typed) ----------

const INT_RE = /^-?\d+$/;

/** "[2, 5, 1, 6]", "2, 5, 1, 6" or "2 5 1 6" -> [2, 5, 1, 6]. */
export function parseIntList(
  text: string,
  o: { minLen?: number; maxLen?: number; min?: number; max?: number; name?: string } = {}
): Parsed<number[]> {
  const name = o.name ?? 'The list';
  const t = text.trim().replace(/^\[/, '').replace(/\]$/, '').trim();
  if (t === '') {
    return (o.minLen ?? 1) === 0 ? { ok: true, value: [] } : { ok: false, error: `${name} is empty.` };
  }
  const parts = t.split(/[\s,]+/).filter(Boolean);
  const out: number[] = [];
  for (const p of parts) {
    if (!INT_RE.test(p)) return { ok: false, error: `"${p}" is not a whole number.` };
    const n = Number(p);
    if (o.min !== undefined && n < o.min) return { ok: false, error: `${name} values must be at least ${o.min}.` };
    if (o.max !== undefined && n > o.max) return { ok: false, error: `${name} values must be at most ${o.max}.` };
    out.push(n);
  }
  const minLen = o.minLen ?? 1;
  const maxLen = o.maxLen ?? 8;
  if (out.length < minLen) return { ok: false, error: `${name} needs at least ${minLen} value${minLen === 1 ? '' : 's'}.` };
  if (out.length > maxLen) return { ok: false, error: `Keep it short: at most ${maxLen} values, so the trace stays small.` };
  return { ok: true, value: out };
}

export function parseInt1(text: string, name: string, min: number, max: number): Parsed<number> {
  const t = text.trim();
  if (!INT_RE.test(t)) return { ok: false, error: `${name} must be a whole number.` };
  const n = Number(t);
  if (n < min || n > max) return { ok: false, error: `${name} must be between ${min} and ${max}.` };
  return { ok: true, value: n };
}

/** Split "a ; b ; c" into exactly n parts. */
export function splitParts(text: string, n: number, help: string): Parsed<string[]> {
  const parts = text.split(';').map((s) => s.trim());
  if (parts.length !== n || parts.some((p) => p === '')) return { ok: false, error: `Use the form: ${help}` };
  return { ok: true, value: parts };
}

export const isSortedAsc = (a: number[]) => a.every((v, i) => i === 0 || a[i - 1] <= v);
export const isStrictAsc = (a: number[]) => a.every((v, i) => i === 0 || a[i - 1] < v);

export const fmt = (a: (number | string)[]) => `[${a.join(', ')}]`;
export const q = (s: string) => `"${s}"`;

// ---------- pictures ----------

/** Tone string for n cells with chosen positions coloured. */
export function tones(n: number, marks: Record<number, ToneCode | undefined>, base: ToneCode = '.'): string {
  let s = '';
  for (let i = 0; i < n; i++) s += marks[i] ?? base;
  return s;
}

export function arr(
  cells: (string | number)[],
  o: { label?: string; tones?: string; pointers?: Pointer[]; index?: boolean; arrows?: boolean } = {}
): PictureBlock {
  return { kind: 'array', cells: cells.map(String), ...o };
}
export const stack = (items: (string | number)[], label = 'stack'): PictureBlock => ({
  kind: 'stack',
  label,
  items: items.map(String),
});
export const chips = (label: string, items: (string | number)[], tone?: ToneCode): PictureBlock => ({
  kind: 'chips',
  label,
  items: items.map(String),
  ...(tone ? { tone } : {}),
});
export const note = (text: string): PictureBlock => ({ kind: 'note', text });
export const table = (cols: string[], rows: string[][], name?: string, t?: string): PictureBlock => ({
  kind: 'table',
  cols,
  rows,
  ...(name ? { name } : {}),
  ...(t ? { tones: t } : {}),
});
export const grid = (cells: string[][], t?: string[], rowLabels?: string[], colLabels?: string[]): PictureBlock => ({
  kind: 'grid',
  cells,
  ...(t ? { tones: t } : {}),
  ...(rowLabels ? { rowLabels } : {}),
  ...(colLabels ? { colLabels } : {}),
});

/** Stack items drawn bottom -> top, with the top last. */
export const stackWords = (items: (string | number)[]) => (items.length ? items.join(' · ') : 'empty');

// ---------- options ----------

/**
 * The correct option first, then up to `max` wrong ones whose text AND resulting picture both differ
 * from the correct one and from each other, so Next move and Visual trace each have one right answer.
 */
export function options(correct: Option, candidates: Option[], max = 3): Option[] {
  const out: Option[] = [correct];
  for (const c of candidates) {
    if (out.length > max) break;
    if (out.some((o) => o.text === c.text || o.result === c.result)) continue;
    out.push(c);
  }
  return out;
}

// ---------- deterministic shuffle ----------

export function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function shuffled<T>(items: T[], seed: string): T[] {
  const a = [...items];
  let x = hash(seed) || 1;
  for (let i = a.length - 1; i > 0; i--) {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    const j = (x >>> 0) % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
