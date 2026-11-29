import type { Parsed, Problem, Step } from '../types';
import { arr, chips, grid, isSortedAsc, isStrictAsc, note, options, parseInt1, parseIntList, splitParts, table, tones } from '../lib';
import { must } from './common';

type Mark = Record<number, 'g' | 'x' | 'y' | 'm'>;
const bsPic = (v: (number | string)[], lo: number, hi: number, mid: number | null, mark: Mark = {}, label?: string) =>
  arr(v, {
    label,
    pointers: [
      ...(lo >= 0 && lo < v.length ? [{ i: lo, label: 'lo' }] : []),
      ...(mid !== null && mid >= 0 && mid < v.length ? [{ i: mid, label: 'mid', below: true }] : []),
      ...(hi >= 0 && hi < v.length && hi !== lo ? [{ i: hi, label: 'hi' }] : hi === lo && hi >= 0 && hi < v.length ? [] : []),
    ],
    tones: tones(v.length, Object.fromEntries(v.map((_, k) => [k, mark[k] ?? (k < lo || k > hi ? 'm' : k === mid ? 'w' : '.')]))),
  });

const res = (lo: number, hi: number) => `lo ${lo}, hi ${hi}`;
const midOf = (lo: number, hi: number) => lo + Math.floor((hi - lo) / 2);

// ---------------------------------------------------------------- Binary search

export const binarySearch: Problem<{ nums: number[]; target: number }, number> = {
  id: 'binary-search',
  pattern: 'bsearch',
  title: 'Binary search',
  level: 'Easy',
  summary: 'Compare the middle; drop the half that cannot hold it.',
  takeaway: 'lo..hi always holds the target if it exists. mid too small: lo = mid + 1. Too big: hi = mid - 1. lo > hi means it is not there.',
  defaultInput: '[2, 5, 8, 12, 16, 23, 38] ; 16',
  secondInput: '[1, 4, 9] ; 5',
  custom: true,
  inputHint: 'strictly increasing numbers ; target. Unsorted input is rejected, never sorted for you. Example: [3, 6, 9, 14] ; 9',
  parse(t) {
    const p = splitParts(t, 2, '[sorted numbers] ; target');
    if (!p.ok) return p;
    const nums = parseIntList(p.value[0], { minLen: 1, maxLen: 9, min: -99, max: 99 });
    if (!nums.ok) return nums;
    if (!isStrictAsc(nums.value)) return { ok: false, error: 'Binary search needs the numbers sorted, smallest first, with no repeats. This list is not, and it will not be sorted for you.' };
    const target = parseInt1(p.value[1], 'target', -99, 99);
    if (!target.ok) return target;
    return { ok: true, value: { nums: nums.value, target: target.value } };
  },
  trace({ nums, target }) {
    let lo = 0;
    let hi = nums.length - 1;
    const steps: Step[] = [];
    const pic = (a: number, b: number, m: number | null, mark: Mark = {}) => [bsPic(nums, a, b, m, mark), note(`target **${target}**`)];
    while (lo <= hi) {
      const mid = midOf(lo, hi);
      const v = nums[mid];
      const ctx = `lo = ${lo}, hi = ${hi}, mid = ${mid}, nums[mid] = ${v}; target ${target}.`;
      if (v === target) {
        steps.push({
          at: `mid = ${mid}`,
          context: ctx,
          before: pic(lo, hi, mid),
          after: [...pic(lo, hi, mid, { [mid]: 'g' }), note(`Found at index **${mid}**.`)],
          afterContext: `${v} is the target: return ${mid}.`,
          options: options({ text: `${v} == ${target}: return mid.`, result: `returns ${mid}` }, [
            { text: 'lo = mid + 1 to find a later copy.', result: res(mid + 1, hi) },
            { text: 'hi = mid - 1.', result: res(lo, mid - 1) },
            { text: 'Return lo.', result: `returns ${lo} (lo)` },
          ]),
          explain: 'The middle value is the target.',
          key: true,
        });
        return { steps, result: mid };
      }
      const small = v < target;
      const why = small ? `${v} < ${target}` : `${v} > ${target}`;
      steps.push({
        at: `mid = ${mid}`,
        context: ctx,
        before: pic(lo, hi, mid),
        after: pic(small ? mid + 1 : lo, small ? hi : mid - 1, null, { [mid]: 'x' }),
        afterContext: small ? `lo moves to ${mid + 1}; indices ${lo}..${mid} are out.` : `hi moves to ${mid - 1}; indices ${mid}..${hi} are out.`,
        options: options(
          small ? { text: `${why}: lo = mid + 1.`, result: res(mid + 1, hi) } : { text: `${why}: hi = mid - 1.`, result: res(lo, mid - 1) },
          [
            small ? { text: `${why}: hi = mid - 1.`, result: res(lo, mid - 1) } : { text: `${why}: lo = mid + 1.`, result: res(mid + 1, hi) },
            small ? { text: `${why}: lo = mid.`, result: res(mid, hi) + ' (mid kept)' } : { text: `${why}: hi = mid.`, result: res(lo, mid) + ' (mid kept)' },
            { text: 'Return -1: mid is not the target.', result: 'returns -1 (early)' },
          ]
        ),
        explain: small ? `Everything at or left of mid is ≤ ${v} < ${target}, so it cannot be the target.` : `Everything at or right of mid is ≥ ${v} > ${target}.`,
        key: true,
      });
      if (small) lo = mid + 1;
      else hi = mid - 1;
    }
    steps.push({
      at: `lo = ${lo}, hi = ${hi}`,
      context: `lo > hi: the range is empty.`,
      before: pic(lo, hi, null),
      after: [...pic(lo, hi, null), note('Not found: **-1**.')],
      afterContext: 'Nothing is left to search: -1.',
      options: options({ text: 'lo > hi: return -1.', result: 'returns -1' }, [
        { text: 'Return lo (where it would go).', result: `returns ${lo}` },
        { text: 'Search once more with mid = lo.', result: res(lo, lo) },
        { text: 'Return hi.', result: `returns ${hi} (hi)` },
      ]),
      explain: `The target is not in the list.`,
      key: true,
    });
    return { steps, result: -1 };
  },
  solve: ({ nums, target }) => nums.indexOf(target),
  hint: 'Is the middle value too small or too big? Which half can still hold the target?',
  java: `int search(int[] nums, int target) {
    int lo = 0, hi = nums.length - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return -1;
}`,
  bug: {
    code: `int lo = 0, hi = nums.length - 1;
while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (nums[mid] == target) return mid;
    if (nums[mid] < target) lo = mid + 1;
    else hi = mid - 1;
}
return -1;`,
    question: 'What does this return for [1, 4, 9] with target 9?',
    correct: '-1: when lo == hi == 2 the loop stops before checking index 2.',
    wrong: ['2, which is right.', 'It loops forever.', 'It throws an index error.'],
    explain: 'With hi = n - 1 the range is inclusive, so the loop must run while lo <= hi.',
  },
  why: {
    question: 'Why lo = mid + 1 and not lo = mid?',
    correct: 'mid was already checked and is too small; lo = mid can also stop the range from shrinking and loop forever.',
    wrong: ['To avoid integer overflow.', 'Because arrays start at 0.', 'Both are the same.'],
    explain: 'Each step must drop mid itself, or the loop may not end.',
  },
  pseudo: {
    decisions: [
      { label: 'lo and hi around the whole array', any: [/(lo|low|left|start).{0,30}(hi|high|right|end)/] },
      { label: 'look at the middle', any: [/(mid|middle)/] },
      { label: 'too small moves lo past mid', any: [/(small|less|<|below).{0,60}(lo|low|left|start).{0,20}(mid ?\+ ?1|past|after|right)|(mid ?\+ ?1)/] },
      { label: 'too big moves hi before mid', any: [/(big|greater|>|above|larger).{0,60}(hi|high|right|end).{0,20}(mid ?- ?1|before|left)|(mid ?- ?1)/] },
      { label: 'stop when the range is empty: -1', any: [/(-1|not found|empty|lo ?> ?hi|crossed)/] },
    ],
  },
  javaCheck: {
    must: [must(/while\s*\(\s*\w+\s*<=\s*\w+\s*\)/, 'With hi = n - 1, loop while lo <= hi.'), must(/return\s+-\s*1/, 'Return -1 when the target is missing.')],
    mustNot: [must(/Arrays\s*\.\s*sort|\.sort\s*\(/, 'The input is already sorted. Do not sort it.')],
    custom(c) {
      if (/\w+\s*=\s*mid\s*;/.test(c)) return 'Move past mid (mid + 1 or mid - 1), or the range can stop shrinking.';
      if (!/mid\s*\+\s*1/.test(c) || !/mid\s*-\s*1/.test(c)) return 'Use lo = mid + 1 and hi = mid - 1.';
      return null;
    },
  },
};

// ---------------------------------------------------------------- Search a 2D matrix

function parseMatrix(t: string): Parsed<number[][]> {
  const s = t.trim();
  if (!/^\[\s*\[.*\]\s*\]$/.test(s)) return { ok: false, error: 'Write rows like [[1, 3], [5, 8]].' };
  const rows = s.slice(1, -1).trim().match(/\[[^\[\]]*\]/g) ?? [];
  if (!rows.length) return { ok: false, error: 'The matrix is empty.' };
  if (rows.length > 4) return { ok: false, error: 'At most 4 rows.' };
  const out: number[][] = [];
  for (const r of rows) {
    const p = parseIntList(r, { minLen: 1, maxLen: 4, min: -99, max: 99, name: 'A row' });
    if (!p.ok) return p;
    out.push(p.value);
  }
  if (out.some((r) => r.length !== out[0].length)) return { ok: false, error: 'Every row needs the same number of values.' };
  return { ok: true, value: out };
}

export const searchMatrix: Problem<{ m: number[][]; target: number }, boolean> = {
  id: 'search-matrix',
  pattern: 'bsearch',
  title: 'Search a 2D matrix',
  level: 'Medium',
  summary: 'One sorted list in disguise.',
  takeaway: 'Read the rows end to end as one sorted list of m × n values. Index k is row k / n, column k % n. Then it is plain binary search.',
  defaultInput: '[[2, 5, 7], [10, 13, 18], [21, 30, 34]] ; 13',
  secondInput: '[[1, 6], [9, 11]] ; 8',
  custom: true,
  inputHint: 'rows ; target. Each row sorted, and each row starting above the end of the row before. Example: [[1, 2], [4, 8]] ; 4',
  parse(t) {
    const p = splitParts(t, 2, '[[row], [row]] ; target');
    if (!p.ok) return p;
    const m = parseMatrix(p.value[0]);
    if (!m.ok) return m;
    const flat = m.value.flat();
    if (!m.value.every((r) => isSortedAsc(r))) return { ok: false, error: 'Each row must be sorted, smallest first. It will not be sorted for you.' };
    for (let r = 1; r < m.value.length; r++)
      if (m.value[r][0] <= m.value[r - 1][m.value[r - 1].length - 1]) return { ok: false, error: `Row ${r + 1} must start above the last value of row ${r}; otherwise this is not one sorted list.` };
    if (!isSortedAsc(flat)) return { ok: false, error: 'Read end to end, the rows must form one sorted list.' };
    const target = parseInt1(p.value[1], 'target', -99, 99);
    if (!target.ok) return target;
    return { ok: true, value: { m: m.value, target: target.value } };
  },
  trace({ m, target }) {
    const cols = m[0].length;
    const total = m.length * cols;
    let lo = 0;
    let hi = total - 1;
    const steps: Step[] = [];
    const rc = (k: number) => [Math.floor(k / cols), k % cols] as const;
    const pic = (a: number, b: number, mid: number | null, hitTone?: 'g' | 'x') => {
      const t = m.map((row, r) =>
        row
          .map((_, c) => {
            const k = r * cols + c;
            if (k === mid) return hitTone ?? 'w';
            return k < a || k > b ? 'm' : '.';
          })
          .join('')
      );
      return [grid(m.map((r) => r.map(String)), t, m.map((_, r) => `r${r}`), m[0].map((_, c) => `c${c}`)), note(`lo ${a}, hi ${b}${mid !== null ? `, mid ${mid}` : ''} · target **${target}**`)];
    };
    while (lo <= hi) {
      const mid = midOf(lo, hi);
      const [r, c] = rc(mid);
      const v = m[r][c];
      const ctx = `lo = ${lo}, hi = ${hi}, mid = ${mid} → row ${mid} / ${cols} = ${r}, column ${mid} % ${cols} = ${c}, value ${v}.`;
      const wrongRC = cols === m.length ? null : [mid % m.length, Math.floor(mid / m.length)];
      if (v === target) {
        steps.push({
          at: `mid = ${mid}`,
          context: ctx,
          before: pic(lo, hi, mid),
          after: [...pic(lo, hi, mid, 'g'), note('Found: **true**.')],
          afterContext: `${v} is the target.`,
          options: options({ text: `${v} == ${target}: return true.`, result: 'returns true' }, [
            { text: 'lo = mid + 1.', result: res(mid + 1, hi) },
            { text: 'Search row ' + r + ' again from its start.', result: res(r * cols, r * cols + cols - 1) },
            { text: 'Return false.', result: 'returns false' },
          ]),
          explain: 'The middle cell holds the target.',
          key: true,
        });
        return { steps, result: true };
      }
      const small = v < target;
      steps.push({
        at: `mid = ${mid}`,
        context: ctx,
        before: pic(lo, hi, mid),
        after: pic(small ? mid + 1 : lo, small ? hi : mid - 1, null),
        afterContext: small ? `lo = ${mid + 1}.` : `hi = ${mid - 1}.`,
        options: options(
          small ? { text: `${v} < ${target}: lo = mid + 1.`, result: res(mid + 1, hi) } : { text: `${v} > ${target}: hi = mid - 1.`, result: res(lo, mid - 1) },
          [
            small ? { text: `${v} < ${target}: hi = mid - 1.`, result: res(lo, mid - 1) } : { text: `${v} > ${target}: lo = mid + 1.`, result: res(mid + 1, hi) },
            { text: `Move to the next row: lo = ${(r + 1) * cols}.`, result: res((r + 1) * cols, hi) + ' (row jump)' },
            ...(wrongRC ? [{ text: `Read mid as row ${wrongRC[0]}, column ${wrongRC[1]} instead.`, result: `cell r${wrongRC[0]} c${wrongRC[1]}` }] : []),
            { text: 'Return false.', result: 'returns false (early)' },
          ]
        ),
        explain: `Read as one list, everything ${small ? 'at or before' : 'at or after'} index ${mid} is ${small ? 'too small' : 'too big'}.`,
        key: true,
      });
      if (small) lo = mid + 1;
      else hi = mid - 1;
    }
    steps.push({
      at: `lo = ${lo}, hi = ${hi}`,
      context: 'lo > hi: nothing left.',
      before: pic(lo, hi, null),
      after: [...pic(lo, hi, null), note('Not found: **false**.')],
      afterContext: 'The target is not in the matrix.',
      options: options({ text: 'Return false.', result: 'returns false' }, [
        { text: 'Search the last row one by one.', result: 'scan last row' },
        { text: 'Return true if the target is between two cells.', result: 'returns true' },
      ]),
      explain: 'The range is empty.',
      key: true,
    });
    return { steps, result: false };
  },
  solve: ({ m, target }) => m.some((r) => r.includes(target)),
  hint: 'Treat the rows as one long sorted list. Which row and column is index mid?',
  java: `boolean searchMatrix(int[][] m, int target) {
    int rows = m.length, cols = m[0].length;
    int lo = 0, hi = rows * cols - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        int v = m[mid / cols][mid % cols];
        if (v == target) return true;
        if (v < target) lo = mid + 1;
        else hi = mid - 1;
    }
    return false;
}`,
  bug: {
    code: `int lo = 0, hi = rows * cols - 1;
while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;
    int v = m[mid / rows][mid % rows];
    if (v == target) return true;
    if (v < target) lo = mid + 1;
    else hi = mid - 1;
}`,
    question: 'On a 2 × 3 matrix, what goes wrong?',
    correct: 'It divides by rows instead of columns, so mid points at the wrong cell (and can run past the last row).',
    wrong: ['Nothing; rows and cols are interchangeable.', 'hi should be rows + cols.', 'It never stops.'],
    explain: 'Each row holds cols values, so row = mid / cols and column = mid % cols.',
  },
  why: {
    question: 'Why can a sorted matrix be searched as one list?',
    correct: 'Each row is sorted and starts above the end of the row before, so the rows read end to end are one sorted list.',
    wrong: ['Because every column is sorted.', 'Because the matrix is square.', 'Any matrix can be.'],
    explain: 'That row rule is what makes index k = row × cols + column sorted.',
  },
  pseudo: {
    decisions: [
      { label: 'treat the rows as one sorted list', any: [/(one|single|flat|flatten).{0,30}(list|array|sorted)/] },
      { label: 'row is index / cols, column is index % cols', any: [/(\/|divid).{0,30}(col|width)/] },
      { label: 'binary search with lo and hi', any: [/(binary search|lo.{0,20}hi|low.{0,20}high|mid)/] },
    ],
  },
  javaCheck: {
    must: [must(/while\s*\(/, 'Binary search with a loop.'), must(/\/\s*\w*[cC]ol\w*|\/\s*\w+\s*\[\s*0\s*\]\s*\.\s*length|\/\s*n\b/, 'The row of index mid is mid / cols.')],
    custom(c) {
      if (/\/\s*rows\b|\/\s*\w+\s*\.\s*length\s*\]/.test(c) && !/\[\s*0\s*\]\s*\.\s*length/.test(c)) return 'Divide by the number of columns, not rows.';
      if (!/%\s*\w*([cC]ol|\[\s*0\s*\]\s*\.\s*length|\bn\b)/.test(c) && !/%\s*\w+/.test(c)) return 'The column of index mid is mid % cols.';
      return null;
    },
  },
};

// ---------------------------------------------------------------- Koko eating bananas

const hoursAt = (piles: number[], k: number) => piles.reduce((s, p) => s + Math.ceil(p / k), 0);

export const kokoBananas: Problem<{ piles: number[]; h: number }, number> = {
  id: 'koko-bananas',
  pattern: 'bsearch',
  title: 'Koko eating bananas',
  level: 'Medium',
  summary: 'Binary search the speed.',
  takeaway: 'Search speeds 1..max pile. If speed k finishes in time, the answer is k or slower: hi = k. If not, it must be faster: lo = k + 1.',
  defaultInput: '[4, 9, 5] ; 6',
  secondInput: '[6, 2] ; 3',
  custom: true,
  inputHint: 'piles ; hours. 1 to 5 piles of 1 to 30, hours from the pile count up to 30. Example: [5, 8] ; 4',
  parse(t) {
    const p = splitParts(t, 2, '[piles] ; hours');
    if (!p.ok) return p;
    const piles = parseIntList(p.value[0], { minLen: 1, maxLen: 5, min: 1, max: 30, name: 'Piles' });
    if (!piles.ok) return piles;
    const h = parseInt1(p.value[1], 'hours', 1, 30);
    if (!h.ok) return h;
    if (h.value < piles.value.length) return { ok: false, error: `With ${piles.value.length} piles Koko needs at least ${piles.value.length} hours (one pile per hour at most).` };
    return { ok: true, value: { piles: piles.value, h: h.value } };
  },
  trace({ piles, h }) {
    const max = Math.max(...piles);
    let lo = 1;
    let hi = max;
    const steps: Step[] = [];
    const speeds = Array.from({ length: max }, (_, i) => i + 1);
    const pic = (a: number, b: number, k: number | null, extra: string) => [
      arr(speeds, {
        label: 'speed k',
        pointers: [{ i: a - 1, label: 'lo' }, ...(k !== null ? [{ i: k - 1, label: 'k', below: true }] : []), ...(b !== a ? [{ i: b - 1, label: 'hi' }] : [])],
        tones: tones(max, Object.fromEntries(speeds.map((s, i) => [i, s === k ? 'w' : s < a || s > b ? 'm' : '.']))),
      }),
      note(`piles [${piles.join(', ')}] · hours **${h}**${extra}`),
    ];
    while (lo < hi) {
      const k = midOf(lo, hi);
      const hrs = hoursAt(piles, k);
      const fits = hrs <= h;
      const sum = piles.map((p) => `⌈${p}/${k}⌉`).join(' + ');
      steps.push({
        at: `k = ${k}`,
        context: `lo = ${lo}, hi = ${hi}, k = ${k}. At speed ${k}: ${sum} = ${hrs} hours.`,
        before: pic(lo, hi, k, ''),
        after: pic(fits ? lo : k + 1, fits ? k : hi, null, ` · speed ${k} takes ${hrs} h`),
        afterContext: fits ? `hi = ${k}.` : `lo = ${k + 1}.`,
        options: options(
          fits ? { text: `${hrs} ≤ ${h}: fast enough, try slower: hi = k.`, result: res(lo, k) } : { text: `${hrs} > ${h}: too slow: lo = k + 1.`, result: res(k + 1, hi) },
          [
            fits ? { text: `${hrs} ≤ ${h}: hi = k - 1.`, result: res(lo, k - 1) } : { text: `${hrs} > ${h}: hi = k.`, result: res(lo, k) },
            fits ? { text: `${hrs} ≤ ${h}: return ${k}.`, result: `returns ${k}` } : { text: `${hrs} > ${h}: lo = k.`, result: res(k, hi) + ' (k kept)' },
            fits ? { text: `${hrs} ≤ ${h}: lo = k + 1.`, result: res(k + 1, hi) } : { text: `${hrs} > ${h}: hi = k - 1.`, result: res(lo, k - 1) },
          ]
        ),
        explain: fits ? `Speed ${k} works, so the slowest working speed is ${k} or lower. Keep ${k} in range.` : `Speed ${k} is too slow, and so is every slower speed.`,
        key: true,
      });
      if (fits) hi = k;
      else lo = k + 1;
    }
    steps.push({
      at: `lo = hi = ${lo}`,
      context: `lo and hi met at ${lo}.`,
      before: pic(lo, hi, null, ''),
      after: [...pic(lo, hi, null, ''), note(`Answer: **${lo}**`)],
      afterContext: `The slowest speed that finishes in time is ${lo}.`,
      options: options({ text: `Return lo = ${lo}.`, result: `returns ${lo}` }, [
        { text: `Return lo - 1 = ${lo - 1}.`, result: `returns ${lo - 1}` },
        { text: `Return the max pile, ${max}.`, result: `returns ${max} (max)` },
      ]),
      explain: 'One speed is left, and the search kept a working speed in range the whole time.',
      key: false,
    });
    return { steps, result: lo };
  },
  solve({ piles, h }) {
    for (let k = 1; ; k++) if (hoursAt(piles, k) <= h) return k;
  },
  hint: 'Does speed k finish in time? If it does, can the answer be faster than k?',
  java: `int minEatingSpeed(int[] piles, int h) {
    int lo = 1, hi = 0;
    for (int p : piles) hi = Math.max(hi, p);
    while (lo < hi) {
        int k = lo + (hi - lo) / 2;
        long hours = 0;
        for (int p : piles) hours += (p + k - 1) / k;
        if (hours <= h) hi = k;
        else lo = k + 1;
    }
    return lo;
}`,
  bug: {
    code: `while (lo < hi) {
    int k = lo + (hi - lo) / 2;
    long hours = 0;
    for (int p : piles) hours += (p + k - 1) / k;
    if (hours <= h) hi = k - 1;
    else lo = k + 1;
}
return lo;`,
    question: 'On [6, 2] with 3 hours (the answer is 3), what does this return?',
    correct: '2: speed 3 fits, but hi = k - 1 throws it away, and the search ends on 2, which is too slow.',
    wrong: ['3, which is right.', 'It loops forever.', 'It divides by zero at k = 0.'],
    explain: 'A speed that fits might be the answer, so keep it: hi = k.',
  },
  why: {
    question: 'Why hi = k (not k - 1) when speed k fits?',
    correct: 'k itself might be the slowest speed that fits, so it must stay in range.',
    wrong: ['To avoid overflow.', 'Because k - 1 always fits too.', 'It does not matter.'],
    explain: 'This is a search for the first speed that works, so a working k stays in range.',
  },
  pseudo: {
    decisions: [
      { label: 'binary search the speed from 1 to the largest pile', any: [/(speed|rate|k).{0,60}(1|one).{0,30}(max|largest|biggest)/, /(binary search).{0,40}(speed|rate|k)/] },
      { label: 'hours at speed k: round each pile up', any: [/(ceil|round(ed|ing)? up|\+ ?k ?- ?1)/] },
      { label: 'fits: keep k and go slower (hi = k)', any: [/(hi|high|right) ?= ?(mid|k)\b/, /(fits|enough|in time|works).{0,60}(keep|slower|lower|left)/] },
      { label: 'too slow: lo = k + 1', any: [/(lo|low|left) ?= ?(mid|k) ?\+ ?1/, /(too slow|not enough|more than).{0,60}(faster|higher|right)/] },
    ],
  },
  javaCheck: {
    must: [must(/while\s*\(/, 'Binary search the speed with a loop.')],
    custom(c) {
      if (!/\+\s*\w+\s*-\s*1\s*\)\s*\/|Math\s*\.\s*ceil|%\s*\w+\s*(!=|>)\s*0/.test(c)) return 'Round each pile up: (p + k - 1) / k.';
      if (/\w+\s*=\s*(mid|k)\s*-\s*1\s*;/.test(c)) return 'A speed that fits might be the answer: hi = k, not k - 1.';
      if (!/\w+\s*=\s*(mid|k)\s*;/.test(c)) return 'When speed k fits, keep it: hi = k.';
      return null;
    },
  },
};

// ---------------------------------------------------------------- Rotated arrays

/** A rotation of a strictly increasing list (rotation by 0 included). Never re-sorted. */
function parseRotated(t: string, maxLen = 8): Parsed<number[]> {
  const p = parseIntList(t, { minLen: 1, maxLen, min: -99, max: 99 });
  if (!p.ok) return p;
  const a = p.value;
  if (new Set(a).size !== a.length) return { ok: false, error: 'Use distinct values: with repeats this search cannot tell which half is sorted.' };
  let drops = 0;
  for (let i = 1; i < a.length; i++) if (a[i] < a[i - 1]) drops++;
  if (drops > 1 || (drops === 1 && a[a.length - 1] > a[0]))
    return { ok: false, error: 'This is not a rotated sorted array (a sorted list cut once and the two parts swapped). It will not be sorted or fixed for you.' };
  return { ok: true, value: a };
}

export const findMinRotated: Problem<number[], number> = {
  id: 'find-min-rotated',
  pattern: 'bsearch',
  title: 'Find minimum in rotated sorted array',
  level: 'Medium',
  summary: 'Compare the middle with the right end.',
  takeaway: 'If nums[mid] > nums[hi], the drop (and the minimum) is right of mid: lo = mid + 1. Otherwise mid could be the minimum: hi = mid.',
  defaultInput: '[15, 18, 22, 3, 6, 9, 11]',
  secondInput: '[8, 2, 5]',
  custom: true,
  inputHint: 'A sorted list of distinct values, cut once and rotated. Example: [6, 9, 1, 3]. Unsorted or non-rotated-sorted lists are rejected.',
  parse: (t) => parseRotated(t),
  trace(a) {
    let lo = 0;
    let hi = a.length - 1;
    const steps: Step[] = [];
    const pic = (x: number, y: number, mid: number | null, mark: Mark = {}) => [bsPic(a, x, y, mid, mark)];
    while (lo < hi) {
      const mid = midOf(lo, hi);
      const right = a[mid] > a[hi];
      steps.push({
        at: `mid = ${mid}`,
        context: `lo = ${lo}, hi = ${hi}, mid = ${mid}: nums[mid] = ${a[mid]}, nums[hi] = ${a[hi]}.`,
        before: pic(lo, hi, mid),
        after: pic(right ? mid + 1 : lo, right ? hi : mid, null),
        afterContext: right ? `lo = ${mid + 1}.` : `hi = ${mid}.`,
        options: options(
          right ? { text: `${a[mid]} > ${a[hi]}: the drop is to the right, lo = mid + 1.`, result: res(mid + 1, hi) } : { text: `${a[mid]} < ${a[hi]}: mid..hi is sorted, hi = mid.`, result: res(lo, mid) },
          [
            right ? { text: `${a[mid]} > ${a[hi]}: hi = mid.`, result: res(lo, mid) } : { text: `${a[mid]} < ${a[hi]}: lo = mid + 1.`, result: res(mid + 1, hi) },
            right ? { text: `${a[mid]} > ${a[hi]}: hi = mid - 1.`, result: res(lo, mid - 1) } : { text: `${a[mid]} < ${a[hi]}: hi = mid - 1.`, result: res(lo, mid - 1) },
            { text: `Compare with nums[lo] = ${a[lo]} instead and move toward the smaller.`, result: a[mid] > a[lo] ? res(mid + 1, hi) + ' (vs lo)' : res(lo, mid) + ' (vs lo)' },
            { text: `Return nums[mid] = ${a[mid]}.`, result: `returns ${a[mid]}` },
          ]
        ),
        explain: right ? `${a[mid]} is bigger than the right end, so the values fall somewhere after mid. The minimum is there.` : `mid..hi is rising, so nothing right of mid is smaller than ${a[mid]}. mid itself may be the minimum.`,
        key: true,
      });
      if (right) lo = mid + 1;
      else hi = mid;
    }
    steps.push({
      at: `lo = hi = ${lo}`,
      context: 'lo and hi met.',
      before: pic(lo, hi, null),
      after: [...pic(lo, hi, null, { [lo]: 'g' }), note(`Minimum: **${a[lo]}**`)],
      afterContext: `The minimum is ${a[lo]}.`,
      options: options({ text: `Return nums[lo] = ${a[lo]}.`, result: `returns ${a[lo]}` }, [
        { text: `Return nums[0] = ${a[0]}.`, result: `returns ${a[0]} (first)` },
        { text: 'Return lo.', result: `returns index ${lo}` },
      ]),
      explain: 'One index is left, and the minimum was never thrown away.',
      key: false,
    });
    return { steps, result: a[lo] };
  },
  solve: (a) => Math.min(...a),
  hint: 'Compare nums[mid] with nums[hi]. If mid is bigger, where is the drop?',
  java: `int findMin(int[] nums) {
    int lo = 0, hi = nums.length - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] > nums[hi]) lo = mid + 1;
        else hi = mid;
    }
    return nums[lo];
}`,
  bug: {
    code: `while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (nums[mid] > nums[hi]) lo = mid + 1;
    else hi = mid - 1;
}
return nums[lo];`,
    question: 'What does this return for [8, 2, 5]?',
    correct: '8: at mid = 1 (value 2) it sets hi = 0 and throws away the minimum itself.',
    wrong: ['2, which is right.', '5.', 'It loops forever.'],
    explain: 'When nums[mid] < nums[hi], mid may be the minimum: hi = mid.',
  },
  why: {
    question: 'Why compare with nums[hi] and not nums[lo]?',
    correct: 'nums[hi] says on which side of mid the drop is, even when the array is not rotated; nums[lo] cannot tell "no rotation" from "drop on the right".',
    wrong: ['nums[lo] works the same.', 'nums[hi] is always the largest.', 'To avoid overflow.'],
    explain: 'With no rotation, nums[mid] > nums[lo] too, yet the minimum is at the left.',
  },
  pseudo: {
    decisions: [
      { label: 'compare the middle with the right end', any: [/(mid|middle).{0,40}(right|hi|high|end|last)/] },
      { label: 'middle bigger: the minimum is right of mid', any: [/(bigger|greater|larger|>).{0,60}(right|lo ?= ?mid ?\+ ?1|after)/] },
      { label: 'otherwise keep mid: hi = mid', any: [/(hi|high|right) ?= ?mid\b(?! ?-)/, /(keep|include).{0,20}mid/] },
    ],
  },
  javaCheck: {
    must: [must(/while\s*\(\s*\w+\s*<\s*\w+\s*\)/, 'Loop while lo < hi.'), must(/\[\s*mid\s*\]\s*>\s*\w+\s*\[\s*(hi|high|r|right)\s*\]|\[\s*(hi|high|r|right)\s*\]\s*<\s*\w+\s*\[\s*mid\s*\]/, 'Compare nums[mid] with nums[hi].')],
    custom(c) {
      if (/=\s*mid\s*-\s*1/.test(c)) return 'mid may be the minimum: hi = mid, not mid - 1.';
      return null;
    },
  },
};

export const searchRotated: Problem<{ nums: number[]; target: number }, number> = {
  id: 'search-rotated',
  pattern: 'bsearch',
  title: 'Search in rotated sorted array',
  level: 'Medium',
  summary: 'One half is always sorted.',
  takeaway: 'One of lo..mid or mid..hi is sorted. If the target sits inside the sorted half, search there; otherwise search the other half.',
  defaultInput: '[14, 17, 20, 2, 5, 9, 11] ; 5',
  secondInput: '[9, 3, 6] ; 9',
  custom: true,
  inputHint: 'rotated sorted list ; target. Distinct values, a sorted list cut once and rotated. Example: [7, 9, 1, 4] ; 1',
  parse(t) {
    const p = splitParts(t, 2, '[rotated sorted numbers] ; target');
    if (!p.ok) return p;
    const nums = parseRotated(p.value[0]);
    if (!nums.ok) return nums;
    const target = parseInt1(p.value[1], 'target', -99, 99);
    if (!target.ok) return target;
    return { ok: true, value: { nums: nums.value, target: target.value } };
  },
  trace({ nums: a, target }) {
    let lo = 0;
    let hi = a.length - 1;
    const steps: Step[] = [];
    const pic = (x: number, y: number, mid: number | null, mark: Mark = {}) => [bsPic(a, x, y, mid, mark), note(`target **${target}**`)];
    while (lo <= hi) {
      const mid = midOf(lo, hi);
      const v = a[mid];
      const ctx = `lo = ${lo}, hi = ${hi}, mid = ${mid}: nums[lo] = ${a[lo]}, nums[mid] = ${v}, nums[hi] = ${a[hi]}.`;
      if (v === target) {
        steps.push({
          at: `mid = ${mid}`,
          context: ctx,
          before: pic(lo, hi, mid),
          after: [...pic(lo, hi, mid, { [mid]: 'g' }), note(`Found at **${mid}**.`)],
          afterContext: `Found at index ${mid}.`,
          options: options({ text: `${v} == ${target}: return mid.`, result: `returns ${mid}` }, [
            { text: 'lo = mid + 1.', result: res(mid + 1, hi) },
            { text: 'hi = mid - 1.', result: res(lo, mid - 1) },
          ]),
          explain: 'The middle value is the target.',
          key: true,
        });
        return { steps, result: mid };
      }
      const leftSorted = a[lo] <= v;
      let goLeft: boolean;
      let why: string;
      if (leftSorted) {
        goLeft = a[lo] <= target && target < v;
        why = `Left half ${a[lo]}..${v} is sorted; ${target} is ${goLeft ? '' : 'not '}inside it`;
      } else {
        goLeft = !(v < target && target <= a[hi]);
        why = `Right half ${v}..${a[hi]} is sorted; ${target} is ${goLeft ? 'not ' : ''}inside it`;
      }
      const naive = target < v;
      steps.push({
        at: `mid = ${mid}`,
        context: ctx,
        before: pic(lo, hi, mid),
        after: pic(goLeft ? lo : mid + 1, goLeft ? mid - 1 : hi, null, { [mid]: 'x' }),
        afterContext: goLeft ? `hi = ${mid - 1}.` : `lo = ${mid + 1}.`,
        options: options(
          { text: `${why}: ${goLeft ? 'hi = mid - 1' : 'lo = mid + 1'}.`, result: goLeft ? res(lo, mid - 1) : res(mid + 1, hi) },
          [
            { text: `${why}: ${goLeft ? 'lo = mid + 1' : 'hi = mid - 1'}.`, result: goLeft ? res(mid + 1, hi) : res(lo, mid - 1) },
            { text: `Plain binary search: ${target} ${naive ? '<' : '>'} ${v}, so ${naive ? 'hi = mid - 1' : 'lo = mid + 1'}.`, result: (naive ? res(lo, mid - 1) : res(mid + 1, hi)) + ' (plain)' },
            { text: 'Return -1: the halves are out of order.', result: 'returns -1 (early)' },
          ]
        ),
        explain: `${why}, so the target can only be ${goLeft ? 'left' : 'right'} of mid.`,
        key: true,
      });
      if (goLeft) hi = mid - 1;
      else lo = mid + 1;
    }
    steps.push({
      at: `lo = ${lo}, hi = ${hi}`,
      context: 'lo > hi.',
      before: pic(lo, hi, null),
      after: [...pic(lo, hi, null), note('Not found: **-1**.')],
      afterContext: 'The target is not in the list.',
      options: options({ text: 'Return -1.', result: 'returns -1' }, [
        { text: 'Search the other half from the start.', result: res(0, a.length - 1) },
        { text: 'Return lo.', result: `returns ${lo}` },
      ]),
      explain: 'Nothing is left to search.',
      key: true,
    });
    return { steps, result: -1 };
  },
  solve: ({ nums, target }) => nums.indexOf(target),
  hint: 'Which half is sorted? Is the target inside that half?',
  java: `int search(int[] nums, int target) {
    int lo = 0, hi = nums.length - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] == target) return mid;
        if (nums[lo] <= nums[mid]) {                       // left half sorted
            if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
            else lo = mid + 1;
        } else {                                           // right half sorted
            if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
            else hi = mid - 1;
        }
    }
    return -1;
}`,
  bug: {
    code: `if (nums[lo] < nums[mid]) {
    if (nums[lo] <= target && target < nums[mid]) hi = mid - 1;
    else lo = mid + 1;
} else {
    if (nums[mid] < target && target <= nums[hi]) lo = mid + 1;
    else hi = mid - 1;
}`,
    question: 'What does this return for [3, 1] with target 1?',
    correct: '-1: lo == mid == 0, so 3 < 3 is false; it treats the right half as sorted, the range check 3 < 1 fails, and hi = -1 drops index 1.',
    wrong: ['1, which is right.', 'It loops forever.', '0.'],
    explain: 'When lo == mid the left half is one value and is sorted: use nums[lo] <= nums[mid].',
  },
  why: {
    question: 'Why is one half always sorted?',
    correct: 'The array has only one drop, and it falls in at most one of the two halves.',
    wrong: ['Because the input is sorted first.', 'Because mid is always the minimum.', 'Only the left half ever is.'],
    explain: 'The half without the drop is rising, so a range check there is reliable.',
  },
  pseudo: {
    decisions: [
      { label: 'check which half is sorted', any: [/(which|one).{0,20}(half|side).{0,30}sorted|sorted.{0,20}(half|side)/] },
      { label: 'target inside the sorted half: search there', any: [/(inside|within|between|in range|in that).{0,60}(search|go|move|that half|there)/] },
      { label: 'otherwise search the other half', any: [/(otherwise|else).{0,40}(other|opposite)/] },
    ],
    reject: [{ re: /\bsort (it|the array|first)|\bsorting\b/, msg: 'Do not sort: that loses the original indices. Use the sorted half.' }],
  },
  javaCheck: {
    must: [must(/while\s*\(\s*\w+\s*<=\s*\w+\s*\)/, 'Loop while lo <= hi.'), must(/return\s+-\s*1/, 'Return -1 when the target is missing.')],
    mustNot: [must(/Arrays\s*\.\s*sort|\.sort\s*\(/, 'Do not sort: the indices must stay the same.')],
    custom(c) {
      if (/\[\s*(lo|l|left|low)\s*\]\s*<\s*\w+\s*\[\s*mid\s*\]/.test(c) && !/\[\s*(lo|l|left|low)\s*\]\s*<=\s*\w+\s*\[\s*mid\s*\]/.test(c)) return 'Use nums[lo] <= nums[mid]: when lo == mid, the left half is one value and is sorted.';
      if (!/&&/.test(c)) return 'Check that the target lies inside the sorted half (two bounds joined with &&).';
      return null;
    },
  },
};

// ---------------------------------------------------------------- Time based key-value store

type KvOp = { op: 'set'; key: string; value: string; t: number } | { op: 'get'; key: string; t: number };

export const timeMap: Problem<KvOp[], string[]> = {
  id: 'time-map',
  pattern: 'bsearch',
  title: 'Time based key-value store',
  level: 'Medium',
  summary: 'Latest timestamp at or before t.',
  takeaway: 'Each key keeps its (time, value) pairs in time order. get binary searches for the last time ≤ t: remember a fit and look right; too late, look left.',
  defaultInput: 'set k red 2, set k blue 5, set k gold 9, get k 6, get k 1',
  secondInput: 'set p on 3, get p 3, get q 4',
  custom: true,
  inputHint: 'Commands split by commas: set key value time, get key time. Times for set must increase. Up to 7 commands. Example: set a x 1, set a y 4, get a 3',
  parse(text) {
    const parts = text.split(',').map((s) => s.trim()).filter(Boolean);
    if (!parts.length) return { ok: false, error: 'Type at least one command.' };
    if (parts.length > 7) return { ok: false, error: 'At most 7 commands, so the trace stays small.' };
    const out: KvOp[] = [];
    let last = -Infinity;
    for (const p of parts) {
      let m = /^set\s+([a-z]\w{0,5})\s+([a-z]\w{0,7})\s+(\d{1,2})$/i.exec(p);
      if (m) {
        const t = Number(m[3]);
        if (t <= last) return { ok: false, error: `"${p}": set times must keep increasing (this store relies on it). Use a time after ${last}.` };
        last = t;
        out.push({ op: 'set', key: m[1], value: m[2], t });
        continue;
      }
      m = /^get\s+([a-z]\w{0,5})\s+(\d{1,2})$/i.exec(p);
      if (m) {
        out.push({ op: 'get', key: m[1], t: Number(m[2]) });
        continue;
      }
      return { ok: false, error: `"${p}" is not "set key value time" or "get key time".` };
    }
    if (!out.some((o) => o.op === 'get')) return { ok: false, error: 'Add at least one get.' };
    return { ok: true, value: out };
  },
  trace(ops) {
    const store = new Map<string, { t: number; v: string }[]>();
    const outs: string[] = [];
    const steps: Step[] = [];
    const show = (o: string[]) => (o.length ? o.map((x) => (x === '' ? '""' : x)) : []);
    const storePic = (key: string | null, lo: number, hi: number, mid: number | null, best: number) => {
      const blocks = [];
      for (const [k, list] of store)
        blocks.push(
          k === key
            ? bsPic(list.map((e) => `${e.t}:${e.v}`), lo, hi, mid, best >= 0 ? { [best]: 'g' } : {}, `key ${k}`)
            : arr(list.map((e) => `${e.t}:${e.v}`), { label: `key ${k}` })
        );
      if (!store.size) blocks.push(note('store is empty'));
      return blocks;
    };
    for (const o of ops) {
      if (o.op === 'set') {
        const list = store.get(o.key) ?? [];
        const before = storePic(null, 0, -1, null, -1);
        store.set(o.key, [...list, { t: o.t, v: o.value }]);
        steps.push({
          at: `set ${o.key} ${o.value} ${o.t}`,
          context: `Key ${o.key} has ${list.length} entr${list.length === 1 ? 'y' : 'ies'}.`,
          before: [...before, chips('gets', show(outs))],
          after: [...storePic(null, 0, -1, null, -1), chips('gets', show(outs))],
          afterContext: `(${o.t}, ${o.value}) appended to key ${o.key}.`,
          options: options({ text: `Append (${o.t}, ${o.value}) to the end of key ${o.key}'s list.`, result: `${o.key} ends with ${o.t}:${o.value}` }, [
            { text: `Replace key ${o.key}'s value with ${o.value}.`, result: `${o.key} = ${o.value} only` },
            { text: `Insert (${o.t}, ${o.value}) at the front.`, result: `${o.key} starts with ${o.t}:${o.value}` },
          ]),
          explain: 'Times only increase, so appending keeps each list sorted by time with no extra work.',
          key: false,
        });
        continue;
      }
      const list = store.get(o.key) ?? [];
      let lo = 0;
      let hi = list.length - 1;
      let best = -1;
      const r = (a: number, b: number, bs: number) => `lo ${a}, hi ${b}, best ${bs < 0 ? 'none' : `${list[bs].t}:${list[bs].v}`}`;
      while (lo <= hi) {
        const mid = midOf(lo, hi);
        const e = list[mid];
        const fits = e.t <= o.t;
        steps.push({
          at: `get ${o.key} ${o.t}: mid = ${mid}`,
          context: `Searching key ${o.key} for the last time ≤ ${o.t}. lo = ${lo}, hi = ${hi}, mid = ${mid} (time ${e.t}). Best so far: ${best < 0 ? 'none' : list[best].v}.`,
          before: [...storePic(o.key, lo, hi, mid, best), chips('gets', show(outs))],
          after: [...storePic(o.key, fits ? mid + 1 : lo, fits ? hi : mid - 1, null, fits ? mid : best), chips('gets', show(outs))],
          afterContext: fits ? `best = ${e.v}; lo = ${mid + 1}.` : `hi = ${mid - 1}.`,
          options: options(
            fits ? { text: `${e.t} ≤ ${o.t}: remember ${e.v}, look later: lo = mid + 1.`, result: r(mid + 1, hi, mid) } : { text: `${e.t} > ${o.t}: too late, hi = mid - 1.`, result: r(lo, mid - 1, best) },
            [
              fits ? { text: `${e.t} ≤ ${o.t}: return ${e.v} now.`, result: `get returns ${e.v} (early)` } : { text: `${e.t} > ${o.t}: remember ${e.v}, hi = mid - 1.`, result: r(lo, mid - 1, mid) },
              fits ? { text: `${e.t} ≤ ${o.t}: hi = mid - 1.`, result: r(lo, mid - 1, best) } : { text: `${e.t} > ${o.t}: lo = mid + 1.`, result: r(mid + 1, hi, best) },
              { text: `Return "" : ${e.t} is not exactly ${o.t}.`, result: 'get returns "" (exact)' },
            ]
          ),
          explain: fits ? `Time ${e.t} is allowed, but a later allowed time would be better.` : `Time ${e.t} is after ${o.t}, so it and everything later is not allowed.`,
          key: true,
        });
        if (fits) {
          best = mid;
          lo = mid + 1;
        } else hi = mid - 1;
      }
      const ans = best < 0 ? '' : list[best].v;
      const outs2 = [...outs, ans];
      steps.push({
        at: `get ${o.key} ${o.t}: done`,
        context: list.length ? `lo > hi. Best: ${best < 0 ? 'none' : `${list[best].t}:${list[best].v}`}.` : `Key ${o.key} has no entries.`,
        before: [...storePic(o.key, lo, hi, null, best), chips('gets', show(outs))],
        after: [...storePic(o.key, lo, hi, null, best), chips('gets', show(outs2))],
        afterContext: `get returns ${ans === '' ? '""' : ans}.`,
        options: options({ text: `Return ${ans === '' ? '"" (nothing at or before)' : ans}.`, result: `gets ${show(outs2).join(' ')}` }, [
          ...(list.length ? [{ text: `Return the latest value, ${list[list.length - 1].v}.`, result: `gets ${show([...outs, list[list.length - 1].v]).join(' ')} (latest)` }] : []),
          { text: 'Return null.', result: `gets ${show([...outs, 'null']).join(' ')}` },
          ...(list.length ? [{ text: `Return the first value, ${list[0].v}.`, result: `gets ${show([...outs, list[0].v]).join(' ')} (first)` }] : [{ text: 'Throw: unknown key.', result: 'throws' }]),
        ]),
        explain: best < 0 ? 'No time at or before the asked time, so the answer is the empty string.' : `${list[best].v} is the latest value set at or before time ${o.t}.`,
        key: true,
      });
      outs.push(ans);
    }
    return { steps, result: outs };
  },
  solve(ops) {
    const all: KvOp[] = [];
    const outs: string[] = [];
    for (const o of ops) {
      if (o.op === 'set') all.push(o);
      else {
        let v = '';
        let bt = -1;
        for (const s of all) if (s.op === 'set' && s.key === o.key && s.t <= o.t && s.t > bt) (bt = s.t), (v = s.value);
        outs.push(v);
      }
    }
    return outs;
  },
  hint: 'An allowed time might not be the latest allowed one. What do you do with it?',
  java: `class TimeMap {
    private final Map<String, List<Integer>> times = new HashMap<>();
    private final Map<String, List<String>> values = new HashMap<>();

    void set(String key, String value, int t) {           // t only increases
        times.computeIfAbsent(key, k -> new ArrayList<>()).add(t);
        values.computeIfAbsent(key, k -> new ArrayList<>()).add(value);
    }

    String get(String key, int t) {
        List<Integer> ts = times.getOrDefault(key, List.of());
        int lo = 0, hi = ts.size() - 1, best = -1;
        while (lo <= hi) {
            int mid = lo + (hi - lo) / 2;
            if (ts.get(mid) <= t) { best = mid; lo = mid + 1; }
            else hi = mid - 1;
        }
        return best < 0 ? "" : values.get(key).get(best);
    }
}`,
  bug: {
    code: `while (lo <= hi) {
    int mid = lo + (hi - lo) / 2;
    if (ts.get(mid) <= t) return values.get(key).get(mid);
    else hi = mid - 1;
}
return "";`,
    question: 'With times [2, 5, 9] (red, blue, gold), what does get(k, 9) return?',
    correct: 'blue: mid = 1 (time 5) fits, so it returns at once without looking for the later gold at time 9.',
    wrong: ['gold, which is right.', 'red.', '"".'],
    explain: 'A fitting time is a candidate, not the answer. Remember it and keep looking right.',
  },
  why: {
    question: 'Why can set just append, with no sorting?',
    correct: 'Times passed to set only increase, so appending keeps each list in time order.',
    wrong: ['Lists sort themselves in Java.', 'get sorts the list before searching.', 'Order does not matter to binary search.'],
    explain: 'That rule makes every list sorted for free.',
  },
  pseudo: {
    decisions: [
      { label: 'map each key to a list of (time, value)', any: [/(map|dictionary|hash).{0,60}(list|pairs|array)/] },
      { label: 'binary search for the last time at or before t', any: [/(binary search|lo.{0,20}hi|mid)/] },
      { label: 'a fitting time is remembered, then look right', any: [/(remember|record|save|store|candidate|best).{0,60}(right|later|lo ?= ?mid ?\+ ?1)/] },
      { label: 'nothing fits: empty string', any: [/(empty|""|nothing)/] },
    ],
  },
  javaCheck: {
    must: [must(/Map\s*</, 'Map each key to its list of entries.'), must(/while\s*\(\s*\w+\s*<=\s*\w+\s*\)/, 'Binary search with lo <= hi.'), must(/""/, 'Return "" when nothing fits.')],
    custom(c) {
      if (/<=\s*\w+\s*\)\s*return\b/.test(c)) return 'A fitting time is only a candidate. Remember it and keep searching right.';
      if (!/\w+\s*=\s*mid\s*;/.test(c)) return 'Remember the fitting index (best = mid) before moving right.';
      return null;
    },
  },
};

// ---------------------------------------------------------------- Median of two sorted arrays

export const medianTwo: Problem<{ a: number[]; b: number[] }, number> = {
  id: 'median-two-sorted',
  pattern: 'bsearch',
  title: 'Median of two sorted arrays',
  level: 'Hard',
  summary: 'Binary search the cut.',
  takeaway: 'Cut the shorter array at i and the other at j = half - i. The cut is right when both left sides are ≤ both right sides. Left side too big: cut further left; too small: further right.',
  defaultInput: '[1, 4, 7] ; [2, 3, 8, 9]',
  secondInput: '[5] ; [1, 2]',
  custom: true,
  inputHint: 'two sorted lists split by ; (one may be []). Each must already be sorted; at most 10 values in total. Example: [2, 6] ; [1, 3, 5]',
  parse(t) {
    const p = splitParts(t, 2, '[sorted] ; [sorted]');
    if (!p.ok) return p;
    const lists: number[][] = [];
    for (const s of p.value) {
      if (s.replace(/\s/g, '') === '[]') {
        lists.push([]);
        continue;
      }
      const l = parseIntList(s, { minLen: 1, maxLen: 8, min: -99, max: 99 });
      if (!l.ok) return l;
      if (!isSortedAsc(l.value)) return { ok: false, error: 'Each list must already be sorted, smallest first. It will not be sorted for you.' };
      lists.push(l.value);
    }
    if (lists[0].length + lists[1].length === 0) return { ok: false, error: 'Both lists are empty: there is no median.' };
    if (lists[0].length + lists[1].length > 10) return { ok: false, error: 'At most 10 values in total.' };
    return { ok: true, value: { a: lists[0], b: lists[1] } };
  },
  trace({ a: a0, b: b0 }) {
    const swap = a0.length > b0.length;
    const A = swap ? b0 : a0;
    const B = swap ? a0 : b0;
    const m = A.length;
    const n = B.length;
    const half = Math.floor((m + n + 1) / 2);
    let lo = 0;
    let hi = m;
    const steps: Step[] = [];
    const show = (v: number) => (v === -Infinity ? '-∞' : v === Infinity ? '+∞' : String(v));
    const cutPic = (v: number[], cut: number, name: string) =>
      arr(v.length ? v : ['∅'], {
        label: `${name} (cut at ${cut})`,
        tones: v.length ? tones(v.length, Object.fromEntries(v.map((_, k) => [k, k < cut ? 'g' : 'n']))) : 'm',
      });
    const pic = (i: number, j: number, x: number, y: number) => [
      cutPic(A, i, swap ? 'second list (shorter)' : 'first list (shorter or equal)'),
      cutPic(B, j, swap ? 'first list' : 'second list'),
      note(`search i in ${x}..${y} · left side needs **${half}** values`),
    ];
    const r = (x: number, y: number) => `i range ${x}..${y}`;
    for (;;) {
      const i = Math.floor((lo + hi) / 2);
      const j = half - i;
      const aL = i > 0 ? A[i - 1] : -Infinity;
      const aR = i < m ? A[i] : Infinity;
      const bL = j > 0 ? B[j - 1] : -Infinity;
      const bR = j < n ? B[j] : Infinity;
      const ctx = `i = ${i}, j = ${half} - ${i} = ${j}. Left sides ${show(aL)} and ${show(bL)}; right sides ${show(aR)} and ${show(bR)}.`;
      if (aL <= bR && bL <= aR) {
        const med = (m + n) % 2 ? Math.max(aL, bL) : (Math.max(aL, bL) + Math.min(aR, bR)) / 2;
        const how = (m + n) % 2 ? `max(${show(aL)}, ${show(bL)})` : `(max(${show(aL)}, ${show(bL)}) + min(${show(aR)}, ${show(bR)})) / 2`;
        const wrong = (m + n) % 2 ? Math.min(aR, bR) : (Math.min(aL, bL) + Math.max(aR, bR)) / 2;
        steps.push({
          at: `i = ${i}, j = ${j}`,
          context: ctx,
          before: pic(i, j, lo, hi),
          after: [...pic(i, j, lo, hi), note(`Median: **${med}**`)],
          afterContext: `The cut is right; the median is ${med}.`,
          options: options({ text: `Both left sides ≤ both right sides: median = ${how} = ${med}.`, result: `returns ${med}` }, [
            { text: `Cut is right: median = ${(m + n) % 2 ? `min(${show(aR)}, ${show(bR)})` : `(min(${show(aL)}, ${show(bL)}) + max(${show(aR)}, ${show(bR)})) / 2`} = ${show(wrong)}.`, result: `returns ${show(wrong)} (wrong side)` },
            { text: 'Move the cut left: hi = i - 1.', result: r(lo, i - 1) },
            { text: 'Move the cut right: lo = i + 1.', result: r(i + 1, hi) },
          ]),
          explain: `Everything left of the cuts is ≤ everything right of them, so the left side is the smaller ${half} values.`,
          key: true,
        });
        return { steps, result: med };
      }
      const left = aL > bR;
      steps.push({
        at: `i = ${i}, j = ${j}`,
        context: ctx,
        before: pic(i, j, lo, hi),
        after: pic(left ? Math.floor((lo + i - 1) / 2) : Math.floor((i + 1 + hi) / 2), half - (left ? Math.floor((lo + i - 1) / 2) : Math.floor((i + 1 + hi) / 2)), left ? lo : i + 1, left ? i - 1 : hi),
        afterContext: left ? `hi = ${i - 1}.` : `lo = ${i + 1}.`,
        options: options(
          left ? { text: `${show(aL)} > ${show(bR)}: too much of the shorter list on the left; hi = i - 1.`, result: r(lo, i - 1) } : { text: `${show(bL)} > ${show(aR)}: too little of the shorter list on the left; lo = i + 1.`, result: r(i + 1, hi) },
          [
            left ? { text: `${show(aL)} > ${show(bR)}: lo = i + 1.`, result: r(i + 1, hi) } : { text: `${show(bL)} > ${show(aR)}: hi = i - 1.`, result: r(lo, i - 1) },
            { text: 'The cut is right: compute the median.', result: 'returns early' },
            left ? { text: `${show(aL)} > ${show(bR)}: hi = i.`, result: r(lo, i) + ' (i kept)' } : { text: `${show(bL)} > ${show(aR)}: lo = i.`, result: r(i, hi) + ' (i kept)' },
          ]
        ),
        explain: left ? `${show(aL)} on the left is bigger than ${show(bR)} on the right, so fewer values from the shorter list belong on the left.` : `${show(bL)} on the left is bigger than ${show(aR)} on the right, so more values from the shorter list belong on the left.`,
        key: true,
      });
      if (left) hi = i - 1;
      else lo = i + 1;
    }
  },
  solve({ a, b }) {
    const all = [...a, ...b].sort((x, y) => x - y);
    const k = all.length;
    return k % 2 ? all[(k - 1) / 2] : (all[k / 2 - 1] + all[k / 2]) / 2;
  },
  hint: 'Is a value on the left of the cut bigger than one on the right? Which way must the cut move?',
  java: `double findMedianSortedArrays(int[] a, int[] b) {
    if (a.length > b.length) return findMedianSortedArrays(b, a);   // search the shorter one
    int m = a.length, n = b.length, half = (m + n + 1) / 2;
    int lo = 0, hi = m;
    while (lo <= hi) {
        int i = (lo + hi) / 2, j = half - i;
        int aL = i > 0 ? a[i - 1] : Integer.MIN_VALUE;
        int aR = i < m ? a[i] : Integer.MAX_VALUE;
        int bL = j > 0 ? b[j - 1] : Integer.MIN_VALUE;
        int bR = j < n ? b[j] : Integer.MAX_VALUE;
        if (aL <= bR && bL <= aR) {
            if ((m + n) % 2 == 1) return Math.max(aL, bL);
            return (Math.max(aL, bL) + Math.min(aR, bR)) / 2.0;
        }
        if (aL > bR) hi = i - 1;
        else lo = i + 1;
    }
    throw new IllegalArgumentException("inputs must be sorted");
}`,
  bug: {
    code: `int m = a.length, n = b.length, half = (m + n + 1) / 2;
int lo = 0, hi = m;
while (lo <= hi) {
    int i = (lo + hi) / 2, j = half - i;
    // ... same checks as the right answer ...
}`,
    question: 'This version drops the "search the shorter array" swap. What can go wrong?',
    correct: 'When a is longer, j = half - i can go below 0 or above b.length, so it reads outside b.',
    wrong: ['Nothing; it is only slower.', 'The median is off by 0.5.', 'It loops forever on equal values.'],
    explain: 'Searching the shorter array keeps j between 0 and n for every i.',
  },
  why: {
    question: 'Why use -∞ and +∞ at the edges?',
    correct: 'A cut at the very start or end has nothing on one side; ±∞ makes the comparisons pass without special cases.',
    wrong: ['To mark the median.', 'To sort the arrays.', 'Because Java has no 0.'],
    explain: 'They stand for "no value on this side".',
  },
  pseudo: {
    decisions: [
      { label: 'binary search a cut in the shorter array', any: [/(shorter|smaller).{0,40}(array|list)/] },
      { label: 'the other cut is half minus i', any: [/(half|total).{0,30}(minus|-)/] },
      { label: 'check both left sides ≤ both right sides', any: [/(left|max).{0,60}(<=|≤|at most|less|smaller).{0,40}(right|min)/] },
      { label: 'move the cut by which side is too big', any: [/(move|shift|go).{0,30}(left|right)|(hi|lo) ?= ?i ?[-+] ?1/] },
    ],
    reject: [{ re: /\b(merge|combine) (the|both)|\bsort (them|both|all)/, msg: 'Merging works but is O(m + n). This problem wants the cut search.' }],
  },
  javaCheck: {
    must: [must(/while\s*\(/, 'Binary search the cut with a loop.'), must(/MIN_VALUE|NEGATIVE_INFINITY|MAX_VALUE|POSITIVE_INFINITY/, 'Use -∞/+∞ when a side of the cut is empty.')],
    mustNot: [must(/Arrays\s*\.\s*sort|\.sort\s*\(/, 'Do not merge and sort: search the cut.')],
    custom(c) {
      if (!/\.length\s*>\s*\w+\s*\.length|\.length\s*<\s*\w+\s*\.length|Math\s*\.\s*min\s*\(\s*\w+\s*\.length/.test(c)) return 'Search the shorter array (swap if the first is longer).';
      if (!/2\.0|\(double\)|\/\s*2d/.test(c)) return 'For an even total, average as a double: / 2.0.';
      return null;
    },
  },
};
