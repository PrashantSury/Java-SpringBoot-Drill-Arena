import type { PictureBlock } from '../../content/types';
import type { Option, Parsed, Step } from '../types';
import { options, tones } from '../lib';

/** One traced decision. `right` is the correct move; wrong moves whose text or picture repeat are dropped. */
export interface StepSpec {
  at: string;
  context: string;
  before: PictureBlock[];
  after: PictureBlock[];
  afterContext: string;
  right: Option;
  wrong: Option[];
  explain: string;
  key?: boolean;
}

const FALLBACK: Option[] = [
  { text: 'Stop here and return what you have so far.', result: '(stopped early: the rest is never looked at)' },
  { text: 'Change nothing and move on.', result: '(nothing changes this step)' },
];

export function mk(s: StepSpec): Step {
  let opts = options(s.right, s.wrong);
  if (opts.length < 3) opts = options(s.right, [...opts.slice(1), ...s.wrong, ...FALLBACK]);
  return {
    at: s.at,
    context: s.context,
    before: s.before,
    after: s.after,
    afterContext: s.afterContext === s.context ? `${s.afterContext} (after the move)` : s.afterContext,
    options: opts,
    explain: s.explain,
    key: s.key ?? true,
  };
}

/** Lowercase word of a-z letters, between min and max long. */
export function parseWord(text: string, name: string, min: number, max: number, letters = /^[a-z]+$/): Parsed<string> {
  const t = text.trim().replace(/^"|"$/g, '');
  if (t.length < min) return { ok: false, error: `${name} needs at least ${min} letter${min === 1 ? '' : 's'}.` };
  if (t.length > max) return { ok: false, error: `Keep ${name} to at most ${max} letters, so the trace stays small.` };
  if (t.length && !letters.test(t)) return { ok: false, error: `${name} may only use lowercase letters a-z.` };
  return { ok: true, value: t };
}

/** Counts as "a:2 b:1" (letters in first-seen order). */
export const countWords = (m: Map<string, number>) => [...m].filter(([, c]) => c > 0).map(([k, c]) => `${k}:${c}`);

// ---------------------------------------------------------------- binary trees in heap layout

/** A binary tree in heap layout: children of i are 2i+1 and 2i+2; null is no node. At most 4 levels (15 slots). */
export type Heap = (number | null)[];

export const has = (h: Heap, i: number) => i >= 0 && i < h.length && h[i] !== null && h[i] !== undefined;
export const L = (i: number) => 2 * i + 1;
export const R = (i: number) => 2 * i + 2;
export const parentOf = (i: number) => Math.floor((i - 1) / 2);

export function trim(h: Heap): Heap {
  const a = [...h];
  while (a.length && (a[a.length - 1] === null || a[a.length - 1] === undefined)) a.pop();
  return a.map((x) => (x === undefined ? null : x));
}

/**
 * Level order with nulls, LeetCode style: "[4, 2, 7, null, 3]". Each listed node takes the next two
 * entries as its left and right child. The tree is drawn as typed, never rebalanced or sorted.
 */
export function parseTree(
  text: string,
  o: { name?: string; allowEmpty?: boolean; maxNodes?: number; min?: number; max?: number; levels?: number } = {}
): Parsed<Heap> {
  const name = o.name ?? 'The tree';
  const levels = o.levels ?? 4;
  const t = text.trim().replace(/^\[/, '').replace(/\]$/, '').trim();
  if (t === '') return o.allowEmpty ? { ok: true, value: [] } : { ok: false, error: `${name} is empty.` };
  const toks = t.split(/[\s,]+/).filter(Boolean);
  for (const k of toks) {
    if (!/^(-?\d+|null)$/i.test(k)) return { ok: false, error: `"${k}" is not a whole number or null.` };
    if (/^-?\d+$/.test(k)) {
      const n = Number(k);
      if (o.min !== undefined && n < o.min) return { ok: false, error: `${name} values must be at least ${o.min}.` };
      if (o.max !== undefined && n > o.max) return { ok: false, error: `${name} values must be at most ${o.max}.` };
    }
  }
  if (/^null$/i.test(toks[0])) return o.allowEmpty && toks.length === 1 ? { ok: true, value: [] } : { ok: false, error: 'The root cannot be null. Type [] for an empty tree.' };
  const size = 2 ** levels - 1;
  const h: Heap = Array(size).fill(null);
  h[0] = Number(toks[0]);
  const queue = [0];
  let k = 1;
  while (queue.length && k < toks.length) {
    const i = queue.shift()!;
    for (const c of [L(i), R(i)]) {
      if (k >= toks.length) break;
      const tok = toks[k++];
      if (/^null$/i.test(tok)) continue;
      if (c >= size) return { ok: false, error: `Keep the tree to ${levels} levels, so it fits on screen.` };
      h[c] = Number(tok);
      queue.push(c);
    }
  }
  if (k < toks.length) return { ok: false, error: `"${toks.slice(k).join(', ')}" has no parent: a null has no children.` };
  const out = trim(h);
  const count = out.filter((x) => x !== null).length;
  if (o.maxNodes && count > o.maxNodes) return { ok: false, error: `Keep it to at most ${o.maxNodes} nodes, so the trace stays small.` };
  return { ok: true, value: out };
}

/** LeetCode level order with trailing nulls trimmed, e.g. "[4, 7, 2, null, 3]". */
export function levelOrder(h: Heap): string {
  if (!has(h, 0)) return '[]';
  const out: (number | null)[] = [];
  const queue = [0];
  out.push(h[0]);
  while (queue.length) {
    const i = queue.shift()!;
    for (const c of [L(i), R(i)]) {
      if (has(h, c)) {
        out.push(h[c]);
        queue.push(c);
      } else out.push(null);
    }
  }
  while (out.length && out[out.length - 1] === null) out.pop();
  return `[${out.map((x) => (x === null ? 'null' : String(x))).join(', ')}]`;
}

export function treePic(h: Heap, marks: Record<number, '.' | 'w' | 'g' | 'x' | 'y' | 'm' | 'n' | undefined> = {}, base: '.' | 'm' | 'g' = '.'): PictureBlock {
  const nodes = trim(h).map((v) => (v === null ? null : String(v)));
  return { kind: 'tree', nodes: nodes.length ? nodes : ['∅'], tones: tones(Math.max(1, nodes.length), marks, base) };
}

export const nodeIdx = (h: Heap) => h.map((v, i) => (v === null ? -1 : i)).filter((i) => i >= 0);

/** Pre-order indices of present nodes. */
export function preorder(h: Heap, i = 0, out: number[] = []): number[] {
  if (!has(h, i)) return out;
  out.push(i);
  preorder(h, L(i), out);
  preorder(h, R(i), out);
  return out;
}
export function postorder(h: Heap, i = 0, out: number[] = []): number[] {
  if (!has(h, i)) return out;
  postorder(h, L(i), out);
  postorder(h, R(i), out);
  out.push(i);
  return out;
}
export function inorder(h: Heap, i = 0, out: number[] = []): number[] {
  if (!has(h, i)) return out;
  inorder(h, L(i), out);
  out.push(i);
  inorder(h, R(i), out);
  return out;
}

/** Plain node objects (used by the independent solvers). */
export interface TNode {
  val: number;
  left: TNode | null;
  right: TNode | null;
}
export function toNodes(h: Heap, i = 0): TNode | null {
  if (!has(h, i)) return null;
  return { val: h[i] as number, left: toNodes(h, L(i)), right: toNodes(h, R(i)) };
}
/** Level order of node objects, LeetCode style (independent of the heap layout). */
export function nodesLevelOrder(root: TNode | null): string {
  if (!root) return '[]';
  const out: (number | null)[] = [];
  const q: (TNode | null)[] = [root];
  while (q.length) {
    const n = q.shift()!;
    if (!n) {
      out.push(null);
      continue;
    }
    out.push(n.val);
    q.push(n.left, n.right);
  }
  while (out.length && out[out.length - 1] === null) out.pop();
  return `[${out.map((x) => (x === null ? 'null' : String(x))).join(', ')}]`;
}
export const depthOf = (i: number) => Math.floor(Math.log2(i + 1));

/** Random level-order tree text for fuzzing: up to `levels` levels, values lo..hi. */
export function randomTreeText(r: () => number, o: { levels?: number; lo?: number; hi?: number; fill?: number } = {}): string {
  const levels = o.levels ?? 3;
  const lo = o.lo ?? 1;
  const hi = o.hi ?? 9;
  const h: Heap = Array(2 ** levels - 1).fill(null);
  h[0] = lo + Math.floor(r() * (hi - lo + 1));
  for (let i = 1; i < h.length; i++) if (has(h, parentOf(i)) && r() < (o.fill ?? 0.65)) h[i] = lo + Math.floor(r() * (hi - lo + 1));
  return levelOrder(h);
}
