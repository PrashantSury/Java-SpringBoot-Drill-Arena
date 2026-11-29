import type { Problem, Step } from '../types';
import { arr, note, options, parseIntList } from '../lib';
import { must } from './common';

// ---------------------------------------------------------------- Find the duplicate number (Floyd)

export const findDuplicate: Problem<number[], number> = {
  id: 'find-duplicate',
  pattern: 'linked',
  title: 'Find the duplicate number',
  level: 'Medium',
  summary: 'Values as next pointers; Floyd finds the loop.',
  takeaway: 'Read nums[i] as "next of i". The repeated value has two arrows into it, so it is where the loop starts. Fast meets slow inside the loop; then a pointer from 0 and slow meet at the entry.',
  defaultInput: '[2, 4, 1, 4, 3]',
  secondInput: '[3, 3, 1, 2]',
  custom: true,
  inputHint: 'n + 1 values, each from 1 to n, with exactly one value repeated (it may repeat more than twice). 2 to 8 values. Example: [1, 3, 2, 3]',
  parse(t) {
    const p = parseIntList(t, { minLen: 2, maxLen: 8, min: 1, max: 7 });
    if (!p.ok) return p;
    const a = p.value;
    const n = a.length - 1;
    if (a.some((x) => x > n)) return { ok: false, error: `With ${a.length} values, each value must be from 1 to ${n}. The array is not changed to fit.` };
    const counts = new Map<number, number>();
    for (const x of a) counts.set(x, (counts.get(x) ?? 0) + 1);
    const repeated = [...counts].filter(([, c]) => c > 1).map(([x]) => x);
    if (repeated.length !== 1) return { ok: false, error: repeated.length ? `Exactly one value may repeat; here ${repeated.join(' and ')} do.` : 'One value must repeat.' };
    return { ok: true, value: a };
  },
  trace(a) {
    const steps: Step[] = [];
    let slow = 0;
    let fast = 0;
    const ptrs = (s: number, f: number | null, p: number | null) => {
      const at = new Map<number, string[]>();
      const add = (i: number, l: string) => at.set(i, [...(at.get(i) ?? []), l]);
      add(s, 'slow');
      if (f !== null) add(f, 'fast');
      if (p !== null) add(p, 'p');
      return [...at].map(([i, ls]) => ({ i, label: ls.join(',') }));
    };
    const pic = (s: number, f: number | null, p: number | null, phase: string) => [arr(a, { label: 'index i → next is nums[i]', index: true, pointers: ptrs(s, f, p) }), note(phase)];
    const P1 = 'Phase 1: slow takes 1 hop, fast takes 2, until they meet.';
    const P2 = 'Phase 2: p from index 0 and slow, 1 hop each, until they meet.';
    do {
      const ns = a[slow];
      const nf = a[a[fast]];
      const r = (x: number, y: number) => `slow ${x}, fast ${y}`;
      steps.push({
        at: `slow = ${slow}, fast = ${fast}`,
        context: `slow is at index ${slow}, fast at index ${fast}. nums[${slow}] = ${a[slow]}, nums[${fast}] = ${a[fast]}.`,
        before: pic(slow, fast, null, P1),
        after: pic(ns, nf, null, ns === nf ? 'They meet: the loop is found.' : P1),
        afterContext: `slow = ${ns}, fast = ${nf}${ns === nf ? ': they meet' : ''}.`,
        options: options({ text: `slow = nums[${slow}] = ${ns}; fast = nums[nums[${fast}]] = nums[${a[fast]}] = ${nf}.`, result: r(ns, nf) }, [
          { text: `slow = ${ns}; fast = nums[${fast}] = ${a[fast]} (one hop).`, result: r(ns, a[fast]) + ' (1 hop)' },
          { text: `slow = nums[nums[${slow}]] = ${a[a[slow]]}; fast = ${nf}.`, result: r(a[a[slow]], nf) + ' (2 hops)' },
          { text: `slow = ${slow + 1}; fast = ${fast + 2} (walk the indices).`, result: r(slow + 1, fast + 2) + ' (indices)' },
        ]),
        explain: 'Each value is the next index. Fast moves twice as fast, so inside the loop it catches slow.',
        key: true,
      });
      slow = ns;
      fast = nf;
    } while (slow !== fast);
    let p = 0;
    const meet = slow;
    steps.push({
      at: `met at ${meet}`,
      context: `slow and fast met at index ${meet}.`,
      before: pic(slow, fast, null, `They met at index ${meet}.`),
      after: pic(slow, null, 0, P2),
      afterContext: 'p starts at index 0; slow stays at the meeting point.',
      options: options({ text: `Start p at index 0; keep slow at ${meet}. Move both 1 hop until they meet.`, result: `p 0, slow ${meet}` }, [
        { text: `Return ${meet}: the meeting point is the duplicate.`, result: `returns ${meet} (meeting point)` },
        { text: `Return nums[${meet}] = ${a[meet]}.`, result: `returns ${a[meet]} (next of meeting)` },
        { text: 'Reset both slow and fast to 0 and repeat phase 1.', result: 'slow 0, fast 0' },
      ]),
      explain: 'The meeting point is inside the loop, not necessarily at its entry. Walking from 0 and from the meeting point at the same speed, the two arrive at the entry together.',
      key: true,
    });
    while (p !== slow) {
      const np = a[p];
      const ns = a[slow];
      const r = (x: number, y: number) => `p ${x}, slow ${y}`;
      steps.push({
        at: `p = ${p}, slow = ${slow}`,
        context: `p is at index ${p}, slow at index ${slow}.`,
        before: pic(slow, null, p, P2),
        after: pic(ns, null, np, np === ns ? `They meet at **${np}**: the duplicate.` : P2),
        afterContext: `p = ${np}, slow = ${ns}${np === ns ? ': they meet' : ''}.`,
        options: options({ text: `p = nums[${p}] = ${np}; slow = nums[${slow}] = ${ns}.`, result: r(np, ns) }, [
          { text: `p = ${np}; slow = nums[nums[${slow}]] = ${a[a[slow]]} (still 2 hops).`, result: r(np, a[a[slow]]) + ' (2 hops)' },
          { text: `Return ${slow}.`, result: `returns ${slow} (early)` },
          { text: `p = ${p + 1}; slow = ${ns}.`, result: r(p + 1, ns) + ' (index walk)' },
        ]),
        explain: 'Both now move one hop at a time; they arrive at the loop entry together.',
        key: true,
      });
      p = np;
      slow = ns;
    }
    return { steps, result: p };
  },
  solve: (a) => a.find((x, i) => a.indexOf(x) !== i) as number,
  hint: 'Treat each value as the index it points to. Where do two arrows land on the same index?',
  java: `int findDuplicate(int[] nums) {
    int slow = 0, fast = 0;
    do {
        slow = nums[slow];
        fast = nums[nums[fast]];
    } while (slow != fast);
    int p = 0;
    while (p != slow) {
        p = nums[p];
        slow = nums[slow];
    }
    return p;
}`,
  bug: {
    code: `int slow = 0, fast = 0;
do {
    slow = nums[slow];
    fast = nums[nums[fast]];
} while (slow != fast);
return slow;`,
    question: 'What does this return for [2, 4, 1, 4, 3]?',
    correct: '3: slow and fast meet at index 3, inside the loop, but the duplicate is 4. Phase 2 is missing.',
    wrong: ['4, which is right.', 'It loops forever.', 'It throws: index 0 is out of range.'],
    explain: 'The meeting point is inside the loop; a second walk from 0 finds the entry, which is the duplicate.',
  },
  why: {
    question: 'Why is the start of the loop the duplicate?',
    correct: 'The duplicate value is the next of two different indices, so two arrows enter that node, and the loop is entered there.',
    wrong: ['Because the duplicate is always the largest value.', 'Because index 0 is in the loop.', 'Because the array is sorted.'],
    explain: 'A node with two incoming arrows on a path that loops is where the loop begins.',
  },
  pseudo: {
    decisions: [
      { label: 'treat each value as the next index', any: [/(value|nums\[i\]).{0,40}(next|index|pointer|points)/, /(next|pointer).{0,30}(value|nums)/] },
      { label: 'slow 1 step, fast 2 steps until they meet', any: [/(slow|tortoise).{0,80}(fast|hare)/] },
      { label: 'restart one pointer from the start, both 1 step', any: [/(restart|reset|from (the )?start|from 0|from zero|new pointer|second pointer|another pointer)/] },
      { label: 'where they meet is the duplicate', any: [/(meet|equal|same).{0,60}(duplicate|answer|return)/] },
    ],
    reject: [
      { re: /\bsort/, msg: 'Sorting changes the array, which this problem does not allow.' },
      { re: /\b(hash ?set|set of|visited set)/, msg: 'A set uses extra memory; this problem wants O(1) extra space (Floyd).' },
    ],
  },
  javaCheck: {
    must: [must(/\w+\s*\[\s*\w+\s*\[\s*\w+\s*\]\s*\]/, 'fast takes two hops: fast = nums[nums[fast]].')],
    mustNot: [
      must(/Arrays\s*\.\s*sort|\.sort\s*\(/, 'Do not sort: the array must not be modified.'),
      must(/Set\s*<|HashSet|HashMap|new\s+boolean\s*\[|new\s+int\s*\[/, 'Use O(1) extra space: no set, map or extra array.'),
      must(/nums\s*\[[^\]]+\]\s*=(?!=)/, 'Do not write into nums: the array must stay as it is.'),
    ],
    custom(c) {
      const whiles = (c.match(/\bwhile\b/g) ?? []).length;
      if (whiles < 2) return 'Two phases: find the meeting point, then walk a second pointer from the start.';
      return null;
    },
  },
};
