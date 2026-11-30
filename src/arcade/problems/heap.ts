import type { PictureBlock } from '../../content/types';
import type { Parsed, Problem, Step } from '../types';
import { chips, note, parseInt1, parseIntList, splitParts, table, tones } from '../lib';
import { must } from './common';
import { mk } from './kit';

// ---------------------------------------------------------------- small binary heap helpers

/** up(a, b) is true when a belongs above b (min-heap: a < b). */
type Up<T> = (a: T, b: T) => boolean;
const minUp: Up<number> = (a, b) => a < b;
const maxUp: Up<number> = (a, b) => a > b;

function hpush<T>(h: T[], v: T, up: Up<T>): T[] {
  const a = [...h, v];
  let i = a.length - 1;
  while (i > 0) {
    const p = (i - 1) >> 1;
    if (!up(a[i], a[p])) break;
    [a[i], a[p]] = [a[p], a[i]];
    i = p;
  }
  return a;
}
function hpop<T>(h: T[], up: Up<T>): T[] {
  if (h.length <= 1) return [];
  const a = [...h];
  a[0] = a.pop()!;
  let i = 0;
  for (;;) {
    const l = 2 * i + 1;
    const r = l + 1;
    let b = i;
    if (l < a.length && up(a[l], a[b])) b = l;
    if (r < a.length && up(a[r], a[b])) b = r;
    if (b === i) break;
    [a[i], a[b]] = [a[b], a[i]];
    i = b;
  }
  return a;
}
/** A heap drawn as a tree (array layout); the root is index 0. */
function hpic(h: (string | number)[], marks: Record<number, 'w' | 'g' | 'x' | 'y' | undefined> = {}): PictureBlock {
  if (!h.length) return note('Heap: empty.');
  return { kind: 'tree', nodes: h.map(String), tones: tones(h.length, marks) };
}
const L = (a: (string | number)[]) => `[${a.join(', ')}]`;

// ---------------------------------------------------------------- Kth largest element in a stream

function minHeapStep(h: number[], v: number, k: number): { h: number[]; act: 'push' | 'replace' | 'skip' } {
  if (h.length < k) return { h: hpush(h, v, minUp), act: 'push' };
  if (v > h[0]) return { h: hpush(hpop(h, minUp), v, minUp), act: 'replace' };
  return { h, act: 'skip' };
}

/** One step of "keep the k largest in a min-heap". */
function kthStep(h: number[], v: number, k: number, ctx: string, report: boolean, at: string): { step: Step; h: number[] } {
  const { h: nh, act } = minHeapStep(h, v, k);
  const full = nh.length === k;
  const out = report && full ? `, returns ${nh[0]}` : '';
  const res = (x: number[], o = out) => `heap ${L(x)}${o}`;
  const pushAll = hpush(h, v, minUp);
  const maxH = [...h, v].sort((a, b) => b - a).reduce<number[]>((acc, x) => hpush(acc, x, maxUp), []);
  const wrong = [
    ...(act !== 'push' ? [{ text: `Push ${v} and keep all ${h.length + 1}.`, result: res(pushAll, report ? `, returns ${pushAll[0]}` : '') + ' (heap grows past k)' }] : []),
    ...(act === 'skip' && v !== h[0] ? [{ text: `Pop the root ${h[0]} and push ${v}.`, result: res(hpush(hpop(h, minUp), v, minUp)) + ' (dropped a bigger value)' }] : []),
    ...(act === 'replace' ? [{ text: `${v} is not the smallest, so skip it.`, result: res(h, report && h.length === k ? `, returns ${h[0]}` : '') + ' (missed a bigger value)' }] : []),
    ...(act === 'push' && h.length ? [{ text: `Skip ${v}: it is not bigger than the root ${h[0]}.`, result: res(h, '') + ' (heap not full yet)' }] : []),
    ...((report ? maxH[0] !== nh[0] : h.length > 0) ? [{ text: `Use a max-heap of everything and report its root.`, result: `max-heap ${L(maxH)}${report ? `, returns ${maxH[0]}` : ''}` }] : []),
  ];
  const right =
    act === 'push'
      ? `The heap has ${h.length} < k = ${k}: push ${v}.`
      : act === 'replace'
        ? `${v} > root ${h[0]}: pop ${h[0]}, push ${v}.`
        : `${v} <= root ${h[0]}: it cannot be in the top ${k}; skip it.`;
  const step = mk({
    at,
    context: `${ctx} Heap (min at the root): ${h.length ? L(h) : 'empty'}; k = ${k}.`,
    before: [hpic(h, h.length ? { 0: 'y' } : {}), chips('incoming', [v])],
    after: [hpic(nh, act === 'skip' ? { 0: 'y' } : Object.fromEntries(nh.map((x, i) => [i, x === v ? 'g' : undefined]))), act === 'skip' ? note(`${v} skipped.`) : chips('incoming', ['—']), ...(report ? [chips('returns', [full ? nh[0] : '—'])] : [])],
    afterContext: `Heap ${L(nh)}${report && full ? `; the kth largest is the root ${nh[0]}` : ''}.`,
    right: { text: right + (report && full ? ` Return the root ${nh[0]}.` : ''), result: res(nh) },
    wrong,
    explain: 'The min-heap holds the k largest so far; its root is the smallest of them, which is the kth largest.',
  });
  return { step, h: nh };
}

export const kthLargestStream: Problem<{ k: number; nums: number[]; adds: number[] }, number[]> = {
  id: 'kth-stream',
  pattern: 'heap',
  title: 'Kth largest element in a stream',
  level: 'Easy',
  summary: 'A min-heap of size k.',
  takeaway: 'Keep only the k largest values in a min-heap. A new value smaller than the root cannot be in the top k; a bigger one replaces the root. The root is always the kth largest.',
  defaultInput: '3 ; [5, 1, 7] ; [4, 9, 2, 8]',
  secondInput: '1 ; [] ; [6, 3, 8]',
  custom: true,
  inputHint: 'k ; [starting numbers] ; [numbers to add], at most 9 numbers in all from -50 to 50; the start has at least k - 1 numbers. Example: 2 ; [4, 1] ; [6, 3]',
  parse(t) {
    const parts = splitParts(t, 3, 'k ; [start] ; [adds]   e.g. 2 ; [4, 1] ; [6, 3]');
    if (!parts.ok) return parts;
    const k = parseInt1(parts.value[0], 'k', 1, 7);
    if (!k.ok) return k;
    const nums = parseIntList(parts.value[1], { minLen: 0, maxLen: 8, min: -50, max: 50 });
    if (!nums.ok) return nums;
    const adds = parseIntList(parts.value[2], { minLen: 1, maxLen: 8, min: -50, max: 50 });
    if (!adds.ok) return adds;
    if (nums.value.length + adds.value.length > 9) return { ok: false, error: 'Use at most 9 numbers in all, so the trace stays small.' };
    if (nums.value.length < k.value - 1) return { ok: false, error: `Start with at least k - 1 = ${k.value - 1} numbers, so every add has a kth largest.` };
    return { ok: true, value: { k: k.value, nums: nums.value, adds: adds.value } };
  },
  trace({ k, nums, adds }) {
    const steps: Step[] = [];
    let h: number[] = [];
    const out: number[] = [];
    nums.forEach((v, i) => {
      const s = kthStep(h, v, k, `Constructor: start value ${i + 1} of ${nums.length} is ${v}.`, false, `start ${v}`);
      steps.push(s.step);
      h = s.h;
    });
    adds.forEach((v) => {
      const s = kthStep(h, v, k, `add(${v}).`, true, `add ${v}`);
      steps.push(s.step);
      h = s.h;
      out.push(h[0]);
    });
    return { steps, result: out };
  },
  solve({ k, nums, adds }) {
    const all = [...nums];
    return adds.map((v) => {
      all.push(v);
      return [...all].sort((a, b) => b - a)[k - 1];
    });
  },
  hint: 'You only ever report one value: the kth largest. Which k values do you need to remember?',
  java: `class KthLargest {
    private final PriorityQueue<Integer> heap = new PriorityQueue<>();
    private final int k;
    KthLargest(int k, int[] nums) {
        this.k = k;
        for (int x : nums) add(x);
    }
    int add(int val) {
        heap.offer(val);
        if (heap.size() > k) heap.poll();
        return heap.peek();
    }
}`,
  bug: {
    code: `int add(int val) {
    heap.offer(val);
    return heap.peek();
}`,
    question: 'With k = 3, start [5, 1, 7], what does add(4) return?',
    correct: '1: the heap keeps every value, so the root is the overall smallest. The answer is 4.',
    wrong: ['4, which is right.', '7.', '5.'],
    explain: 'Trim the heap back to k (poll when size > k) so the root is the kth largest.',
  },
  why: {
    question: 'Why a min-heap and not a max-heap?',
    correct: 'The value to drop or report is the smallest of the top k, and a min-heap puts exactly that at the root.',
    wrong: ['A max-heap cannot hold duplicates.', 'A min-heap sorts the whole stream.', 'Java has no max-heap.'],
    explain: 'Size k keeps each add at O(log k).',
  },
  pseudo: {
    decisions: [
      { label: 'keep a min-heap of the k largest', any: [/(min.?heap|priority queue|priorityqueue)/] },
      { label: 'pop when the heap grows past k', any: [/(size|more than|bigger than|exceeds|over|>)\s*k/, /(pop|poll|remove).{0,40}(smallest|root|min|top)/] },
      { label: 'the root is the answer', any: [/(root|top|peek|smallest).{0,40}(answer|kth|return)/, /(return|answer).{0,30}(root|top|peek)/] },
    ],
  },
  javaCheck: {
    must: [must(/size\s*\(\s*\)\s*>\s*k|size\s*\(\s*\)\s*>=\s*k|size\s*\(\s*\)\s*<\s*k/, 'Keep the heap at size k: poll when it grows past k.'), must(/\.\s*(poll|remove)\s*\(/, 'Drop the smallest when the heap is too big.')],
  },
};

// ---------------------------------------------------------------- Last stone weight

export const lastStone: Problem<number[], number> = {
  id: 'last-stone',
  pattern: 'heap',
  title: 'Last stone weight',
  level: 'Easy',
  summary: 'Smash the two heaviest.',
  takeaway: 'Put every stone in a max-heap. Pop the two heaviest y >= x; if they differ, push back y - x. Stop when at most one stone is left; its weight (or 0) is the answer.',
  defaultInput: '[6, 3, 9, 4, 1]',
  secondInput: '[5, 5]',
  custom: true,
  inputHint: '1 to 8 stone weights from 1 to 30. Example: [3, 7, 2]',
  parse: (t) => parseIntList(t, { minLen: 1, maxLen: 8, min: 1, max: 30 }),
  trace(stones) {
    const steps: Step[] = [];
    let h = stones.reduce<number[]>((a, v) => hpush(a, v, maxUp), []);
    while (h.length > 1) {
      const y = h[0];
      const h1 = hpop(h, maxUp);
      const x = h1[0];
      const h2 = hpop(h1, maxUp);
      const nh = y > x ? hpush(h2, y - x, maxUp) : h2;
      const sorted = [...h].sort((a, b) => a - b);
      const res = (a: number[]) => `heap ${L(a)}`;
      const wrong = [
        ...(h.length > 2 && sorted[0] + sorted[1] !== x + y ? (() => {
          const a = sorted[0], b = sorted[1];
          let w = [...h];
          const rm = (v: number) => { const i = w.indexOf(v); w.splice(i, 1); };
          rm(a); rm(b);
          w = w.reduce<number[]>((acc, v) => hpush(acc, v, maxUp), []);
          if (b > a) w = hpush(w, b - a, maxUp);
          return [{ text: `Smash the two lightest, ${a} and ${b}.`, result: res(w) + ' (lightest pair)' }];
        })() : []),
        { text: `Push back ${y} + ${x} = ${y + x}.`, result: res(hpush(h2, y + x, maxUp)) + ' (added, not smashed)' },
        ...(y === x ? [{ text: 'Push back a stone of weight 0.', result: res(hpush(h2, 0, maxUp)) + ' (a 0 stone left in)' }] : [{ text: `Drop both stones; push nothing.`, result: res(h2) + ` (lost ${y - x})` }]),
        ...(y > x ? [{ text: `Push back ${y} (the heavier stone survives whole).`, result: res(hpush(h2, y, maxUp)) + ' (not reduced)' }] : []),
      ];
      steps.push(
        mk({
          at: `smash ${y} and ${x}`,
          context: `Stones in the max-heap: ${L(h)}.`,
          before: [hpic(h, { 0: 'y', ...(h[1] === x ? { 1: 'y' } : h[2] === x ? { 2: 'y' } : {}) }), chips('stones left', [h.length])],
          after: [hpic(nh, y > x ? Object.fromEntries(nh.map((v, i) => [i, v === y - x ? 'g' : undefined])) : {}), y > x ? chips('pushed back', [y - x]) : note(`${y} and ${x} destroy each other.`), chips('stones left', [nh.length])],
          afterContext: `Heap ${nh.length ? L(nh) : 'empty'} after smashing ${y} and ${x}.`,
          right: { text: y > x ? `Pop ${y} and ${x}; push back ${y} - ${x} = ${y - x}.` : `Pop ${y} and ${x}; equal, so both are gone.`, result: res(nh) },
          wrong,
          explain: 'The heaviest two are always at the top of a max-heap; only their difference survives.',
        })
      );
      h = nh;
    }
    return { steps, result: h.length ? h[0] : 0 };
  },
  solve(stones) {
    const a = [...stones];
    while (a.length > 1) {
      a.sort((p, q) => q - p);
      const [y, x] = a.splice(0, 2);
      if (y !== x) a.push(y - x);
    }
    return a[0] ?? 0;
  },
  hint: 'Each turn needs the two heaviest stones. Which structure hands you the largest quickly, again and again?',
  java: `int lastStoneWeight(int[] stones) {
    PriorityQueue<Integer> heap = new PriorityQueue<>(Collections.reverseOrder());
    for (int s : stones) heap.offer(s);
    while (heap.size() > 1) {
        int y = heap.poll();
        int x = heap.poll();
        if (y != x) heap.offer(y - x);
    }
    return heap.isEmpty() ? 0 : heap.peek();
}`,
  bug: {
    code: `int lastStoneWeight(int[] stones) {
    PriorityQueue<Integer> heap = new PriorityQueue<>();
    for (int s : stones) heap.offer(s);
    while (heap.size() > 1) {
        int y = heap.poll();
        int x = heap.poll();
        if (y != x) heap.offer(Math.abs(y - x));
    }
    return heap.isEmpty() ? 0 : heap.peek();
}`,
    question: 'What does this return for [2, 7, 4]?',
    correct: '5: it smashes the two lightest (2 and 4 → 2, then 2 and 7 → 5). The heaviest-first answer is 1.',
    wrong: ['1, which is right.', '3.', '0.'],
    explain: 'A default PriorityQueue is a min-heap; use Collections.reverseOrder() to get the heaviest first.',
  },
  why: {
    question: 'Why a heap instead of sorting once?',
    correct: 'The pushed-back stone can land anywhere in the order; a heap re-finds the two heaviest in O(log n) each turn.',
    wrong: ['Sorting would lose duplicates.', 'A heap returns stones in input order.', 'Sorting is not allowed on arrays.'],
    explain: 'Sorting once goes stale after the first smash.',
  },
  pseudo: {
    decisions: [
      { label: 'put the stones in a max-heap', any: [/(max.?heap|priority queue|priorityqueue|heaviest first)/] },
      { label: 'take the two heaviest', any: [/(two|2).{0,30}(heaviest|largest|biggest|max)/, /(heaviest|largest|biggest).{0,30}(two|2|pair)/] },
      { label: 'push back the difference', any: [/(push|put|add|insert|offer).{0,40}(difference|y\s*-\s*x|minus|subtract)/, /(difference|y\s*-\s*x).{0,40}(back|push|heap)/] },
    ],
  },
  javaCheck: {
    must: [must(/reverseOrder|\(\s*\w+\s*,\s*\w+\s*\)\s*->\s*\w+\s*-\s*\w+|Comparator/, 'Use a max-heap (Collections.reverseOrder()).')],
  },
};

// ---------------------------------------------------------------- K closest points to origin

type Pt = [number, number];
const d2 = (p: Pt) => p[0] * p[0] + p[1] * p[1];
const P = (p: Pt) => `(${p[0]}, ${p[1]})`;
const farUp: Up<Pt> = (a, b) => d2(a) > d2(b);
const byDist = (a: Pt[]) => [...a].sort((p, q) => d2(p) - d2(q));
const ptsText = (a: Pt[]) => `[${byDist(a).map(P).join(', ')}]`;

export const kClosest: Problem<{ pts: Pt[]; k: number }, string> = {
  id: 'k-closest',
  pattern: 'heap',
  title: 'K closest points to origin',
  level: 'Medium',
  summary: 'A max-heap of size k by distance.',
  takeaway: 'Keep the k closest points seen so far in a max-heap keyed by squared distance. The root is the farthest of them: a new point closer than the root replaces it; anything else is skipped.',
  defaultInput: '[[2, 1], [-1, 3], [0, -2], [3, 3]] ; 2',
  secondInput: '[[4, 0], [1, -1]] ; 1',
  custom: true,
  inputHint: '[[x, y], ...] ; k with 1 to 7 points, coordinates from -9 to 9, all at different distances, and k from 1 to the count. Example: [[1, 2], [3, 0]] ; 1',
  parse(t) {
    const parts = splitParts(t, 2, '[[x, y], ...] ; k   e.g. [[1, 2], [3, 0]] ; 1');
    if (!parts.ok) return parts;
    const body = parts.value[0].trim();
    if (!/^\[\s*(\[\s*-?\d+\s*,\s*-?\d+\s*\]\s*,?\s*)+\]$/.test(body)) return { ok: false, error: 'Write points like [[1, 2], [3, 0]].' };
    const pts = [...body.matchAll(/\[\s*(-?\d+)\s*,\s*(-?\d+)\s*\]/g)].map((m) => [Number(m[1]), Number(m[2])] as Pt);
    if (pts.length > 7) return { ok: false, error: 'Use at most 7 points, so the trace stays small.' };
    if (pts.some((p) => Math.abs(p[0]) > 9 || Math.abs(p[1]) > 9)) return { ok: false, error: 'Keep coordinates from -9 to 9.' };
    if (new Set(pts.map(d2)).size !== pts.length) return { ok: false, error: 'Give every point a different distance from the origin, so the answer is unique.' };
    const k = parseInt1(parts.value[1], 'k', 1, pts.length);
    if (!k.ok) return { ok: false, error: `k must be between 1 and ${pts.length} (the number of points).` };
    return { ok: true, value: { pts, k: k.value } };
  },
  trace({ pts, k }) {
    const steps: Step[] = [];
    let h: Pt[] = [];
    const lab = (a: Pt[]) => a.map((p) => `${P(p)} d²=${d2(p)}`);
    const res = (a: Pt[]) => `keeps ${ptsText(a)}`;
    for (const p of pts) {
      const d = d2(p);
      const act = h.length < k ? 'push' : d < d2(h[0]) ? 'replace' : 'skip';
      const nh = act === 'push' ? hpush(h, p, farUp) : act === 'replace' ? hpush(hpop(h, farUp), p, farUp) : h;
      const nearest = h.length ? byDist(h)[0] : null;
      const wrong = [
        ...(act !== 'push' ? [{ text: `Push ${P(p)} and keep all ${h.length + 1}.`, result: res([...h, p]) + ' (more than k)' }] : []),
        ...(act === 'skip' ? [{ text: `Replace the root ${P(h[0])} with ${P(p)}.`, result: res([...h.slice(1), p]) + ' (kept a farther point)' }] : []),
        ...(act === 'replace' && nearest && k > 1 ? [{ text: `Replace the nearest point ${P(nearest)} with ${P(p)}.`, result: res([...h.filter((q) => q !== nearest), p]) + ' (dropped the wrong one)' }] : []),
        ...(act === 'replace' ? [{ text: `Skip ${P(p)}.`, result: res(h) + ' (missed a closer point)' }] : []),
        ...(act === 'push' && h.length ? [{ text: `Skip ${P(p)}: it is farther than the root.`, result: res(h) + ' (heap not full yet)' }] : []),
      ];
      steps.push(
        mk({
          at: `point ${P(p)}`,
          context: `Next point ${P(p)} with d² = ${d}. Heap (farthest at the root): ${h.length ? lab(h).join(', ') : 'empty'}; k = ${k}.`,
          before: [hpic(lab(h), h.length ? { 0: 'y' } : {}), chips('incoming', [`${P(p)} d²=${d}`])],
          after: [hpic(lab(nh), act === 'skip' ? { 0: 'y' } : Object.fromEntries(nh.map((q, i) => [i, q === p ? 'g' : undefined]))), act === 'skip' ? note(`${P(p)} skipped.`) : chips('incoming', ['—'])],
          afterContext: `Heap holds ${ptsText(nh)}.`,
          right: {
            text: act === 'push' ? `Fewer than k = ${k} points: push ${P(p)}.` : act === 'replace' ? `d² ${d} < root ${d2(h[0])}: pop ${P(h[0])}, push ${P(p)}.` : `d² ${d} >= root ${d2(h[0])}: skip ${P(p)}.`,
            result: res(nh),
          },
          wrong,
          explain: 'The root is the farthest of the k closest so far, so it is the one a closer point should push out.',
        })
      );
      h = nh;
    }
    return { steps, result: ptsText(h) };
  },
  solve: ({ pts, k }) => ptsText(byDist(pts).slice(0, k)),
  hint: 'Among the k points you keep, which one is first to be pushed out by a closer point?',
  java: `int[][] kClosest(int[][] points, int k) {
    PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> dist(b) - dist(a));
    for (int[] p : points) {
        heap.offer(p);
        if (heap.size() > k) heap.poll();
    }
    return heap.toArray(new int[0][]);
}
int dist(int[] p) {
    return p[0] * p[0] + p[1] * p[1];
}`,
  bug: {
    code: `PriorityQueue<int[]> heap = new PriorityQueue<>((a, b) -> dist(a) - dist(b));
for (int[] p : points) {
    heap.offer(p);
    if (heap.size() > k) heap.poll();
}`,
    question: 'With [[2, 1], [-1, 3], [0, -2], [3, 3]] and k = 2, what does this keep?',
    correct: '(-1, 3) and (3, 3): a min-heap polls the closest point each time, so it keeps the farthest two. The answer is (0, -2) and (2, 1).',
    wrong: ['(0, -2) and (2, 1), which is right.', '(2, 1) and (-1, 3).', 'Only (3, 3).'],
    explain: 'To drop the farthest, the farthest must be at the root: a max-heap by distance.',
  },
  why: {
    question: 'Why compare x² + y² and not the real distance?',
    correct: 'Squaring keeps the order of distances, so the square root is not needed (and stays in whole numbers).',
    wrong: ['Because the square root is often negative.', 'Because x² + y² is the Manhattan distance.', 'Because Java has no square root.'],
    explain: 'Order is all the heap needs.',
  },
  pseudo: {
    decisions: [
      { label: 'max-heap of size k by distance', any: [/(max.?heap|farthest.{0,20}(root|top)|priority queue|priorityqueue)/] },
      { label: 'pop the farthest when over k', any: [/(pop|poll|remove|drop).{0,40}(farthest|largest|biggest|root|top)/, /(size|more than|over|exceeds|>)\s*k/] },
      { label: 'compare squared distance', any: [/(x\s*\*\s*x|x\^?2|x²|squared|square|distance|dist)/] },
    ],
  },
  javaCheck: {
    must: [must(/\(\s*(\w+)\s*,\s*(\w+)\s*\)\s*->\s*\w+\s*\(\s*\2\s*\)\s*-\s*\w+\s*\(\s*\1\s*\)|reverseOrder|\(\s*\w+\s*,\s*(\w+)\s*\)\s*->\s*Integer\s*\.\s*compare\s*\(\s*\w+\s*\(\s*\3/, 'Order the heap farthest-first, e.g. (a, b) -> dist(b) - dist(a).'), must(/size\s*\(\s*\)\s*>\s*k/, 'Poll when the heap holds more than k points.')],
  },
};

// ---------------------------------------------------------------- Kth largest element in an array

export const kthLargestArray: Problem<{ a: number[]; k: number }, number> = {
  id: 'kth-largest',
  pattern: 'heap',
  title: 'Kth largest element in an array',
  level: 'Medium',
  summary: 'A min-heap of size k.',
  takeaway: 'Scan once, keeping the k largest values in a min-heap: push while it holds fewer than k, then replace the root only when a bigger value arrives. At the end the root is the kth largest. O(n log k).',
  defaultInput: '[6, 2, 9, 4, 7, 1] ; 2',
  secondInput: '[3, 8] ; 2',
  custom: true,
  inputHint: '[numbers] ; k with 1 to 8 numbers from -50 to 50 and k from 1 to the length. Example: [3, 1, 4] ; 2',
  parse(t) {
    const parts = splitParts(t, 2, '[numbers] ; k   e.g. [3, 1, 4] ; 2');
    if (!parts.ok) return parts;
    const a = parseIntList(parts.value[0], { minLen: 1, maxLen: 8, min: -50, max: 50 });
    if (!a.ok) return a;
    const k = parseInt1(parts.value[1], 'k', 1, a.value.length);
    if (!k.ok) return { ok: false, error: `k must be between 1 and ${a.value.length} (the list length).` };
    return { ok: true, value: { a: a.value, k: k.value } };
  },
  trace({ a, k }) {
    const steps: Step[] = [];
    let h: number[] = [];
    a.forEach((v, i) => {
      const s = kthStep(h, v, k, `nums[${i}] = ${v}.`, false, `nums[${i}] = ${v}`);
      steps.push(s.step);
      h = s.h;
    });
    return { steps, result: h[0] };
  },
  solve: ({ a, k }) => [...a].sort((x, y) => y - x)[k - 1],
  hint: 'You do not need the whole list sorted. Which k values decide the answer?',
  java: `int findKthLargest(int[] nums, int k) {
    PriorityQueue<Integer> heap = new PriorityQueue<>();
    for (int x : nums) {
        heap.offer(x);
        if (heap.size() > k) heap.poll();
    }
    return heap.peek();
}`,
  bug: {
    code: `int findKthLargest(int[] nums, int k) {
    PriorityQueue<Integer> heap = new PriorityQueue<>(Collections.reverseOrder());
    for (int x : nums) {
        heap.offer(x);
        if (heap.size() > k) heap.poll();
    }
    return heap.peek();
}`,
    question: 'What does this return for [6, 2, 9, 4, 7, 1] with k = 2?',
    correct: '2: a max-heap polls the biggest values, keeping the two smallest (1 and 2). The answer is 7.',
    wrong: ['7, which is right.', '9.', '1.'],
    explain: 'Use a min-heap so the value polled is the smallest of the kept k.',
  },
  why: {
    question: 'Why is a heap of size k better than sorting for large n?',
    correct: 'Each value costs O(log k) instead of O(log n), and memory stays O(k).',
    wrong: ['Sorting gives the wrong answer with duplicates.', 'A heap is O(1) per value.', 'Sorting changes k.'],
    explain: 'When k is small, n log k beats n log n.',
  },
  pseudo: {
    decisions: [
      { label: 'min-heap of the k largest', any: [/(min.?heap|priority queue|priorityqueue)/] },
      { label: 'pop when the heap grows past k', any: [/(size|more than|over|exceeds|>)\s*k/, /(pop|poll|remove).{0,40}(smallest|root|min)/] },
      { label: 'the root is the answer', any: [/(root|top|peek|smallest).{0,40}(answer|kth|return)/, /(return|answer).{0,30}(root|top|peek)/] },
    ],
    reject: [{ re: /^\s*sort\b/, msg: 'Sorting works but is O(n log n); the pattern here is a heap of size k.' }],
  },
  javaCheck: {
    must: [must(/size\s*\(\s*\)\s*>\s*k/, 'Poll when the heap holds more than k values.')],
    mustNot: [must(/reverseOrder/, 'A max-heap would poll the biggest values; use a min-heap.')],
  },
};

// ---------------------------------------------------------------- Task scheduler

export const taskScheduler: Problem<{ tasks: string; n: number }, number> = {
  id: 'task-scheduler',
  pattern: 'heap',
  title: 'Task scheduler',
  level: 'Medium',
  summary: 'Most frequent task sets the frame.',
  takeaway: 'The most frequent task (f times) needs f - 1 gaps of n slots between its runs: (f - 1) × (n + 1) slots plus one last row holding every task tied at f. If there are more tasks than that frame, no idling is needed and the answer is just the task count.',
  defaultInput: 'AABBBC ; 2',
  secondInput: 'ABCD ; 1',
  custom: true,
  inputHint: 'tasks as capital letters ; n, with 1 to 12 tasks and n from 0 to 4. Example: AAB ; 1',
  parse(t) {
    const parts = splitParts(t, 2, 'TASKS ; n   e.g. AAB ; 1');
    if (!parts.ok) return parts;
    const tasks = parts.value[0].trim().replace(/[\s,"[\]]/g, '');
    if (!/^[A-Z]+$/.test(tasks)) return { ok: false, error: 'Write the tasks as capital letters, like AABC.' };
    if (tasks.length > 12) return { ok: false, error: 'Use at most 12 tasks, so the trace stays small.' };
    const n = parseInt1(parts.value[1], 'n', 0, 4);
    if (!n.ok) return n;
    return { ok: true, value: { tasks, n: n.value } };
  },
  trace({ tasks, n }) {
    const steps: Step[] = [];
    const cnt = new Map<string, number>();
    for (const c of tasks) cnt.set(c, (cnt.get(c) ?? 0) + 1);
    const counts = [...cnt].map(([c, k]) => `${c}:${k}`);
    const f = Math.max(...cnt.values());
    const fmin = Math.min(...cnt.values());
    const tops = [...cnt].filter(([, k]) => k === f).map(([c]) => c);
    const m = tops.length;
    const frame = (f - 1) * (n + 1) + m;
    const ans = Math.max(frame, tasks.length);
    const tbl = table(['task', 'count'], [...cnt].map(([c, k]) => [c, String(k)]), 'counts');
    const frameGrid = (): PictureBlock => {
      const rows: string[][] = [];
      for (let r = 0; r < f; r++) rows.push(Array.from({ length: Math.max(n + 1, m) }, (_, c) => (c < m ? tops[c] : r < f - 1 && c <= n ? '·' : '')));
      return { kind: 'grid', cells: rows };
    };
    steps.push(
      mk({
        at: 'count',
        context: `Tasks ${tasks}, cooldown n = ${n}. Nothing counted yet.`,
        before: [chips('tasks', tasks.split(''))],
        after: [chips('tasks', tasks.split('')), tbl],
        afterContext: `Counts ${counts.join(', ')}.`,
        right: { text: `Count each task: ${counts.join(', ')}.`, result: `counts ${counts.join(', ')}` },
        wrong: [
          { text: `Count the distinct tasks: ${cnt.size}.`, result: `${cnt.size} kinds (counts lost)` },
          ...(cnt.size > 1 ? [{ text: 'Sort the tasks and schedule them in order.', result: `order ${[...tasks].sort().join('')} (no counts)` }] : []),
          { text: `Count only the first task, ${tasks[0]}: ${cnt.get(tasks[0])}.`, result: `counts ${tasks[0]}:${cnt.get(tasks[0])} (others ignored)` },
        ],
        explain: 'Only how often each task appears matters, not which letter it is.',
      })
    );
    steps.push(
      mk({
        at: 'most frequent',
        context: `Counts ${counts.join(', ')}; cooldown ${n}.`,
        before: [tbl],
        after: [tbl, chips('f (most runs)', [f]), note(`${f} runs need ${f - 1} gap${f - 1 === 1 ? '' : 's'} of ${n} slot${n === 1 ? '' : 's'}.`)],
        afterContext: `f = ${f}: ${f - 1} full frame${f - 1 === 1 ? '' : 's'} of ${n + 1} slots, then one last row.`,
        right: { text: `The largest count is f = ${f}: it needs ${f - 1} frame${f - 1 === 1 ? '' : 's'} of n + 1 = ${n + 1} slots.`, result: `f ${f}` },
        wrong: [
          ...(fmin !== f ? [{ text: `Use the smallest count, ${fmin}.`, result: `f ${fmin} (least frequent)` }] : []),
          ...(tasks.length !== f ? [{ text: `Use the number of tasks, ${tasks.length}.`, result: `f ${tasks.length} (total, not a count)` }] : []),
          ...(n > 0 && n !== f ? [{ text: `Use the cooldown, ${n}.`, result: `f ${n} (cooldown, not a count)` }] : []),
        ],
        explain: 'The most frequent task is the one that forces gaps: its runs must be n apart.',
      })
    );
    steps.push(
      mk({
        at: 'ties',
        context: `f = ${f}. Which tasks also appear ${f} times?`,
        before: [tbl, chips('f', [f])],
        after: [tbl, chips(`tasks with ${f} runs`, tops), frameGrid()],
        afterContext: `${m} task${m === 1 ? '' : 's'} (${tops.join(', ')}) fill the last row.`,
        right: { text: `${m} task${m === 1 ? '' : 's'} (${tops.join(', ')}) appear${m === 1 ? 's' : ''} ${f} times; all of them go in the last row.`, result: `last row ${m}` },
        wrong: [
          ...(m > 1 ? [{ text: `Only ${tops[0]}: the last row holds 1.`, result: 'last row 1 (ties ignored)' }] : []),
          ...(cnt.size !== m ? [{ text: `Every task kind: the last row holds ${cnt.size}.`, result: `last row ${cnt.size} (all kinds)` }] : []),
          { text: 'The last row is always empty.', result: 'last row 0' },
        ],
        explain: 'Tasks tied with the maximum still have one run left after the last full frame.',
      })
    );
    steps.push(
      mk({
        at: 'answer',
        context: `Frame (f - 1) × (n + 1) + ${m} = ${f - 1} × ${n + 1} + ${m} = ${frame}; there are ${tasks.length} tasks.`,
        before: [frameGrid(), chips('frame slots', [frame]), chips('tasks', [tasks.length])],
        after: [frameGrid(), chips('answer', [ans]), note(frame >= tasks.length ? 'The frame has room for every task; the dots are idle slots or other tasks.' : 'More tasks than frame slots: no idling at all.')],
        afterContext: `Answer: ${ans} time units.`,
        right: { text: `Answer max(${frame}, ${tasks.length}) = ${ans}.`, result: `answer ${ans}` },
        wrong: [
          ...(frame !== ans ? [{ text: `Answer the frame size, ${frame}.`, result: `answer ${frame} (too few slots)` }] : []),
          ...(tasks.length !== ans ? [{ text: `Answer the task count, ${tasks.length}.`, result: `answer ${tasks.length} (idles ignored)` }] : []),
          ...(f * (n + 1) !== ans ? [{ text: `Answer f × (n + 1) = ${f * (n + 1)}.`, result: `answer ${f * (n + 1)} (counts a full last frame)` }] : []),
          { text: `Answer ${frame + tasks.length}.`, result: `answer ${frame + tasks.length} (added both)` },
        ],
        explain: 'The frame is a lower bound when tasks are scarce; with many tasks the gaps fill up and the count wins.',
      })
    );
    return { steps, result: ans };
  },
  solve({ tasks, n }) {
    const left = new Map<string, number>();
    for (const c of tasks) left.set(c, (left.get(c) ?? 0) + 1);
    const ready = new Map<string, number>();
    let time = 0;
    let remaining = tasks.length;
    while (remaining) {
      let pick: string | null = null;
      for (const [c, k] of left) if (k > 0 && (ready.get(c) ?? 0) <= time && (pick === null || k > left.get(pick)!)) pick = c;
      if (pick) {
        left.set(pick, left.get(pick)! - 1);
        ready.set(pick, time + n + 1);
        remaining--;
      }
      time++;
    }
    return time;
  },
  hint: 'Lay out the most frequent task first, with n slots after each run. How many slots does that frame have?',
  java: `int leastInterval(char[] tasks, int n) {
    int[] count = new int[26];
    for (char t : tasks) count[t - 'A']++;
    int f = 0;
    for (int c : count) f = Math.max(f, c);
    int m = 0;
    for (int c : count) if (c == f) m++;
    int frame = (f - 1) * (n + 1) + m;
    return Math.max(frame, tasks.length);
}`,
  bug: {
    code: `int leastInterval(char[] tasks, int n) {
    int[] count = new int[26];
    for (char t : tasks) count[t - 'A']++;
    int f = 0;
    for (int c : count) f = Math.max(f, c);
    int m = 0;
    for (int c : count) if (c == f) m++;
    return (f - 1) * (n + 1) + m;
}`,
    question: 'What does this return for AABBCC with n = 1?',
    correct: '5: the frame is (2 - 1) × 2 + 3 = 5 slots, but 6 tasks need 6 units. The answer is 6.',
    wrong: ['6, which is right.', '4.', '8.'],
    explain: 'When tasks outnumber the frame, the answer is the task count: take max(frame, tasks.length).',
  },
  why: {
    question: 'Why does only the most frequent task decide the idle time?',
    correct: 'Its runs must be n + 1 apart, so it fixes the frame; every other task fits into the gaps between its runs.',
    wrong: ['Because tasks must run in alphabetical order.', 'Because the least frequent task runs last.', 'Because n is always 2.'],
    explain: 'If the gaps overflow, there is no idle time at all.',
  },
  pseudo: {
    decisions: [
      { label: 'count each task', any: [/(count|frequenc|tally)/] },
      { label: 'use the most frequent count to size the frame', any: [/(most frequent|max(imum)? (count|frequency)|highest (count|frequency)|largest count)/] },
      { label: 'answer is max(frame, number of tasks)', any: [/max.{0,40}(length|tasks|total|count)/, /(at least|never less than).{0,30}(tasks|length)/] },
    ],
  },
  javaCheck: {
    must: [must(/Math\s*\.\s*max\s*\([^;]*\.\s*length|Math\s*\.\s*max\s*\([^;]*size\s*\(/, 'Return max(frame, number of tasks).')],
  },
};

// ---------------------------------------------------------------- Design twitter

type TwOp = { op: 'post'; u: number; t: number } | { op: 'follow' | 'unfollow'; a: number; b: number } | { op: 'feed'; u: number };

function parseTwitter(text: string): Parsed<TwOp[]> {
  const parts = text.split(',').map((x) => x.trim()).filter(Boolean);
  if (!parts.length) return { ok: false, error: 'Write operations like: post 1 5, follow 1 2, feed 1' };
  if (parts.length > 8) return { ok: false, error: 'Use at most 8 operations, so the trace stays small.' };
  const ops: TwOp[] = [];
  const ids = new Set<number>();
  for (const p of parts) {
    let m = /^post\s+(\d)\s+(\d{1,2})$/i.exec(p);
    if (m) {
      const t = Number(m[2]);
      if (Number(m[1]) < 1 || t < 1) return { ok: false, error: 'Users are 1 to 9 and tweet ids 1 to 99.' };
      if (ids.has(t)) return { ok: false, error: `Tweet id ${t} is used twice; give each tweet its own id.` };
      ids.add(t);
      ops.push({ op: 'post', u: Number(m[1]), t });
      continue;
    }
    m = /^(follow|unfollow)\s+(\d)\s+(\d)$/i.exec(p);
    if (m) {
      if (m[2] === m[3]) return { ok: false, error: 'A user cannot follow or unfollow themselves.' };
      if (m[2] === '0' || m[3] === '0') return { ok: false, error: 'Users are 1 to 9.' };
      ops.push({ op: m[1].toLowerCase() as 'follow' | 'unfollow', a: Number(m[2]), b: Number(m[3]) });
      continue;
    }
    m = /^feed\s+(\d)$/i.exec(p);
    if (m) {
      if (m[1] === '0') return { ok: false, error: 'Users are 1 to 9.' };
      ops.push({ op: 'feed', u: Number(m[1]) });
      continue;
    }
    return { ok: false, error: `Could not read "${p}". Use post U T, follow A B, unfollow A B, or feed U.` };
  }
  if (!ops.some((o) => o.op === 'feed')) return { ok: false, error: 'Add at least one feed U, so there is something to return.' };
  return { ok: true, value: ops };
}

export const designTwitter: Problem<TwOp[], number[][]> = {
  id: 'design-twitter',
  pattern: 'heap',
  title: 'Design twitter',
  level: 'Medium',
  summary: 'Merge the latest tweets with a heap.',
  takeaway: 'Store each user\'s tweets newest-last with a global time. For a feed, put the newest tweet of the user and of everyone they follow into a max-heap by time; pop the newest, push that author\'s next older tweet, and stop after 10.',
  defaultInput: 'post 1 5, post 2 8, follow 1 2, post 1 3, feed 1, unfollow 1 2, feed 1',
  secondInput: 'post 3 7, feed 3',
  custom: true,
  inputHint: 'Up to 8 operations, comma separated: post U T, follow A B, unfollow A B, feed U (users 1 to 9, distinct tweet ids 1 to 99). Example: post 1 4, post 2 6, follow 1 2, feed 1',
  parse: parseTwitter,
  trace(ops) {
    const steps: Step[] = [];
    const tweets = new Map<number, { t: number; time: number }[]>();
    const follows = new Map<number, Set<number>>();
    const feeds: number[][] = [];
    let time = 0;
    const users = () => [...new Set([...tweets.keys(), ...follows.keys()])].sort((a, b) => a - b);
    const tbl = () =>
      table(
        ['user', 'follows', 'tweets (old → new)'],
        users().map((u) => [String(u), [...(follows.get(u) ?? [])].join(', ') || '—', (tweets.get(u) ?? []).map((x) => `${x.t}@${x.time}`).join(', ') || '—']),
        'users'
      );
    const pick = (srcs: Set<number>) =>
      [...srcs].flatMap((s) => tweets.get(s) ?? []).sort((a, b) => b.time - a.time).slice(0, 10).map((x) => x.t);
    for (const o of ops) {
      const before = [users().length ? tbl() : note('No users yet.')];
      if (o.op === 'post') {
        time++;
        const list = tweets.get(o.u) ?? [];
        tweets.set(o.u, [...list, { t: o.t, time }]);
        steps.push(
          mk({
            at: `post ${o.u} ${o.t}`,
            context: `User ${o.u} posts tweet ${o.t}; the clock is at ${time - 1}.`,
            before,
            after: [tbl()],
            afterContext: `Tweet ${o.t} stored for user ${o.u} at time ${time}.`,
            right: { text: `Append ${o.t}@${time} to user ${o.u}'s own list.`, result: `user ${o.u} tweets end with ${o.t}@${time}` },
            wrong: [{ text: `Copy ${o.t} into every follower's feed now.`, result: `followers' feeds get ${o.t} (fan-out on write)` }],
            explain: 'Posting is O(1): the feed is built when it is read.',
            key: false,
          })
        );
      } else if (o.op !== 'feed') {
        const s = new Set(follows.get(o.a) ?? []);
        if (o.op === 'follow') s.add(o.b);
        else s.delete(o.b);
        follows.set(o.a, s);
        steps.push(
          mk({
            at: `${o.op} ${o.a} ${o.b}`,
            context: `User ${o.a} ${o.op}s user ${o.b}.`,
            before,
            after: [tbl()],
            afterContext: `User ${o.a} now follows ${[...s].join(', ') || 'nobody'}.`,
            right: { text: o.op === 'follow' ? `Add ${o.b} to user ${o.a}'s follow set.` : `Remove ${o.b} from user ${o.a}'s follow set.`, result: `user ${o.a} follows {${[...s].join(', ')}}` },
            wrong: [{ text: o.op === 'follow' ? `Add ${o.a} to user ${o.b}'s follow set.` : `Delete user ${o.b}'s tweets.`, result: o.op === 'follow' ? `user ${o.b} follows ${o.a} (backwards)` : `user ${o.b} has no tweets (data lost)` }],
            explain: 'Following only changes whose tweets a feed reads.',
            key: false,
          })
        );
      } else {
        const srcs = new Set([o.u, ...(follows.get(o.u) ?? [])]);
        const feed = pick(srcs);
        const own = pick(new Set([o.u]));
        const everyone = pick(new Set(tweets.keys()));
        const heads = [...srcs].map((s) => (tweets.get(s) ?? []).slice(-1)[0]).filter(Boolean).reduce<{ t: number; time: number }[]>((h, x) => hpush(h, x, (a, b) => a.time > b.time), []);
        const F = (a: number[]) => `feed [${a.join(', ')}]`;
        steps.push(
          mk({
            at: `feed ${o.u}`,
            context: `getNewsFeed(${o.u}): sources are user ${o.u}${srcs.size > 1 ? ` and ${[...srcs].filter((s) => s !== o.u).join(', ')}` : ''}.`,
            before: [...before, hpic(heads.map((x) => `${x.t}@${x.time}`), heads.length ? { 0: 'y' } : {})],
            after: [tbl(), chips(`feed ${o.u} (newest first)`, feed.length ? feed : ['(empty)'])],
            afterContext: `Feed for ${o.u}: ${feed.length ? feed.join(', ') : 'empty'}.`,
            right: { text: 'Heap the newest tweet of each source by time; pop the newest, push that author\'s next older one; up to 10.', result: F(feed) },
            wrong: [
              ...(own.join() !== feed.join() ? [{ text: `Only user ${o.u}'s own tweets.`, result: F(own) + ' (followees missed)' }] : []),
              ...(feed.length > 1 ? [{ text: 'Same tweets, oldest first.', result: F([...feed].reverse()) + ' (wrong order)' }] : []),
              ...(everyone.join() !== feed.join() ? [{ text: 'Every user\'s tweets, newest first.', result: F(everyone) + ' (not followed)' }] : []),
              ...([...feed].sort((a, b) => b - a).join() !== feed.join() ? [{ text: 'Same tweets, biggest id first.', result: F([...feed].sort((a, b) => b - a)) + ' (by id, not time)' }] : []),
            ],
            explain: 'Recency is the post time, not the tweet id; the heap merges the per-user lists newest first.',
          })
        );
        feeds.push(feed);
      }
    }
    return { steps, result: feeds };
  },
  solve(ops) {
    const all: { u: number; t: number }[] = [];
    const fol: [number, number][] = [];
    const out: number[][] = [];
    for (const o of ops) {
      if (o.op === 'post') all.push({ u: o.u, t: o.t });
      else if (o.op !== 'feed') {
        if (o.op === 'follow') fol.push([o.a, o.b]);
        else for (let i = fol.length - 1; i >= 0; i--) if (fol[i][0] === o.a && fol[i][1] === o.b) fol.splice(i, 1);
      } else {
        const ok = (u: number) => u === o.u || fol.some(([a, b]) => a === o.u && b === u);
        const res: number[] = [];
        for (let i = all.length - 1; i >= 0 && res.length < 10; i--) if (ok(all[i].u)) res.push(all[i].t);
        out.push(res);
      }
    }
    return out;
  },
  hint: 'Each user\'s tweets are already in time order. How do you merge a few sorted lists, newest first?',
  java: `int time = 0;
Map<Integer, List<int[]>> tweets = new HashMap<>();
Map<Integer, Set<Integer>> follows = new HashMap<>();
void postTweet(int u, int t) {
    tweets.computeIfAbsent(u, x -> new ArrayList<>()).add(new int[]{time++, t});
}
void follow(int a, int b) {
    if (a != b) follows.computeIfAbsent(a, x -> new HashSet<>()).add(b);
}
void unfollow(int a, int b) {
    follows.getOrDefault(a, new HashSet<>()).remove(b);
}
List<Integer> getNewsFeed(int u) {
    PriorityQueue<int[]> heap = new PriorityQueue<>((x, y) -> y[0] - x[0]);
    Set<Integer> srcs = new HashSet<>(follows.getOrDefault(u, new HashSet<>()));
    srcs.add(u);
    for (int s : srcs) {
        List<int[]> list = tweets.getOrDefault(s, new ArrayList<>());
        if (!list.isEmpty()) heap.offer(new int[]{list.get(list.size() - 1)[0], list.get(list.size() - 1)[1], s, list.size() - 1});
    }
    List<Integer> feed = new ArrayList<>();
    while (!heap.isEmpty() && feed.size() < 10) {
        int[] top = heap.poll();
        feed.add(top[1]);
        int i = top[3] - 1;
        if (i >= 0) {
            int[] next = tweets.get(top[2]).get(i);
            heap.offer(new int[]{next[0], next[1], top[2], i});
        }
    }
    return feed;
}`,
  bug: {
    code: `List<Integer> getNewsFeed(int u) {
    PriorityQueue<int[]> heap = new PriorityQueue<>((x, y) -> y[0] - x[0]);
    for (int s : follows.getOrDefault(u, new HashSet<>())) {
        List<int[]> list = tweets.getOrDefault(s, new ArrayList<>());
        if (!list.isEmpty()) heap.offer(new int[]{list.get(list.size() - 1)[0], list.get(list.size() - 1)[1], s, list.size() - 1});
    }
    // ... pop up to 10 as before
}`,
    question: 'After post 1 5, post 2 8, follow 1 2, post 1 3, what is feed 1?',
    correct: '[8]: it reads only the followees, so user 1 never sees their own tweets 3 and 5. The answer is [3, 8, 5].',
    wrong: ['[3, 8, 5], which is right.', '[5, 8, 3].', '[8, 5, 3].'],
    explain: 'The feed includes the user\'s own tweets: add u to the sources.',
  },
  why: {
    question: 'Why a heap instead of collecting every tweet and sorting?',
    correct: 'Only the 10 newest are needed: the heap holds one head per source and stops after 10 pops, instead of sorting everything.',
    wrong: ['Sorting loses tweets with the same id.', 'A heap keeps tweets in id order.', 'Sorting cannot handle unfollow.'],
    explain: 'It is the merge-k-sorted-lists idea, cut off at 10.',
  },
  pseudo: {
    decisions: [
      { label: 'store tweets per user with a time', any: [/(time|timestamp|clock|counter|order)/] },
      { label: 'merge the sources with a max-heap by time', any: [/(heap|priority queue|priorityqueue)/] },
      { label: 'include the user and everyone they follow, up to 10', any: [/(follow|followee).{0,60}(own|self|user|10|ten)/, /(own|self|user).{0,60}(follow|followee)/] },
    ],
  },
  javaCheck: {
    must: [must(/\.\s*add\s*\(\s*u\s*\)|\w+\s*\.\s*add\s*\(\s*\w+\s*\)\s*;[\s\S]*PriorityQueue|PriorityQueue[\s\S]*\.\s*add\s*\(\s*u\s*\)/, 'Include the user\'s own tweets (add u to the sources).'), must(/PriorityQueue/, 'Merge the newest tweets with a heap.')],
  },
};

// ---------------------------------------------------------------- Find median from data stream

export const findMedian: Problem<number[], number[]> = {
  id: 'find-median',
  pattern: 'heap',
  title: 'Find median from data stream',
  level: 'Hard',
  summary: 'Two heaps, balanced.',
  takeaway: 'Keep the smaller half in a max-heap (low) and the bigger half in a min-heap (high). Add to low if the value is <= low\'s top, else to high; then move one top across so low has the same size as high or one more. The median is low\'s top, or the average of both tops.',
  defaultInput: '[6, 2, 9, 4]',
  secondInput: '[7, 4]',
  custom: true,
  inputHint: '1 to 8 numbers from -50 to 50, added one at a time. Example: [3, 8, 1]',
  parse: (t) => parseIntList(t, { minLen: 1, maxLen: 8, min: -50, max: 50 }),
  trace(a) {
    const steps: Step[] = [];
    let low: number[] = [];
    let high: number[] = [];
    const out: number[] = [];
    const med = (lo: number[], hi: number[]) => (lo.length > hi.length ? lo[0] : (lo[0] + hi[0]) / 2);
    const res = (lo: number[], hi: number[], m: number | string) => `low ${L(lo)} | high ${L(hi)} | median ${m}`;
    for (const v of a) {
      const toLow = !low.length || v <= low[0];
      let lo = toLow ? hpush(low, v, maxUp) : low;
      let hi = toLow ? high : hpush(high, v, minUp);
      const rawLo = lo;
      const rawHi = hi;
      let moved = '';
      if (lo.length > hi.length + 1) {
        moved = `move ${lo[0]} from low to high`;
        hi = hpush(hi, lo[0], minUp);
        lo = hpop(lo, maxUp);
      } else if (hi.length > lo.length) {
        moved = `move ${hi[0]} from high to low`;
        lo = hpush(lo, hi[0], maxUp);
        hi = hpop(hi, minUp);
      }
      const m = med(lo, hi);
      const otherLo = toLow ? low : hpush(low, v, maxUp);
      const otherHi = toLow ? hpush(high, v, minUp) : high;
      const arrival = a.slice(0, out.length + 1)[Math.floor(out.length / 2)];
      const wrong = [
        ...(moved ? [{ text: `Add ${v} to ${toLow ? 'low' : 'high'} and stop (no rebalance).`, result: res(rawLo, rawHi, rawLo.length >= rawHi.length ? (rawLo.length > rawHi.length ? rawLo[0] : (rawLo[0] + rawHi[0]) / 2) : rawHi[0]) + ' (unbalanced)' }] : []),
        ...(low.length ? [{ text: `Add ${v} to ${toLow ? 'high' : 'low'} instead.`, result: res(otherLo, otherHi, '?') + ' (halves mixed)' }] : []),
        ...(lo.length === hi.length ? [{ text: `Median is low's top, ${lo[0]}.`, result: res(lo, hi, lo[0]) + ' (even count)' }] : hi.length ? [{ text: `Median is the average of the tops, ${(lo[0] + hi[0]) / 2}.`, result: res(lo, hi, (lo[0] + hi[0]) / 2) + ' (odd count)' }] : []),
        ...(arrival !== m ? [{ text: `Median is the middle of the values in arrival order.`, result: res(lo, hi, arrival) + ' (not sorted)' }] : []),
      ];
      steps.push(
        mk({
          at: `add ${v}`,
          context: `addNum(${v}). low (max-heap) ${L(low)}, high (min-heap) ${L(high)}.`,
          before: [chips('low · max-heap', low.length ? low : ['—']), hpic(low), chips('high · min-heap', high.length ? high : ['—']), hpic(high), chips('incoming', [v])],
          after: [chips('low · max-heap', lo), hpic(lo, { 0: 'y' }), chips('high · min-heap', hi.length ? hi : ['—']), hpic(hi, hi.length ? { 0: 'y' } : {}), chips('median', [m])],
          afterContext: `low ${L(lo)}, high ${L(hi)}; median ${m}.`,
          right: { text: `${toLow ? (low.length ? `${v} <= low top ${low[0]}` : 'low is empty') + ': add to low' : `${v} > low top ${low[0]}: add to high`}${moved ? `, then ${moved}` : ''}. Median ${m}.`, result: res(lo, hi, m) },
          wrong,
          explain: 'Every value in low is <= every value in high, and the sizes differ by at most one, so the middle sits at the tops.',
        })
      );
      low = lo;
      high = hi;
      out.push(m);
    }
    return { steps, result: out };
  },
  solve(a) {
    return a.map((_, i) => {
      const s = a.slice(0, i + 1).sort((x, y) => x - y);
      const n = s.length;
      return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2;
    });
  },
  hint: 'The median only needs the largest of the smaller half and the smallest of the bigger half.',
  java: `PriorityQueue<Integer> low = new PriorityQueue<>(Collections.reverseOrder());
PriorityQueue<Integer> high = new PriorityQueue<>();
void addNum(int v) {
    if (low.isEmpty() || v <= low.peek()) low.offer(v);
    else high.offer(v);
    if (low.size() > high.size() + 1) high.offer(low.poll());
    else if (high.size() > low.size()) low.offer(high.poll());
}
double findMedian() {
    if (low.size() > high.size()) return low.peek();
    return (low.peek() + high.peek()) / 2.0;
}`,
  bug: {
    code: `void addNum(int v) {
    if (low.isEmpty() || v <= low.peek()) low.offer(v);
    else high.offer(v);
}
double findMedian() {
    if (low.size() > high.size()) return low.peek();
    return (low.peek() + high.peek()) / 2.0;
}`,
    question: 'After adding 6, 2, 9, 4, what does findMedian return?',
    correct: '6: 6, 2 and 4 all pile into low against 9 in high, so low\'s top 6 is returned. The answer is 5.',
    wrong: ['5, which is right.', '4.', '7.5.'],
    explain: 'Without rebalancing the halves drift apart; move a top across after each add.',
  },
  why: {
    question: 'Why a max-heap for the lower half?',
    correct: 'The median needs the largest value of the lower half, and a max-heap keeps exactly that at its root.',
    wrong: ['Because the lower half is always bigger.', 'A max-heap sorts all values.', 'Because Java\'s default heap is a max-heap.'],
    explain: 'Likewise a min-heap gives the smallest of the upper half.',
  },
  pseudo: {
    decisions: [
      { label: 'max-heap for the lower half, min-heap for the upper half', any: [/(max.?heap).{0,80}(min.?heap)|(min.?heap).{0,80}(max.?heap)|two heaps/] },
      { label: 'rebalance so sizes differ by at most one', any: [/(rebalanc|balance|move.{0,30}(top|root)|sizes? differ)/] },
      { label: 'median from the tops', any: [/(top|root|peek).{0,40}(median|average)/, /(median|average).{0,40}(top|root|peek)/] },
    ],
  },
  javaCheck: {
    must: [must(/size\s*\(\s*\)\s*>\s*\w+\s*\.\s*size\s*\(\s*\)\s*\+\s*1|size\s*\(\s*\)\s*-\s*\w+\s*\.\s*size\s*\(\s*\)\s*>\s*1/, 'Rebalance when one half has two more than the other.'), must(/\.\s*offer\s*\(\s*\w+\s*\.\s*poll\s*\(\s*\)\s*\)/, 'Move a top across: high.offer(low.poll()).')],
  },
};
