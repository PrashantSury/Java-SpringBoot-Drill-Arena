import type { Parsed, Problem, Step, Trace } from '../types';
import { arr, chips, grid, note, parseInt1, parseIntList, splitParts, tones } from '../lib';
import { must } from './common';
import { mk } from './kit';

// ---------------------------------------------------------------- shared helpers

/** Longest trace we allow, so a round stays playable. */
const CAP = 40;
function capped<T>(v: T, trace: (x: T) => Trace<unknown>): Parsed<T> {
  const n = trace(v).steps.length;
  if (n > CAP) return { ok: false, error: `That input needs ${n} steps; pick a smaller one (at most ${CAP}).` };
  return { ok: true, value: v };
}
const S = (a: (string | number)[]) => `[${a.join(', ')}]`;
/** Order-free form of a list of answers, so trace and solve can be compared. */
const canon = (sets: (string | number)[][]) => `[${sets.map(S).sort().join(', ')}]`;
const found = (f: (string | number)[][]) => chips('found', f.length ? f.map(S) : ['—']);
const pathChips = (p: (string | number)[]) => chips('path', p.length ? p : ['—']);
const numsPic = (a: number[], i: number, label = 'nums', used: number[] = []) =>
  arr(a, {
    label,
    pointers: i >= 0 && i < a.length ? [{ i, label: 'i' }] : [],
    tones: tones(a.length, Object.fromEntries(used.map((u) => [u, 'g' as const]))),
  });

function distinctList(t: string, o: { min: number; max: number; minLen: number; maxLen: number }): Parsed<number[]> {
  const a = parseIntList(t, o);
  if (!a.ok) return a;
  if (new Set(a.value).size !== a.value.length) return { ok: false, error: 'Use distinct values.' };
  return a;
}

// ---------------------------------------------------------------- Subsets

function subsetsTrace(nums: number[]): Trace<string> {
  const steps: Step[] = [];
  const out: number[][] = [];
  const path: number[] = [];
  const n = nums.length;
  const go = (i: number) => {
    if (i === n) {
      const rec = [...path];
      steps.push(
        mk({
          at: `record ${S(rec)}`,
          context: `Past the last index with path ${S(rec)}.`,
          before: [numsPic(nums, -1), pathChips(rec), found(out)],
          after: [numsPic(nums, -1), pathChips(rec), found([...out, rec])],
          afterContext: `Recorded ${S(rec)}; ${out.length + 1} found.`,
          right: { text: `Every value is decided: record ${S(rec)}.`, result: `found + ${S(rec)}` },
          wrong: [{ text: 'Keep going to the next index.', result: `index ${n + 1} (out of range)` }],
          explain: 'A leaf is one complete take/leave choice for every value.',
          key: false,
        })
      );
      out.push(rec);
      return;
    }
    const v = nums[i];
    const p0 = [...path];
    steps.push(
      mk({
        at: `take ${v}`,
        context: `At index ${i} (value ${v}) with path ${S(p0)}.`,
        before: [numsPic(nums, i), pathChips(p0), found(out)],
        after: [numsPic(nums, i + 1), pathChips([...p0, v]), found(out)],
        afterContext: `Path ${S([...p0, v])}; next index ${i + 1}.`,
        right: { text: `Take ${v}: path ${S([...p0, v])}, then go to index ${i + 1}.`, result: `path ${S([...p0, v])}, next index ${i + 1}` },
        wrong: [
          { text: `Take ${v} and stay at index ${i}.`, result: `path ${S([...p0, v])}, next index ${i} (${v} again)` },
          { text: `Record ${S(p0)} and return.`, result: `found + ${S(p0)} (stopped at index ${i})` },
          ...(i + 2 <= n ? [{ text: `Take ${v} and jump to index ${i + 2}.`, result: `path ${S([...p0, v])}, next index ${i + 2} (skips ${nums[i + 1]})` }] : []),
        ],
        explain: 'Choose: first explore every subset that contains this value.',
      })
    );
    path.push(v);
    go(i + 1);
    path.pop();
    steps.push(
      mk({
        at: `leave ${v}`,
        context: `Back at index ${i}: every subset with ${v} (and path ${S(p0)}) is done. Path is still ${S([...p0, v])}.`,
        before: [numsPic(nums, i), pathChips([...p0, v]), found(out)],
        after: [numsPic(nums, i + 1), pathChips(p0), found(out)],
        afterContext: `Path ${S(p0)} without ${v}; next index ${i + 1}.`,
        right: { text: `Undo: pop ${v}, then explore index ${i + 1} without it.`, result: `path ${S(p0)}, next index ${i + 1}` },
        wrong: [
          { text: `Keep ${v} in the path and go on.`, result: `path ${S([...p0, v])}, next index ${i + 1} (not undone)` },
          { text: 'Return to the caller now.', result: `back up (subsets without ${v} missed)` },
        ],
        explain: 'Undo the choice so the other branch starts from the same path.',
      })
    );
    go(i + 1);
  };
  go(0);
  return { steps, result: canon(out) };
}

export const subsets: Problem<number[], string> = {
  id: 'subsets',
  pattern: 'backtracking',
  title: 'Subsets',
  level: 'Medium',
  summary: 'Take it or leave it.',
  takeaway: 'Walk the values in order. At each one, first take it and explore, then undo (pop it) and explore without it. When the index passes the end, the path is one subset. n values give 2ⁿ subsets.',
  defaultInput: '[4, 7, 2]',
  secondInput: '[-3, 8]',
  custom: true,
  inputHint: '1 to 3 distinct numbers from -20 to 20. Example: [6, 1]',
  parse: (t) => distinctList(t, { minLen: 1, maxLen: 3, min: -20, max: 20 }),
  trace: subsetsTrace,
  solve(nums) {
    const all: number[][] = [];
    for (let m = 0; m < 1 << nums.length; m++) all.push(nums.filter((_, i) => m & (1 << i)));
    return canon(all);
  },
  hint: 'Every value has exactly two fates. How do you try both without copying the path each time?',
  java: `List<List<Integer>> subsets(int[] nums) {
    List<List<Integer>> out = new ArrayList<>();
    go(nums, 0, new ArrayList<>(), out);
    return out;
}
void go(int[] nums, int i, List<Integer> path, List<List<Integer>> out) {
    if (i == nums.length) {
        out.add(new ArrayList<>(path));
        return;
    }
    path.add(nums[i]);
    go(nums, i + 1, path, out);
    path.remove(path.size() - 1);
    go(nums, i + 1, path, out);
}`,
  bug: {
    code: `void go(int[] nums, int i, List<Integer> path, List<List<Integer>> out) {
    if (i == nums.length) {
        out.add(new ArrayList<>(path));
        return;
    }
    path.add(nums[i]);
    go(nums, i + 1, path, out);
    go(nums, i + 1, path, out);
}`,
    question: 'What goes wrong for [4, 7]?',
    correct: 'The value is never popped, so the "leave it" branch still contains it: it records [4, 7], [4, 7], [4, 7, 7], [4, 7, 7] instead of [4, 7], [4], [7], [].',
    wrong: ['Nothing: the output is right.', 'It records only [].', 'It loops forever.'],
    explain: 'Choose, explore, undo: remove the value before the second call.',
  },
  why: {
    question: 'Why copy the path when recording it?',
    correct: 'The same path list keeps changing as the search goes on; without a copy every recorded subset would end up as the same final list.',
    wrong: ['Copying sorts it.', 'Java lists cannot be stored twice.', 'It makes the search faster.'],
    explain: 'Record a snapshot, keep mutating the working path.',
  },
  pseudo: {
    decisions: [
      { label: 'take the value and recurse', any: [/(take|include|add|choose|pick).{0,40}(recurs|explore|next|call)/] },
      { label: 'undo (pop) it and recurse without it', any: [/(pop|remove|undo|backtrack|exclude|leave|skip|without)/] },
      { label: 'record when past the end', any: [/(end|last|length|==\s*n|all (values|elements)|leaf).{0,40}(record|add|save|copy|result)/, /(record|add|save).{0,40}(copy|snapshot)/] },
    ],
  },
  javaCheck: {
    must: [must(/\.\s*remove\s*\(|\.\s*removeLast\s*\(|\.\s*pop\s*\(/, 'Undo the choice: remove the value before exploring without it.')],
  },
};

// ---------------------------------------------------------------- Combination sum

function comboSumTrace({ c, target }: { c: number[]; target: number }): Trace<string> {
  const steps: Step[] = [];
  const out: number[][] = [];
  const path: number[] = [];
  const go = (start: number, remain: number) => {
    if (remain === 0) {
      const rec = [...path];
      steps.push(
        mk({
          at: `record ${S(rec)}`,
          context: `Path ${S(rec)} leaves 0 to reach ${target}.`,
          before: [numsPic(c, -1, 'candidates'), pathChips(rec), chips('remain', [0]), found(out)],
          after: [numsPic(c, -1, 'candidates'), pathChips(rec), chips('remain', [0]), found([...out, rec])],
          afterContext: `Recorded ${S(rec)}.`,
          right: { text: `remain is 0: record ${S(rec)} and go back.`, result: `found + ${S(rec)}` },
          wrong: [{ text: `Keep adding ${c[start]}.`, result: `remain ${-c[start]} (overshoots)` }],
          explain: 'The sum is exactly the target.',
          key: false,
        })
      );
      out.push(rec);
      return;
    }
    for (let j = start; j < c.length; j++) {
      const v = c[j];
      const p0 = [...path];
      if (v > remain) {
        steps.push(
          mk({
            at: `stop at ${v}`,
            context: `Path ${S(p0)}, remain ${remain}; next candidate ${v}.`,
            before: [numsPic(c, j, 'candidates'), pathChips(p0), chips('remain', [remain]), found(out)],
            after: [numsPic(c, -1, 'candidates'), pathChips(p0), note(`${v} > ${remain}: this level is done.`), found(out)],
            afterContext: `Level with path ${S(p0)} is finished.`,
            right: { text: `${v} > ${remain}: stop this loop; every later candidate is bigger too.`, result: `back up from ${S(p0)}` },
            wrong: [
              { text: `Take ${v} anyway.`, result: `path ${S([...p0, v])}, remain ${remain - v} (negative)` },
              ...(j + 1 < c.length ? [{ text: `Skip ${v} and try ${c[j + 1]}.`, result: `tries ${c[j + 1]} (sorted, so also too big)` }] : []),
            ],
            explain: 'The candidates are sorted, so once one is too big the rest are too.',
          })
        );
        return;
      }
      steps.push(
        mk({
          at: `take ${v}`,
          context: `Path ${S(p0)}, remain ${remain}; trying candidate ${v} (index ${j}).`,
          before: [numsPic(c, j, 'candidates'), pathChips(p0), chips('remain', [remain]), found(out)],
          after: [numsPic(c, j, 'candidates'), pathChips([...p0, v]), chips('remain', [remain - v]), found(out)],
          afterContext: `Path ${S([...p0, v])}, remain ${remain - v}; next start stays at ${v}.`,
          right: { text: `Take ${v}: remain ${remain - v}; recurse starting from ${v} again (reuse allowed).`, result: `path ${S([...p0, v])}, remain ${remain - v}, start ${v}` },
          wrong: [
            ...(j + 1 < c.length ? [{ text: `Take ${v} and recurse from ${c[j + 1]} (no reuse).`, result: `path ${S([...p0, v])}, remain ${remain - v}, start ${c[j + 1]}` }] : [{ text: `Take ${v} and recurse with nothing left to try.`, result: `path ${S([...p0, v])}, remain ${remain - v}, start (end)` }]),
            ...(j > 0 ? [{ text: `Take ${v} and recurse from ${c[0]} (the start).`, result: `path ${S([...p0, v])}, remain ${remain - v}, start ${c[0]} (repeats in other orders)` }] : []),
          ],
          explain: 'Staying on the same index lets a value repeat; never going back to earlier ones avoids the same combination in another order.',
        })
      );
      path.push(v);
      go(j, remain - v);
      path.pop();
    }
  };
  go(0, target);
  return { steps, result: canon(out) };
}

export const combinationSum: Problem<{ c: number[]; target: number }, string> = {
  id: 'combination-sum',
  pattern: 'backtracking',
  title: 'Combination sum',
  level: 'Medium',
  summary: 'Reuse allowed: stay on the same index.',
  takeaway: 'Sort the candidates. At each level loop from the current index: take a candidate and recurse from the same index (it may repeat), never from an earlier one (no reordered duplicates). Stop the loop as soon as a candidate is bigger than what remains.',
  defaultInput: '[3, 5, 2] ; 8',
  secondInput: '[4, 7] ; 7',
  custom: true,
  inputHint: '[distinct candidates from 2 to 9] ; target from 1 to 12, with up to 4 candidates. Example: [2, 5] ; 7',
  parse(t) {
    const parts = splitParts(t, 2, '[candidates] ; target   e.g. [2, 5] ; 7');
    if (!parts.ok) return parts;
    const c = distinctList(parts.value[0], { minLen: 1, maxLen: 4, min: 2, max: 9 });
    if (!c.ok) return c;
    const target = parseInt1(parts.value[1], 'target', 1, 12);
    if (!target.ok) return target;
    return capped({ c: [...c.value].sort((a, b) => a - b), target: target.value }, comboSumTrace);
  },
  trace: comboSumTrace,
  solve({ c, target }) {
    const out: number[][] = [];
    const counts = (i: number, remain: number, acc: number[]) => {
      if (i === c.length) {
        if (remain === 0) out.push([...acc]);
        return;
      }
      for (let k = 0; k * c[i] <= remain; k++) counts(i + 1, remain - k * c[i], [...acc, ...Array(k).fill(c[i])]);
    };
    counts(0, target, []);
    return canon(out);
  },
  hint: 'How do you allow a value to repeat without also producing [2, 3] and [3, 2]?',
  java: `List<List<Integer>> combinationSum(int[] c, int target) {
    Arrays.sort(c);
    List<List<Integer>> out = new ArrayList<>();
    go(c, 0, target, new ArrayList<>(), out);
    return out;
}
void go(int[] c, int start, int remain, List<Integer> path, List<List<Integer>> out) {
    if (remain == 0) {
        out.add(new ArrayList<>(path));
        return;
    }
    for (int j = start; j < c.length; j++) {
        if (c[j] > remain) break;
        path.add(c[j]);
        go(c, j, remain - c[j], path, out);
        path.remove(path.size() - 1);
    }
}`,
  bug: {
    code: `for (int j = start; j < c.length; j++) {
    if (c[j] > remain) break;
    path.add(c[j]);
    go(c, j + 1, remain - c[j], path, out);
    path.remove(path.size() - 1);
}`,
    question: 'For [2, 3, 5] and target 8, what is missing?',
    correct: '[2, 2, 2, 2] and [2, 3, 3]: recursing from j + 1 means no value can be used twice; only [3, 5] is found.',
    wrong: ['Nothing is missing.', 'Only [3, 5].', 'It also finds [5, 3].'],
    explain: 'Reuse is allowed: recurse from j, not j + 1.',
  },
  why: {
    question: 'Why recurse from j and never from an earlier index?',
    correct: 'From j a value may repeat; never going back keeps each combination in one (non-decreasing) order, so no duplicates.',
    wrong: ['Because earlier values are already used up.', 'Because the array is reversed.', 'To make the recursion shorter only.'],
    explain: 'Start index = "values allowed from here on".',
  },
  pseudo: {
    decisions: [
      { label: 'loop over candidates from the current index', any: [/(loop|for each|try each|iterate).{0,40}(start|index|from)/, /from (the )?(same|current) index/] },
      { label: 'recurse on the same index (reuse)', any: [/(same|current) (index|candidate|position)|reuse|stay|again/] },
      { label: 'record when remain is 0; stop when too big', any: [/(remain|target|sum).{0,30}(0|zero)/, /(too big|bigger|greater|exceeds|> remain|break)/] },
    ],
  },
  javaCheck: {
    must: [must(/\w+\s*\(\s*\w+\s*,\s*j\s*,|\w+\s*\(\s*\w+\s*,\s*i\s*,/, 'Recurse from the same index j so a value can repeat.')],
    mustNot: [must(/\w+\s*\(\s*\w+\s*,\s*[ij]\s*\+\s*1\s*,\s*\w+\s*-/, 'j + 1 forbids reuse; recurse from j.')],
  },
};

// ---------------------------------------------------------------- Permutations

function permTrace(nums: number[]): Trace<string> {
  const steps: Step[] = [];
  const out: number[][] = [];
  const path: number[] = [];
  const used: boolean[] = nums.map(() => false);
  const go = () => {
    if (path.length === nums.length) {
      const rec = [...path];
      steps.push(
        mk({
          at: `record ${S(rec)}`,
          context: `Path ${S(rec)} uses every value.`,
          before: [numsPic(nums, -1, 'nums', nums.map((_, i) => i)), pathChips(rec), found(out)],
          after: [numsPic(nums, -1, 'nums', nums.map((_, i) => i)), pathChips(rec), found([...out, rec])],
          afterContext: `Recorded ${S(rec)}.`,
          right: { text: `All ${nums.length} used: record ${S(rec)}.`, result: `found + ${S(rec)}` },
          wrong: [{ text: `Pick ${rec[0]} again.`, result: `path ${S([...rec, rec[0]])} (repeat)` }],
          explain: 'A full-length path is one ordering.',
          key: false,
        })
      );
      out.push(rec);
      return;
    }
    for (let j = 0; j < nums.length; j++) {
      if (used[j]) continue;
      const v = nums[j];
      const p0 = [...path];
      const usedIdx = used.map((u, i) => (u ? i : -1)).filter((i) => i >= 0);
      const anyUsed = usedIdx.length ? nums[usedIdx[0]] : null;
      steps.push(
        mk({
          at: `pick ${v}`,
          context: `Position ${p0.length} of ${nums.length}; path ${S(p0)}; used ${S(usedIdx.map((i) => nums[i]))}. Next unused to try: ${v}.`,
          before: [numsPic(nums, j, 'nums', usedIdx), pathChips(p0), found(out)],
          after: [numsPic(nums, j, 'nums', [...usedIdx, j]), pathChips([...p0, v]), found(out)],
          afterContext: `Path ${S([...p0, v])}; ${v} is marked used until we come back.`,
          right: { text: `Pick ${v}: mark it used, recurse, then unmark and pop it.`, result: `path ${S([...p0, v])}, used + ${v}` },
          wrong: [
            ...(anyUsed !== null ? [{ text: `Pick ${anyUsed} (already in the path).`, result: `path ${S([...p0, anyUsed])} (repeat)` }] : []),
            { text: `Pick ${v} but never unmark it.`, result: `path ${S([...p0, v])}, ${v} stays used (later orders lost)` },
            { text: `Record ${S(p0)} now.`, result: `found + ${S(p0)} (too short)` },
          ],
          explain: 'Any unused value may go in the next position; the used marks stop repeats.',
        })
      );
      used[j] = true;
      path.push(v);
      go();
      path.pop();
      used[j] = false;
    }
  };
  go();
  return { steps, result: canon(out) };
}

export const permutations: Problem<number[], string> = {
  id: 'permutations',
  pattern: 'backtracking',
  title: 'Permutations',
  level: 'Medium',
  summary: 'Pick an unused value at each level.',
  takeaway: 'Fill positions one by one. At each level try every value not yet used: mark it, recurse, then unmark and pop it so the next try starts clean. A full-length path is one permutation; n values give n! of them.',
  defaultInput: '[9, 1, 5]',
  secondInput: '[6, 2]',
  custom: true,
  inputHint: '1 to 3 distinct numbers from -20 to 20. Example: [4, 9]',
  parse: (t) => distinctList(t, { minLen: 1, maxLen: 3, min: -20, max: 20 }),
  trace: permTrace,
  solve(nums) {
    const out: number[][] = [];
    const heap = (a: number[], k: number) => {
      if (k <= 1) {
        out.push([...a]);
        return;
      }
      for (let i = 0; i < k; i++) {
        heap(a, k - 1);
        const j = k % 2 ? 0 : i;
        [a[j], a[k - 1]] = [a[k - 1], a[j]];
      }
    };
    heap([...nums], nums.length);
    return canon(out);
  },
  hint: 'What do you need to remember so a value is not used twice in one ordering?',
  java: `List<List<Integer>> permute(int[] nums) {
    List<List<Integer>> out = new ArrayList<>();
    go(nums, new boolean[nums.length], new ArrayList<>(), out);
    return out;
}
void go(int[] nums, boolean[] used, List<Integer> path, List<List<Integer>> out) {
    if (path.size() == nums.length) {
        out.add(new ArrayList<>(path));
        return;
    }
    for (int j = 0; j < nums.length; j++) {
        if (used[j]) continue;
        used[j] = true;
        path.add(nums[j]);
        go(nums, used, path, out);
        path.remove(path.size() - 1);
        used[j] = false;
    }
}`,
  bug: {
    code: `for (int j = 0; j < nums.length; j++) {
    if (used[j]) continue;
    used[j] = true;
    path.add(nums[j]);
    go(nums, used, path, out);
    path.remove(path.size() - 1);
}`,
    question: 'For [9, 1, 5], how many permutations does this record?',
    correct: '1: used[j] is never reset, so after the first full path every value stays "used" and nothing else can be built.',
    wrong: ['6, which is right.', '3.', '0.'],
    explain: 'Undo both parts of the choice: pop the value and set used[j] = false.',
  },
  why: {
    question: 'Why loop from 0 at every level (not from a start index)?',
    correct: 'Order matters in a permutation: any unused value can go in any position, including ones before the last pick.',
    wrong: ['Because the input is sorted.', 'To avoid duplicates.', 'Because start indices only work for strings.'],
    explain: 'A start index is for combinations, where order does not matter.',
  },
  pseudo: {
    decisions: [
      { label: 'try every unused value at each position', any: [/(unused|not used|not yet used|available|used\s*\[)/] },
      { label: 'mark, recurse, then unmark and pop', any: [/(unmark|undo|backtrack|pop|remove|reset|false)/] },
      { label: 'record when the path is full', any: [/(full|length|size|all (values|used)|==\s*n).{0,40}(record|add|save|copy|result)/] },
    ],
  },
  javaCheck: {
    must: [must(/used\s*\[\s*\w+\s*\]\s*=\s*false|\w+\s*\[\s*\w+\s*\]\s*=\s*false/, 'Unmark the value after the recursive call (used[j] = false).')],
  },
};

// ---------------------------------------------------------------- Subsets II and Combination sum II (sorted, skip repeats per level)

function dupTrace(a: number[], target: number | null): Trace<string> {
  const steps: Step[] = [];
  const out: number[][] = [];
  const path: number[] = [];
  const pic = (j: number, p: number[], rem: number | null, f: number[][], extra?: string) => [
    numsPic(a, j, target === null ? 'nums (sorted)' : 'candidates (sorted)'),
    pathChips(p),
    ...(rem !== null ? [chips('remain', [rem])] : []),
    found(f),
    ...(extra ? [note(extra)] : []),
  ];
  const go = (start: number, remain: number | null) => {
    if (target === null || remain === 0) {
      const rec = [...path];
      steps.push(
        mk({
          at: `record ${S(rec)}`,
          context: target === null ? `Every path is a subset; path ${S(rec)}.` : `Path ${S(rec)} reaches ${target} exactly.`,
          before: pic(-1, rec, remain, out),
          after: pic(-1, rec, remain, [...out, rec]),
          afterContext: `Recorded ${S(rec)}.`,
          right: { text: `Record ${S(rec)}.`, result: `found + ${S(rec)}` },
          wrong: [{ text: `Do not record ${S(rec)}.`, result: `found unchanged (${S(rec)} lost)` }],
          explain: target === null ? 'In this loop form every node of the search is a subset.' : 'The sum is exactly the target.',
          key: false,
        })
      );
      out.push(rec);
      if (target !== null) return;
    }
    for (let j = start; j < a.length; j++) {
      const v = a[j];
      const p0 = [...path];
      const rem = remain === null ? null : remain - v;
      if (j > start && a[j] === a[j - 1]) {
        steps.push(
          mk({
            at: `skip repeat ${v}`,
            context: `Same level (start ${start}), path ${S(p0)}; index ${j} holds ${v}, same as index ${j - 1}.`,
            before: pic(j, p0, remain, out),
            after: pic(j + 1 < a.length ? j + 1 : -1, p0, remain, out, `Skipped the second ${v} at this level.`),
            afterContext: `${v} skipped; next index ${j + 1}.`,
            right: { text: `Skip it: ${v} was already tried at this level.`, result: `skip index ${j}` },
            wrong: [{ text: `Take this ${v} as well.`, result: `path ${S([...p0, v])} (repeats a combination)` }],
            explain: 'Two equal values in the same position would build the same answers twice.',
          })
        );
        continue;
      }
      if (rem !== null && rem < 0) {
        steps.push(
          mk({
            at: `stop at ${v}`,
            context: `Path ${S(p0)}, remain ${remain}; next candidate ${v}.`,
            before: pic(j, p0, remain, out),
            after: pic(-1, p0, remain, out, `${v} > ${remain}: this level is done.`),
            afterContext: `Level with path ${S(p0)} is finished.`,
            right: { text: `${v} > ${remain}: stop this loop; the rest are no smaller.`, result: `back up from ${S(p0)}` },
            wrong: [{ text: `Take ${v} anyway.`, result: `path ${S([...p0, v])}, remain ${rem} (negative)` }],
            explain: 'Sorted order means nothing after this fits either.',
          })
        );
        return;
      }
      const deepRepeat = j === start && j > 0 && a[j] === a[j - 1];
      steps.push(
        mk({
          at: `take ${v}`,
          context: `Level start ${start}, path ${S(p0)}${remain === null ? '' : `, remain ${remain}`}; index ${j} holds ${v}.`,
          before: pic(j, p0, remain, out),
          after: pic(j, [...p0, v], rem, out),
          afterContext: `Path ${S([...p0, v])}${rem === null ? '' : `, remain ${rem}`}; recurse from index ${j + 1}.`,
          right: { text: `Take ${v}${rem === null ? '' : ` (remain ${rem})`} and recurse from index ${j + 1}.`, result: `path ${S([...p0, v])}, next start ${j + 1}` },
          wrong: [
            ...(deepRepeat ? [{ text: `Skip it: ${v} equals the value before it.`, result: `skip index ${j} (it is first at this level)` }] : []),
            { text: `Take ${v} and recurse from index ${j} (reuse).`, result: `path ${S([...p0, v])}, next start ${j} (${v} reused)` },
            ...(j > start ? [{ text: `Take ${v} and recurse from index ${start}.`, result: `path ${S([...p0, v])}, next start ${start} (earlier values again)` }] : []),
          ],
          explain: deepRepeat ? `This ${v} is the first one tried at this level (it is one level deeper than the previous ${v}), so it is allowed.` : 'Each index is used at most once, so recurse past it.',
        })
      );
      path.push(v);
      go(j + 1, rem);
      path.pop();
    }
  };
  go(0, target);
  return { steps, result: canon(out) };
}

export const subsetsII: Problem<number[], string> = {
  id: 'subsets-ii',
  pattern: 'backtracking',
  title: 'Subsets II',
  level: 'Medium',
  summary: 'Skip a repeat at the same level.',
  takeaway: 'Sort first so equal values sit together. Every node of the search is a subset. In each level\'s loop, skip a value equal to the one just before it at that same level (j > start): it would start the same subsets again. One level deeper, the same value is fine.',
  defaultInput: '[3, 1, 3]',
  secondInput: '[6, 6]',
  custom: true,
  inputHint: '1 to 4 numbers from -9 to 9, repeats allowed. Example: [2, 5, 2]',
  parse(t) {
    const a = parseIntList(t, { minLen: 1, maxLen: 4, min: -9, max: 9 });
    if (!a.ok) return a;
    return capped([...a.value].sort((x, y) => x - y), (v) => dupTrace(v, null));
  },
  trace: (a) => dupTrace(a, null),
  solve(a) {
    const seen = new Set<string>();
    const all: number[][] = [];
    for (let m = 0; m < 1 << a.length; m++) {
      const sub = a.filter((_, i) => m & (1 << i));
      const k = S(sub);
      if (!seen.has(k)) {
        seen.add(k);
        all.push(sub);
      }
    }
    return canon(all);
  },
  hint: 'After sorting, where exactly would a duplicate subset start being built?',
  java: `List<List<Integer>> subsetsWithDup(int[] nums) {
    Arrays.sort(nums);
    List<List<Integer>> out = new ArrayList<>();
    go(nums, 0, new ArrayList<>(), out);
    return out;
}
void go(int[] nums, int start, List<Integer> path, List<List<Integer>> out) {
    out.add(new ArrayList<>(path));
    for (int j = start; j < nums.length; j++) {
        if (j > start && nums[j] == nums[j - 1]) continue;
        path.add(nums[j]);
        go(nums, j + 1, path, out);
        path.remove(path.size() - 1);
    }
}`,
  bug: {
    code: `for (int j = start; j < nums.length; j++) {
    if (j > 0 && nums[j] == nums[j - 1]) continue;
    path.add(nums[j]);
    go(nums, j + 1, path, out);
    path.remove(path.size() - 1);
}`,
    question: 'For [3, 1, 3] (sorted [1, 3, 3]), which subset is missing?',
    correct: '[1, 3, 3] and [3, 3]: j > 0 also skips the second 3 one level deeper, where it is allowed.',
    wrong: ['None: the output is right.', '[] only.', '[1] only.'],
    explain: 'Skip only repeats at the same level: j > start.',
  },
  why: {
    question: 'Why sort before searching?',
    correct: 'Equal values become neighbours, so "same as the previous value at this level" is a simple check.',
    wrong: ['Subsets must be printed in order.', 'Sorting removes the duplicates.', 'Backtracking needs sorted input to stop.'],
    explain: 'Without sorting, equal values can be far apart and the check misses them.',
  },
  pseudo: {
    decisions: [
      { label: 'sort first', any: [/sort/] },
      { label: 'skip a value equal to the previous one at the same level', any: [/(skip|continue|ignore).{0,60}(same|equal|duplicate|repeat)/, /(same|equal|duplicate|repeat).{0,60}(skip|continue|ignore)/] },
      { label: 'record every path and recurse from j + 1', any: [/(j|i|index)\s*\+\s*1|next index|after it/, /(every|each) (node|path|step).{0,30}(record|add|subset)/] },
    ],
  },
  javaCheck: {
    must: [must(/\w+\s*>\s*start\s*&&/, 'Skip repeats only at the same level: j > start && nums[j] == nums[j - 1].')],
  },
};

export const combinationSumII: Problem<{ c: number[]; target: number }, string> = {
  id: 'combination-sum-ii',
  pattern: 'backtracking',
  title: 'Combination sum II',
  level: 'Medium',
  summary: 'Each value once; skip repeats at the same level.',
  takeaway: 'Sort. Loop from start: skip a value equal to the previous one at the same level, stop when a value is bigger than what remains, otherwise take it and recurse from j + 1 (each index used once).',
  defaultInput: '[4, 1, 3, 1, 2] ; 5',
  secondInput: '[2, 2, 5] ; 4',
  custom: true,
  inputHint: '[candidates from 1 to 9, repeats allowed] ; target from 1 to 12, with up to 5 candidates. Example: [1, 2, 2, 4] ; 5',
  parse(t) {
    const parts = splitParts(t, 2, '[candidates] ; target   e.g. [1, 2, 2, 4] ; 5');
    if (!parts.ok) return parts;
    const c = parseIntList(parts.value[0], { minLen: 1, maxLen: 5, min: 1, max: 9 });
    if (!c.ok) return c;
    const target = parseInt1(parts.value[1], 'target', 1, 12);
    if (!target.ok) return target;
    return capped({ c: [...c.value].sort((a, b) => a - b), target: target.value }, (v) => dupTrace(v.c, v.target));
  },
  trace: ({ c, target }) => dupTrace(c, target),
  solve({ c, target }) {
    const seen = new Set<string>();
    const all: number[][] = [];
    for (let m = 0; m < 1 << c.length; m++) {
      const sub = c.filter((_, i) => m & (1 << i));
      if (sub.reduce((x, y) => x + y, 0) !== target) continue;
      const k = S(sub);
      if (!seen.has(k)) {
        seen.add(k);
        all.push(sub);
      }
    }
    return canon(all);
  },
  hint: 'Each candidate is used at most once, and equal candidates must not start the same combination twice.',
  java: `List<List<Integer>> combinationSum2(int[] c, int target) {
    Arrays.sort(c);
    List<List<Integer>> out = new ArrayList<>();
    go(c, 0, target, new ArrayList<>(), out);
    return out;
}
void go(int[] c, int start, int remain, List<Integer> path, List<List<Integer>> out) {
    if (remain == 0) {
        out.add(new ArrayList<>(path));
        return;
    }
    for (int j = start; j < c.length; j++) {
        if (j > start && c[j] == c[j - 1]) continue;
        if (c[j] > remain) break;
        path.add(c[j]);
        go(c, j + 1, remain - c[j], path, out);
        path.remove(path.size() - 1);
    }
}`,
  bug: {
    code: `for (int j = start; j < c.length; j++) {
    if (c[j] > remain) break;
    path.add(c[j]);
    go(c, j + 1, remain - c[j], path, out);
    path.remove(path.size() - 1);
}`,
    question: 'For [4, 1, 3, 1, 2] and target 5 (sorted [1, 1, 2, 3, 4]), what goes wrong?',
    correct: 'It records [1, 4] twice (once with each 1); [2, 3] and [1, 1, 3] are fine.',
    wrong: ['Nothing goes wrong.', 'It misses [1, 1, 3].', 'It records [5].'],
    explain: 'Skip a value equal to the previous one at the same level: j > start && c[j] == c[j - 1].',
  },
  why: {
    question: 'Why recurse from j + 1 here but from j in Combination sum?',
    correct: 'Here each candidate may be used once, so the next level must start after it; in Combination sum reuse is allowed.',
    wrong: ['Because this list is sorted and the other is not.', 'Because the target is smaller.', 'To skip duplicates.'],
    explain: 'The duplicate skip is a separate rule; j + 1 is about single use.',
  },
  pseudo: {
    decisions: [
      { label: 'sort first', any: [/sort/] },
      { label: 'skip a repeat at the same level', any: [/(skip|continue|ignore).{0,60}(same|equal|duplicate|repeat)/, /(same|equal|duplicate|repeat).{0,60}(skip|continue|ignore)/] },
      { label: 'recurse from j + 1 and stop when too big', any: [/(j|i|index)\s*\+\s*1|next index|once/, /(too big|bigger|greater|exceeds|break)/] },
    ],
  },
  javaCheck: {
    must: [must(/\w+\s*>\s*start\s*&&/, 'Skip repeats only at the same level: j > start && c[j] == c[j - 1].'), must(/\w+\s*\(\s*\w+\s*,\s*\w+\s*\+\s*1\s*,/, 'Each candidate is used once: recurse from j + 1.')],
  },
};

// ---------------------------------------------------------------- Word search

type Board = { b: string[][]; word: string };
const DIRS: [number, number, string][] = [
  [-1, 0, 'up'],
  [0, 1, 'right'],
  [1, 0, 'down'],
  [0, -1, 'left'],
];
const cellName = (r: number, c: number) => `(${r}, ${c})`;

function boardPic(b: string[][], path: [number, number][], at?: [number, number], dead: [number, number][] = []) {
  const t = b.map((row, r) =>
    row
      .map((_, c) => {
        if (at && at[0] === r && at[1] === c) return 'w';
        if (path.some(([pr, pc]) => pr === r && pc === c)) return 'g';
        if (dead.some(([pr, pc]) => pr === r && pc === c)) return 'x';
        return '.';
      })
      .join('')
  );
  return grid(b.map((row) => [...row]), t, b.map((_, r) => `r${r}`), b[0].map((_, c) => `c${c}`));
}

function wordTrace({ b, word }: Board): Trace<boolean> {
  const steps: Step[] = [];
  const R = b.length;
  const C = b[0].length;
  const path: [number, number][] = [];
  const dead: [number, number][] = [];
  const onPath = (r: number, c: number) => path.some(([pr, pc]) => pr === r && pc === c);
  const dfs = (r: number, c: number, k: number): boolean => {
    const p0 = path.map(([pr, pc]) => cellName(pr, pc));
    const last = k === word.length - 1;
    const nextCh = word[k + 1];
    const nbrs = DIRS.map(([dr, dc]) => [r + dr, c + dc] as [number, number]).filter(([nr, nc]) => nr >= 0 && nc >= 0 && nr < R && nc < C);
    const reused = path.length ? path.find(([pr, pc]) => !last && b[pr][pc] === nextCh && nbrs.some(([nr, nc]) => nr === pr && nc === pc)) : undefined;
    steps.push(
      mk({
        at: `match ${word[k]} at ${cellName(r, c)}`,
        context: `Looking for "${word[k]}" (letter ${k + 1} of ${word.length}); ${cellName(r, c)} holds "${b[r][c]}". Path ${p0.length ? p0.join(' → ') : 'empty'}.`,
        before: [boardPic(b, path, [r, c], dead), chips('word', word.split('').map((ch, i) => (i < k ? ch.toUpperCase() : ch)))],
        after: [boardPic(b, [...path, [r, c]], undefined, dead), chips('word', word.split('').map((ch, i) => (i <= k ? ch.toUpperCase() : ch)))],
        afterContext: last ? `All ${word.length} letters matched.` : `Matched "${word[k]}" at ${cellName(r, c)}; look around it for "${nextCh}".`,
        right: last ? { text: `"${word[k]}" was the last letter: return true.`, result: 'returns true' } : { text: `Mark ${cellName(r, c)} as used and try its 4 neighbours for "${nextCh}".`, result: `path + ${cellName(r, c)}, looking for "${nextCh}"` },
        wrong: [
          ...(last ? [] : [{ text: `Try the neighbours for "${nextCh}" without marking ${cellName(r, c)}.`, result: `looking for "${nextCh}" (${cellName(r, c)} could be reused)` }]),
          ...(reused ? [{ text: `Step back onto ${cellName(reused[0], reused[1])}, which also holds "${nextCh}".`, result: `reuses ${cellName(reused[0], reused[1])} (a cell twice)` }] : []),
          { text: 'Also try the 4 diagonal neighbours.', result: 'diagonal moves (not allowed)' },
          ...(!last ? [{ text: 'Return true: the first letters match.', result: 'returns true (word not finished)' }] : []),
        ],
        explain: last ? 'Every letter is matched along adjacent, unused cells.' : 'Marking stops the same cell from being used twice in one word.',
      })
    );
    if (last) return true;
    path.push([r, c]);
    for (const [nr, nc] of nbrs) {
      if (onPath(nr, nc) || b[nr][nc] !== nextCh) continue;
      if (dfs(nr, nc, k + 1)) return true;
    }
    path.pop();
    const p1 = path.map(([pr, pc]) => cellName(pr, pc));
    steps.push(
      mk({
        at: `dead end at ${cellName(r, c)}`,
        context: `No unused neighbour of ${cellName(r, c)} continues with "${nextCh}". Path ${[...p1, cellName(r, c)].join(' → ')}.`,
        before: [boardPic(b, [...path, [r, c]], [r, c], dead)],
        after: [boardPic(b, path, undefined, [...dead, [r, c]]), note(`${cellName(r, c)} is free again for other paths.`)],
        afterContext: `Back to ${p1.length ? p1[p1.length - 1] : 'the start scan'}; ${cellName(r, c)} unmarked.`,
        right: { text: `Unmark ${cellName(r, c)} and go back.`, result: `path ${p1.length ? p1.join(' → ') : 'empty'}, ${cellName(r, c)} free` },
        wrong: [
          { text: `Go back but leave ${cellName(r, c)} marked.`, result: `path ${p1.length ? p1.join(' → ') : 'empty'}, ${cellName(r, c)} blocked` },
          { text: 'Return false for the whole search.', result: 'returns false (other paths never tried)' },
        ],
        explain: 'Undo the mark so other paths may use this cell.',
      })
    );
    dead.push([r, c]);
    return false;
  };
  for (let r = 0; r < R; r++)
    for (let c = 0; c < C; c++) {
      if (b[r][c] !== word[0]) continue;
      if (dfs(r, c, 0)) return { steps, result: true };
    }
  steps.push(
    mk({
      at: 'no start left',
      context: `Every cell holding "${word[0]}" has been tried as a start.`,
      before: [boardPic(b, [], undefined, dead)],
      after: [boardPic(b, [], undefined, dead), note('No path spells the word.')],
      afterContext: 'The search is over: false.',
      right: { text: 'Return false.', result: 'returns false' },
      wrong: [{ text: 'Return true: some letters matched.', result: 'returns true (partial match)' }],
      explain: 'Only a full path counts.',
    })
  );
  return { steps, result: false };
}

export const wordSearch: Problem<Board, boolean> = {
  id: 'word-search',
  pattern: 'backtracking',
  title: 'Word search',
  level: 'Medium',
  summary: 'Mark, explore four ways, unmark.',
  takeaway: 'Start from every cell holding the first letter. On a match, mark the cell, try the four neighbours for the next letter, and unmark it on the way back so other paths can use it. Matching the last letter means true.',
  defaultInput: 'tar, axe, rat ; rate',
  secondInput: 'cat, oxe, gas ; tea',
  custom: true,
  inputHint: 'rows of lowercase letters separated by commas ; word. Up to 3 rows of up to 4 letters, word of 2 to 5 letters. Example: ab, cd ; abd',
  parse(t) {
    const parts = splitParts(t, 2, 'row, row ; word   e.g. ab, cd ; abd');
    if (!parts.ok) return parts;
    const rows = parts.value[0].split(',').map((x) => x.trim()).filter(Boolean);
    if (!rows.length || rows.length > 3) return { ok: false, error: 'Use 1 to 3 rows.' };
    if (rows.some((x) => !/^[a-z]{1,4}$/.test(x))) return { ok: false, error: 'Each row is 1 to 4 lowercase letters.' };
    if (new Set(rows.map((x) => x.length)).size !== 1) return { ok: false, error: 'All rows must have the same length.' };
    const word = parts.value[1].trim();
    if (!/^[a-z]{2,5}$/.test(word)) return { ok: false, error: 'The word is 2 to 5 lowercase letters.' };
    return capped({ b: rows.map((x) => x.split('')), word }, wordTrace);
  },
  trace: wordTrace,
  solve({ b, word }) {
    const R = b.length;
    const C = b[0].length;
    let states: { cell: number; mask: number }[] = [];
    for (let i = 0; i < R * C; i++) if (b[Math.floor(i / C)][i % C] === word[0]) states.push({ cell: i, mask: 1 << i });
    for (let k = 1; k < word.length && states.length; k++) {
      const next: { cell: number; mask: number }[] = [];
      for (const s of states) {
        const r = Math.floor(s.cell / C);
        const c = s.cell % C;
        for (const [dr, dc] of DIRS) {
          const nr = r + dr;
          const nc = c + dc;
          if (nr < 0 || nc < 0 || nr >= R || nc >= C) continue;
          const j = nr * C + nc;
          if (s.mask & (1 << j) || b[nr][nc] !== word[k]) continue;
          next.push({ cell: j, mask: s.mask | (1 << j) });
        }
      }
      states = next;
    }
    return states.length > 0;
  },
  hint: 'A cell may appear once per word. How do you remember that during one path, and forget it for the next?',
  java: `boolean exist(char[][] board, String word) {
    for (int r = 0; r < board.length; r++)
        for (int c = 0; c < board[0].length; c++)
            if (dfs(board, word, r, c, 0)) return true;
    return false;
}
boolean dfs(char[][] b, String w, int r, int c, int k) {
    if (r < 0 || c < 0 || r >= b.length || c >= b[0].length) return false;
    if (b[r][c] != w.charAt(k)) return false;
    if (k == w.length() - 1) return true;
    char saved = b[r][c];
    b[r][c] = '#';
    boolean ok = dfs(b, w, r + 1, c, k + 1) || dfs(b, w, r - 1, c, k + 1)
              || dfs(b, w, r, c + 1, k + 1) || dfs(b, w, r, c - 1, k + 1);
    b[r][c] = saved;
    return ok;
}`,
  bug: {
    code: `boolean dfs(char[][] b, String w, int r, int c, int k) {
    if (r < 0 || c < 0 || r >= b.length || c >= b[0].length) return false;
    if (b[r][c] != w.charAt(k)) return false;
    if (k == w.length() - 1) return true;
    return dfs(b, w, r + 1, c, k + 1) || dfs(b, w, r - 1, c, k + 1)
        || dfs(b, w, r, c + 1, k + 1) || dfs(b, w, r, c - 1, k + 1);
}`,
    question: 'With the single row ab and the word aba, what does this return?',
    correct: 'true: it walks a → b and then back onto the same a. The answer is false: the board has only one a.',
    wrong: ['false, which is right.', 'It throws.', 'It loops forever.'],
    explain: 'Mark the cell before exploring and restore it after, so one path cannot reuse it.',
  },
  why: {
    question: 'Why restore the cell after exploring?',
    correct: 'The mark only means "on the current path"; another start or branch may need that cell.',
    wrong: ['To save memory.', 'Because the board is read-only.', 'To find the word faster.'],
    explain: 'Choose (mark), explore, undo (unmark).',
  },
  pseudo: {
    decisions: [
      { label: 'start from every matching cell', any: [/(every|each|all) (cell|start|position)/] },
      { label: 'mark the cell, explore 4 neighbours', any: [/(mark|visited|#|used).{0,60}(neighbo|four|4|up|adjacent)/, /(neighbo|four|4|adjacent).{0,60}(mark|visited)/] },
      { label: 'unmark on the way back', any: [/(unmark|restore|undo|reset|backtrack|un-?visit)/] },
    ],
  },
  javaCheck: {
    must: [must(/\[\s*\w+\s*\]\s*\[\s*\w+\s*\]\s*=\s*[^;=]+;[\s\S]*\[\s*\w+\s*\]\s*\[\s*\w+\s*\]\s*=\s*[^;=]+;|visited\s*\[[^\]]+\]\s*\[[^\]]+\]\s*=\s*false/, 'Mark the cell before exploring and restore it afterwards.')],
  },
};

// ---------------------------------------------------------------- Palindrome partitioning

const isPal = (x: string) => x === [...x].reverse().join('');

function palTrace(s: string): Trace<string> {
  const steps: Step[] = [];
  const out: string[][] = [];
  const parts: string[] = [];
  const sPic = (start: number, end: number) =>
    arr(s.split(''), {
      label: 's',
      pointers: start < s.length ? [{ i: start, label: 'start' }, ...(end >= start ? [{ i: end, label: 'end' }] : [])] : [],
      tones: tones(s.length, Object.fromEntries(s.split('').map((_, i) => [i, i < start ? 'g' : i <= end ? 'w' : '.']))),
    });
  const pc = (p: string[]) => chips('pieces', p.length ? p : ['—']);
  const go = (start: number) => {
    if (start === s.length) {
      const rec = [...parts];
      steps.push(
        mk({
          at: `record ${S(rec)}`,
          context: `The pieces ${S(rec)} cover the whole string.`,
          before: [sPic(start, -1), pc(rec), found(out)],
          after: [sPic(start, -1), pc(rec), found([...out, rec])],
          afterContext: `Recorded ${S(rec)}.`,
          right: { text: `Nothing left to cut: record ${S(rec)}.`, result: `found + ${S(rec)}` },
          wrong: [{ text: 'Cut one more empty piece.', result: `pieces ${S([...rec, '""'])} (empty piece)` }],
          explain: 'Every piece is a palindrome and they cover s.',
          key: false,
        })
      );
      out.push(rec);
      return;
    }
    for (let e = start; e < s.length; e++) {
      const piece = s.slice(start, e + 1);
      const p0 = [...parts];
      const rest = s.slice(start);
      if (isPal(piece)) {
        steps.push(
          mk({
            at: `cut "${piece}"`,
            context: `From index ${start}, pieces so far ${S(p0)}; trying "${piece}" (${start}..${e}).`,
            before: [sPic(start, e), pc(p0), found(out)],
            after: [sPic(e + 1, e), pc([...p0, piece]), found(out)],
            afterContext: `Cut "${piece}"; continue from index ${e + 1}.`,
            right: { text: `"${piece}" is a palindrome: cut it and recurse from index ${e + 1}.`, result: `pieces ${S([...p0, piece])}, next ${e + 1}` },
            wrong: [
              { text: `Do not cut "${piece}"; only try longer pieces.`, result: `skips "${piece}" (answers lost)` },
              ...(rest !== piece && !isPal(rest) ? [{ text: `Cut the whole rest, "${rest}".`, result: `pieces ${S([...p0, rest])} (not a palindrome)` }] : []),
              { text: `Cut "${piece}" and recurse from index ${start}.`, result: `pieces ${S([...p0, piece])}, next ${start} (same spot again)` },
            ],
            explain: 'Only palindromic prefixes may be cut; the rest is solved the same way.',
          })
        );
        parts.push(piece);
        go(e + 1);
        parts.pop();
      } else {
        steps.push(
          mk({
            at: `"${piece}" is not a palindrome`,
            context: `From index ${start}, pieces so far ${S(p0)}; trying "${piece}" (${start}..${e}).`,
            before: [sPic(start, e), pc(p0), found(out)],
            after: [sPic(start, e + 1 < s.length ? e + 1 : -1), pc(p0), found(out), note(`"${piece}" reads "${[...piece].reverse().join('')}" backwards: no cut.`)],
            afterContext: e + 1 < s.length ? `No cut; try the longer piece "${s.slice(start, e + 2)}".` : `No cut; this level is done.`,
            right: { text: `"${piece}" is not a palindrome: do not cut; ${e + 1 < s.length ? 'try a longer piece' : 'this level is done'}.`, result: e + 1 < s.length ? `tries "${s.slice(start, e + 2)}"` : 'back up' },
            wrong: [
              { text: `Cut "${piece}" anyway.`, result: `pieces ${S([...p0, piece])} (not a palindrome)` },
              ...(e + 1 < s.length ? [{ text: 'Stop this level: longer pieces will not be palindromes either.', result: `back up (longer pieces like "${s.slice(start, s.length)}" never tried)` }] : []),
            ],
            explain: 'A longer piece can still be a palindrome even when this one is not.',
          })
        );
      }
    }
  };
  go(0);
  return { steps, result: canon(out) };
}

export const palindromePartition: Problem<string, string> = {
  id: 'palindrome-partition',
  pattern: 'backtracking',
  title: 'Palindrome partitioning',
  level: 'Medium',
  summary: 'Cut only where the prefix is a palindrome.',
  takeaway: 'From the current index, try every end. If s[start..end] is a palindrome, cut it, recurse on the rest, and pop it afterwards. When start reaches the end of the string, the pieces are one answer.',
  defaultInput: 'xyxz',
  secondInput: 'mm',
  custom: true,
  inputHint: '1 to 5 lowercase letters. Example: kayk',
  parse(t) {
    const s = t.trim().replace(/^"|"$/g, '');
    if (!/^[a-z]{1,5}$/.test(s)) return { ok: false, error: 'Use 1 to 5 lowercase letters.' };
    return capped(s, palTrace);
  },
  trace: palTrace,
  solve(s) {
    const out: string[][] = [];
    for (let m = 0; m < 1 << (s.length - 1); m++) {
      const pieces: string[] = [];
      let cur = s[0];
      for (let i = 1; i < s.length; i++) {
        if (m & (1 << (i - 1))) {
          pieces.push(cur);
          cur = s[i];
        } else cur += s[i];
      }
      pieces.push(cur);
      if (pieces.every(isPal)) out.push(pieces);
    }
    return canon(out);
  },
  hint: 'Where may the first cut go? What is left to solve after it?',
  java: `List<List<String>> partition(String s) {
    List<List<String>> out = new ArrayList<>();
    go(s, 0, new ArrayList<>(), out);
    return out;
}
void go(String s, int start, List<String> parts, List<List<String>> out) {
    if (start == s.length()) {
        out.add(new ArrayList<>(parts));
        return;
    }
    for (int end = start; end < s.length(); end++) {
        if (!isPal(s, start, end)) continue;
        parts.add(s.substring(start, end + 1));
        go(s, end + 1, parts, out);
        parts.remove(parts.size() - 1);
    }
}
boolean isPal(String s, int i, int j) {
    while (i < j) if (s.charAt(i++) != s.charAt(j--)) return false;
    return true;
}`,
  bug: {
    code: `for (int end = start; end < s.length(); end++) {
    if (!isPal(s, start, end)) break;
    parts.add(s.substring(start, end + 1));
    go(s, end + 1, parts, out);
    parts.remove(parts.size() - 1);
}`,
    question: 'For "xyxz", which partition is missing?',
    correct: '[xyx, z]: break stops at "xy" (not a palindrome) and never tries the longer "xyx".',
    wrong: ['None: the output is right.', '[x, y, x, z].', 'Both partitions.'],
    explain: 'A non-palindrome piece only means "do not cut here": continue, do not break.',
  },
  why: {
    question: 'Why recurse on the rest after a cut?',
    correct: 'After cutting a palindromic prefix, the remaining suffix is the same problem, only shorter.',
    wrong: ['To check the prefix again.', 'Because the rest is always a palindrome.', 'To reverse the string.'],
    explain: 'Each level fixes one piece.',
  },
  pseudo: {
    decisions: [
      { label: 'try every end from the current start', any: [/(every|each|all) (end|length|prefix|cut)/, /(loop|for).{0,30}end/] },
      { label: 'cut only palindromic prefixes', any: [/palindrom/] },
      { label: 'recurse on the rest, then pop', any: [/(recurs|rest|remaining|suffix).{0,60}(pop|remove|undo|backtrack)/, /(pop|remove|undo|backtrack)/] },
    ],
  },
  javaCheck: {
    must: [must(/isPal[\s\S]*continue|if\s*\(\s*isPal[^)]*\)\s*\)?\s*\{/, 'Skip a non-palindrome piece with continue (do not break).')],
    mustNot: [must(/isPal[^;]*\)\s*\)?\s*break/, 'break stops before longer pieces; use continue.')],
  },
};

// ---------------------------------------------------------------- Letter combinations of a phone number

const PHONE: Record<string, string> = { '2': 'abc', '3': 'def', '4': 'ghi', '5': 'jkl', '6': 'mno', '7': 'pqrs', '8': 'tuv', '9': 'wxyz' };

function phoneTrace(d: string): Trace<string> {
  const steps: Step[] = [];
  const out: string[] = [];
  let path = '';
  const dPic = (i: number) => arr(d.split(''), { label: 'digits', pointers: i < d.length ? [{ i, label: 'i' }] : [], tones: tones(d.length, Object.fromEntries(d.split('').map((_, k) => [k, k < i ? 'g' : '.']))) });
  const fc = (f: string[]) => chips('found', f.length ? f : ['—']);
  const go = (i: number) => {
    if (i === d.length) {
      steps.push(
        mk({
          at: `record ${path}`,
          context: `One letter chosen for every digit: "${path}".`,
          before: [dPic(i), chips('path', [path]), fc(out)],
          after: [dPic(i), chips('path', [path]), fc([...out, path])],
          afterContext: `Recorded "${path}".`,
          right: { text: `Record "${path}".`, result: `found + ${path}` },
          wrong: [{ text: `Add another letter of ${d[d.length - 1]}.`, result: `path ${path}${PHONE[d[d.length - 1]][0]} (too long)` }],
          explain: 'The combination is as long as the digit string.',
          key: false,
        })
      );
      out.push(path);
      return;
    }
    const letters = PHONE[d[i]];
    for (const ch of letters) {
      const p0 = path;
      const nextD = d[i + 1];
      steps.push(
        mk({
          at: `pick ${ch}`,
          context: `Digit ${d[i]} (index ${i}) maps to ${letters}; path "${p0}"; trying "${ch}".`,
          before: [dPic(i), chips(`letters of ${d[i]}`, letters.split('')), chips('path', [p0 || '—']), fc(out)],
          after: [dPic(i + 1), chips(`letters of ${d[i]}`, letters.split('')), chips('path', [p0 + ch]), fc(out)],
          afterContext: `Path "${p0 + ch}"; next digit index ${i + 1}.`,
          right: { text: `Append "${ch}" and recurse to digit index ${i + 1}; remove it after.`, result: `path ${p0 + ch}, next index ${i + 1}` },
          wrong: [
            ...(nextD ? [{ text: `Append a letter of the next digit, "${PHONE[nextD][0]}".`, result: `path ${p0 + PHONE[nextD][0]} (wrong digit)` }] : []),
            { text: `Append "${ch}" and stay on digit index ${i}.`, result: `path ${p0 + ch}, next index ${i} (two letters of ${d[i]})` },
            ...(p0 ? [{ text: `Record "${p0}" now.`, result: `found + ${p0} (too short)` }] : []),
          ],
          explain: 'Exactly one letter per digit, in digit order.',
        })
      );
      path += ch;
      go(i + 1);
      path = p0;
    }
  };
  go(0);
  return { steps, result: `[${[...out].sort().join(', ')}]` };
}

export const phoneLetters: Problem<string, string> = {
  id: 'phone-letters',
  pattern: 'backtracking',
  title: 'Letter combinations of a phone number',
  level: 'Medium',
  summary: 'One letter per digit.',
  takeaway: 'Level i of the search is digit i. Loop over that digit\'s letters: append one, recurse to the next digit, then remove it. When every digit has a letter, record the string.',
  defaultInput: '58',
  secondInput: '9',
  custom: true,
  inputHint: '1 or 2 digits from 2 to 9 (more would make the trace too long). Example: 46',
  parse(t) {
    const d = t.trim().replace(/^"|"$/g, '');
    if (!/^[2-9]{1,2}$/.test(d)) return { ok: false, error: 'Use 1 or 2 digits from 2 to 9.' };
    return capped(d, phoneTrace);
  },
  trace: phoneTrace,
  solve(d) {
    let acc = [''];
    for (const ch of d) acc = acc.flatMap((p) => PHONE[ch].split('').map((x) => p + x));
    return `[${acc.sort().join(', ')}]`;
  },
  hint: 'How many letters does each answer have, and where does each one come from?',
  java: `List<String> letterCombinations(String digits) {
    List<String> out = new ArrayList<>();
    if (digits.isEmpty()) return out;
    go(digits, 0, new StringBuilder(), out);
    return out;
}
String[] MAP = {"", "", "abc", "def", "ghi", "jkl", "mno", "pqrs", "tuv", "wxyz"};
void go(String d, int i, StringBuilder path, List<String> out) {
    if (i == d.length()) {
        out.add(path.toString());
        return;
    }
    for (char ch : MAP[d.charAt(i) - '0'].toCharArray()) {
        path.append(ch);
        go(d, i + 1, path, out);
        path.deleteCharAt(path.length() - 1);
    }
}`,
  bug: {
    code: `for (char ch : MAP[d.charAt(i) - '0'].toCharArray()) {
    path.append(ch);
    go(d, i + 1, path, out);
}`,
    question: 'For "58", what is the second string recorded?',
    correct: '"jtu": the t is never removed, so u is appended after it. It should be "ju".',
    wrong: ['"ju", which is right.', '"jt".', '"kt".'],
    explain: 'Remove the letter after the recursive call (deleteCharAt).',
  },
  why: {
    question: 'Why is this backtracking and not just two nested loops?',
    correct: 'The number of digits (the nesting depth) is only known at run time; recursion gives one level per digit.',
    wrong: ['Nested loops cannot read strings.', 'Backtracking is faster than loops here.', 'To sort the output.'],
    explain: 'Each recursion level plays the role of one loop.',
  },
  pseudo: {
    decisions: [
      { label: 'one level per digit', any: [/(each|every|per|one) digit|digit (by|at a) /, /(index|level).{0,30}digit/] },
      { label: 'try each letter of that digit', any: [/(each|every) letter|letters of/] },
      { label: 'append, recurse, remove', any: [/(remove|delete|pop|undo|backtrack)/] },
    ],
  },
  javaCheck: {
    must: [must(/deleteCharAt|setLength|\.\s*remove\s*\(|substring\s*\(\s*0\s*,/, 'Remove the letter after the recursive call.')],
  },
};

// ---------------------------------------------------------------- N-queens

function queensTrace(n: number): Trace<string> {
  const steps: Step[] = [];
  const out: number[][] = [];
  const cols: number[] = [];
  const board = (q: number[], at?: [number, number], bad = false) => {
    const cells: string[][] = Array.from({ length: n }, (_, r) => Array.from({ length: n }, (_, c) => (q[r] === c ? 'Q' : '·')));
    const t = Array.from({ length: n }, (_, r) =>
      Array.from({ length: n }, (_, c) => (at && at[0] === r && at[1] === c ? (bad ? 'x' : 'w') : q[r] === c ? 'g' : '.')).join('')
    );
    if (at && !bad) cells[at[0]][at[1]] = '?';
    return grid(cells, t, cells.map((_, r) => `r${r}`), cells[0].map((_, c) => `c${c}`));
  };
  const sets = (q: number[]) => [chips('cols', q.length ? q : ['—']), chips('r-c', q.length ? q.map((c, r) => r - c) : ['—']), chips('r+c', q.length ? q.map((c, r) => r + c) : ['—'])];
  const go = (r: number) => {
    if (r === n) {
      const rec = [...cols];
      steps.push(
        mk({
          at: `record ${S(rec)}`,
          context: `A queen sits in every row: columns ${S(rec)}.`,
          before: [board(rec), found(out)],
          after: [board(rec), found([...out, rec])],
          afterContext: `Recorded ${S(rec)}.`,
          right: { text: `All ${n} rows filled: record ${S(rec)}.`, result: `found + ${S(rec)}` },
          wrong: [{ text: 'Place another queen in row 0.', result: 'two queens in row 0' }],
          explain: 'n queens, none attacking: one solution.',
          key: false,
        })
      );
      out.push(rec);
      return;
    }
    const q0 = [...cols];
    const why = (c: number) => {
      const hc = q0.indexOf(c);
      if (hc >= 0) return `column ${c} (row ${hc})`;
      const h1 = q0.findIndex((qc, qr) => qr - qc === r - c);
      if (h1 >= 0) return `diagonal r - c = ${r - c} (row ${h1})`;
      const h2 = q0.findIndex((qc, qr) => qr + qc === r + c);
      if (h2 >= 0) return `anti-diagonal r + c = ${r + c} (row ${h2})`;
      return null;
    };
    let c = 0;
    for (;;) {
      const skipped: number[] = [];
      while (c < n && why(c)) skipped.push(c++);
      const sk = skipped.map((x) => `(${r}, ${x}) by ${why(x)}`).join('; ');
      if (c === n) {
        steps.push(
          mk({
            at: `row ${r} dead end`,
            context: `Row ${r}, queens ${S(q0)}. ${skipped.length ? `Remaining columns are attacked: ${sk}.` : 'Every column of this row has been tried.'}`,
            before: [board(q0, skipped.length ? [r, skipped[0]] : undefined, true), ...sets(q0)],
            after: [board(q0), ...sets(q0), note(r === 0 ? 'Row 0 is exhausted: the search is over.' : `Back to row ${r - 1}: its queen moves on.`)],
            afterContext: r === 0 ? 'Search finished.' : `Backtrack to row ${r - 1}.`,
            right: { text: r === 0 ? 'No column left in row 0: the search is finished.' : `No free column left in row ${r}: remove the queen of row ${r - 1} and try its next column.`, result: r === 0 ? 'search ends' : `back to row ${r - 1}` },
            wrong: [
              ...(skipped.length ? [{ text: `Place at (${r}, ${skipped[0]}) anyway.`, result: `queens ${S([...q0, skipped[0]])} (attacked)` }] : []),
              ...(q0.length ? [{ text: `Record ${S(q0)} as a solution.`, result: `found + ${S(q0)} (only ${q0.length} queen${q0.length === 1 ? '' : 's'})` }] : []),
              { text: 'Start row 0 again from column 0.', result: 'restart (loops forever)' },
            ],
            explain: 'A row with no safe column means an earlier choice was wrong: undo it.',
          })
        );
        return;
      }
      steps.push(
        mk({
          at: `place (${r}, ${c})`,
          context: `Row ${r}, queens ${S(q0)}. ${skipped.length ? `Attacked: ${sk}.` : `Next column to try: ${c}.`}`,
          before: [board(q0, [r, c]), ...sets(q0)],
          after: [board([...q0, c]), ...sets([...q0, c])],
          afterContext: `Queen at (${r}, ${c}); go to row ${r + 1}.`,
          right: { text: `(${r}, ${c}) is free: place a queen, add ${c}, ${r - c}, ${r + c} to the sets, go to row ${r + 1}.`, result: `queens ${S([...q0, c])}, next row ${r + 1}` },
          wrong: [
            ...(skipped.length ? [{ text: `Place at (${r}, ${skipped[skipped.length - 1]}) instead.`, result: `queens ${S([...q0, skipped[skipped.length - 1]])} (attacked)` }] : []),
            { text: `Place it and also try more columns in row ${r}.`, result: `two queens in row ${r}` },
            { text: `Place it but only add column ${c} to the sets.`, result: `queens ${S([...q0, c])}, diagonals unguarded` },
          ],
          explain: 'One queen per row; the three sets make the attack check constant time.',
        })
      );
      cols.push(c);
      go(r + 1);
      cols.pop();
      c++;
    }
  };
  go(0);
  return { steps, result: canon(out) };
}

export const nQueens: Problem<number, string> = {
  id: 'n-queens',
  pattern: 'backtracking',
  title: 'N-queens',
  level: 'Hard',
  summary: 'One queen per row; columns and diagonals are sets.',
  takeaway: 'Place one queen per row. For each column, skip it if its column, r - c diagonal or r + c anti-diagonal is already taken; otherwise place, add all three to sets, recurse to the next row, then remove them.',
  defaultInput: '4',
  secondInput: '3',
  custom: true,
  inputHint: 'n from 1 to 4 (bigger boards make the trace too long). Example: 4',
  parse: (t) => parseInt1(t, 'n', 1, 4),
  trace: queensTrace,
  solve(n) {
    const out: number[][] = [];
    const total = n ** n;
    for (let m = 0; m < total; m++) {
      const q: number[] = [];
      let x = m;
      for (let r = 0; r < n; r++) {
        q.push(x % n);
        x = Math.floor(x / n);
      }
      let ok = true;
      for (let a = 0; a < n && ok; a++) for (let b = a + 1; b < n && ok; b++) if (q[a] === q[b] || Math.abs(q[a] - q[b]) === b - a) ok = false;
      if (ok) out.push(q);
    }
    return canon(out);
  },
  hint: 'Two queens attack along a column or a diagonal. What stays constant along each diagonal?',
  java: `List<List<String>> solveNQueens(int n) {
    List<List<String>> out = new ArrayList<>();
    go(0, n, new int[n], new HashSet<>(), new HashSet<>(), new HashSet<>(), out);
    return out;
}
void go(int r, int n, int[] q, Set<Integer> cols, Set<Integer> d1, Set<Integer> d2, List<List<String>> out) {
    if (r == n) {
        out.add(render(q));
        return;
    }
    for (int c = 0; c < n; c++) {
        if (cols.contains(c) || d1.contains(r - c) || d2.contains(r + c)) continue;
        q[r] = c;
        cols.add(c); d1.add(r - c); d2.add(r + c);
        go(r + 1, n, q, cols, d1, d2, out);
        cols.remove(c); d1.remove(r - c); d2.remove(r + c);
    }
}`,
  bug: {
    code: `for (int c = 0; c < n; c++) {
    if (cols.contains(c) || d1.contains(r - c)) continue;
    q[r] = c;
    cols.add(c); d1.add(r - c);
    go(r + 1, n, q, cols, d1, d2, out);
    cols.remove(c); d1.remove(r - c);
}`,
    question: 'For n = 4, what is wrong with the boards it records?',
    correct: 'It never checks r + c, so it accepts queens on the same anti-diagonal, such as (0, 1) and (1, 0).',
    wrong: ['Nothing: it finds exactly the 2 solutions.', 'It finds no boards.', 'It puts two queens in one row.'],
    explain: 'Check all three: column, r - c and r + c.',
  },
  why: {
    question: 'Why do r - c and r + c identify the diagonals?',
    correct: 'Moving along a down-right diagonal adds 1 to both r and c (r - c stays the same); along a down-left one r + c stays the same.',
    wrong: ['Because n is even.', 'Because queens only move one square.', 'Because columns are numbered from 0.'],
    explain: 'One number per diagonal makes a set lookup possible.',
  },
  pseudo: {
    decisions: [
      { label: 'one queen per row', any: [/(each|every|per|one) row|row by row|next row/] },
      { label: 'check column and both diagonals', any: [/diagonal|r\s*-\s*c|r\s*\+\s*c|row\s*[-+]\s*col/] },
      { label: 'remove the queen after recursing', any: [/(remove|undo|backtrack|unmark|pop|clear)/] },
    ],
  },
  javaCheck: {
    must: [must(/\w+\s*\+\s*\w+\s*\)/, 'Check the anti-diagonal r + c as well.'), must(/contains\s*\(\s*\w+\s*\+\s*\w+\s*\)/, 'Look up r + c in its set before placing.')],
  },
};
