import type { Parsed, Problem, Step } from '../types';
import { arr, chips, fmt, note, options, parseInt1, parseIntList, splitParts, table, tones } from '../lib';
import { must, methodBody } from './common';
import { mk } from './kit';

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

// ---------------------------------------------------------------- shared pictures

const NIL = '∅';
/** A list drawn left to right with arrows. An empty list is drawn as ∅. */
const chain = (vals: (number | string)[], label: string, ptrs: { i: number; label: string }[] = [], marks: Record<number, 'g' | 'w' | 'x' | 'y' | 'm' | undefined> = {}) =>
  arr(vals.length ? vals : [NIL], {
    label,
    arrows: true,
    pointers: vals.length ? ptrs.filter((p) => p.i >= 0 && p.i < vals.length) : [],
    tones: tones(Math.max(1, vals.length), marks),
  });
const L = (xs: number[]) => (xs.length ? xs.join(' → ') : 'null');

function sortedList(t: string, name: string, max: number): Parsed<number[]> {
  const s = t.trim();
  if (s === '[]') return { ok: true, value: [] };
  const p = parseIntList(s, { minLen: 1, maxLen: max, min: -9, max: 30, name });
  if (!p.ok) return p;
  if (p.value.some((v, i) => i > 0 && p.value[i - 1] > v)) return { ok: false, error: `${name} must already be sorted (smallest first). It is not sorted for you.` };
  return p;
}

// ---------------------------------------------------------------- Reverse linked list

export const reverseList: Problem<number[], number[]> = {
  id: 'reverse-list',
  pattern: 'linked',
  title: 'Reverse linked list',
  level: 'Easy',
  summary: 'Save next, point back, step forward.',
  takeaway: 'Three pointers: prev, curr, next. Save next first (or the rest of the list is lost), point curr back at prev, then step prev and curr forward. When curr is null, prev is the new head.',
  defaultInput: '[3, 8, 1, 6]',
  secondInput: '[5, 2]',
  custom: true,
  inputHint: 'The list values head first, 1 to 7 numbers. Example: [2, 9, 4]',
  parse: (t) => parseIntList(t, { minLen: 1, maxLen: 7, min: -99, max: 99 }),
  trace(a) {
    const steps: Step[] = [];
    const n = a.length;
    const pic = (i: number, msg?: string) => {
      const rev = a.slice(0, i).reverse();
      const rest = a.slice(i);
      return [
        chain(rev, 'prev → reversed part', [{ i: 0, label: 'prev' }], { 0: 'g' }),
        chain(rest, 'curr → still to turn', [{ i: 0, label: 'curr' }, { i: 1, label: 'next' }], { 0: 'w' }),
        ...(msg ? [note(msg)] : []),
      ];
    };
    const res = (rev: number[], rest: number[]) => `reversed ${L(rev)} | rest ${L(rest)}`;
    for (let i = 0; i < n; i++) {
      const prev = i > 0 ? String(a[i - 1]) : 'null';
      const nxt = i + 1 < n ? String(a[i + 1]) : 'null';
      const rev = a.slice(0, i + 1).reverse();
      const rest = a.slice(i + 1);
      steps.push(
        mk({
          at: `curr = ${a[i]}`,
          context: `prev = ${prev}, curr = ${a[i]}. Reversed so far: ${L(a.slice(0, i).reverse())}.`,
          before: pic(i),
          after: pic(i + 1, `${a[i]}.next now points back to ${prev}.`),
          afterContext: `prev = ${a[i]}, curr = ${nxt}. Reversed: ${L(rev)}.`,
          right: { text: `Save next = ${nxt}; set ${a[i]}.next = ${prev}; prev = ${a[i]}; curr = ${nxt}.`, result: res(rev, rest) },
          wrong: [
            ...(i + 1 < n ? [{ text: `Set ${a[i]}.next = ${prev} first, then curr = curr.next.`, result: res(rev, []) + ` (lost ${L(rest)})` }] : []),
            { text: `Move curr to ${nxt} without changing ${a[i]}.next.`, result: res(a.slice(0, i).reverse(), rest) + ` (${a[i]} never turned)` },
            ...(i > 0 ? [{ text: `Set ${a[i]}.next = null.`, result: `reversed ${a[i]} | ${L(a.slice(0, i).reverse())} cut off` }] : []),
          ],
          explain: `Once ${a[i]}.next changes, the only way to reach ${nxt} is the saved next pointer.`,
        })
      );
    }
    const out = [...a].reverse();
    steps.push(
      mk({
        at: 'curr = null',
        context: `curr is null; prev = ${a[n - 1]}.`,
        before: pic(n),
        after: [chain(out, 'new head → ', [{ i: 0, label: 'head' }], { 0: 'g' }), note(`Return prev: ${L(out)}.`)],
        afterContext: `Returned ${L(out)}.`,
        right: { text: `Return prev (${a[n - 1]}): it is the new head.`, result: `returns ${L(out)}` },
        wrong: [
          { text: 'Return curr.', result: 'returns null' },
          ...(n > 1 ? [{ text: `Return the old head (${a[0]}).`, result: `returns ${a[0]} (a one-node list)` }] : []),
        ],
        explain: 'The loop stops when curr walks off the end; the last node it turned, prev, is the new head.',
      })
    );
    return { steps, result: out };
  },
  solve: (a) => a.reduceRight<number[]>((acc, x) => [...acc, x], []),
  hint: 'Before you point curr backwards, what do you need to remember?',
  java: `ListNode reverseList(ListNode head) {
    ListNode prev = null, curr = head;
    while (curr != null) {
        ListNode next = curr.next;
        curr.next = prev;
        prev = curr;
        curr = next;
    }
    return prev;
}`,
  bug: {
    code: `ListNode prev = null, curr = head;
while (curr != null) {
    curr.next = prev;
    prev = curr;
    curr = curr.next;
}
return prev;`,
    question: 'What does this return for 3 → 8 → 1 → 6?',
    correct: 'Just 3: after curr.next = prev (null), curr = curr.next is null, so the loop stops after one node.',
    wrong: ['6 → 1 → 8 → 3, which is right.', 'It loops forever.', 'It throws a NullPointerException.'],
    explain: 'Save curr.next before overwriting it.',
  },
  why: {
    question: 'Why must next be saved before curr.next = prev?',
    correct: 'curr.next is the only link to the rest of the list; overwriting it first loses every node after curr.',
    wrong: ['Because prev may be null.', 'Because Java passes objects by value.', 'Because the list is doubly linked.'],
    explain: 'In a singly linked list each node is reachable only through the node before it.',
  },
  pseudo: {
    decisions: [
      { label: 'save next before changing the link', any: [/(save|store|remember|keep|temp).{0,30}next/, /next ?= ?curr/] },
      { label: 'point curr back at prev', any: [/(point|set|link).{0,40}(back|prev|previous)/, /curr ?\.? ?next ?= ?prev/] },
      { label: 'step prev and curr forward', any: [/(prev|previous).{0,30}(=|becomes|to).{0,20}curr/, /(move|step|advance).{0,30}(forward|both|prev|curr)/] },
      { label: 'return prev', any: [/return.{0,20}prev/, /prev.{0,30}(new head|head)/] },
    ],
  },
  javaCheck: {
    must: [
      must(/\w+\s*=\s*\w+\s*\.\s*next\s*;.*\.\s*next\s*=\s*\w+\s*;/, 'Save next (next = curr.next) before you overwrite curr.next.'),
      must(/return\s+prev\b|return\s+\w+\s*;/, 'Return the new head (prev).'),
    ],
  },
};

// ---------------------------------------------------------------- Merge two sorted lists

export const mergeTwo: Problem<{ a: number[]; b: number[] }, number[]> = {
  id: 'merge-two',
  pattern: 'linked',
  title: 'Merge two sorted lists',
  level: 'Easy',
  summary: 'Take the smaller head.',
  takeaway: 'A dummy node gives the merged list a fixed start. Compare the two heads, link the smaller one (the first list on a tie), step that list. When one list runs out, link the rest of the other in one move.',
  defaultInput: '[1, 4, 7] ; [2, 3, 8]',
  secondInput: '[2] ; [1, 5]',
  custom: true,
  inputHint: 'Two sorted lists, A ; B, each [] or up to 5 numbers. Example: [1, 6] ; [2, 3]',
  parse(t) {
    const parts = splitParts(t, 2, '[A] ; [B]   e.g. [1, 6] ; [2, 3]');
    if (!parts.ok) return parts;
    const a = sortedList(parts.value[0], 'List A', 5);
    if (!a.ok) return a;
    const b = sortedList(parts.value[1], 'List B', 5);
    if (!b.ok) return b;
    if (!a.value.length && !b.value.length) return { ok: false, error: 'Give at least one non-empty list.' };
    return { ok: true, value: { a: a.value, b: b.value } };
  },
  trace({ a, b }) {
    const steps: Step[] = [];
    let i = 0;
    let j = 0;
    const m: number[] = [];
    const pic = (ii: number, jj: number, mm: number[], msg?: string) => [
      chain(a.slice(ii), 'A (rest)', [{ i: 0, label: 'a' }], { 0: 'w' }),
      chain(b.slice(jj), 'B (rest)', [{ i: 0, label: 'b' }], { 0: 'w' }),
      chain(['D', ...mm], 'dummy → merged', [{ i: mm.length, label: 'tail' }], { [mm.length]: 'g' }),
      ...(msg ? [note(msg)] : []),
    ];
    const res = (mm: number[], ii: number, jj: number) => `merged ${L(mm)} | A ${L(a.slice(ii))} | B ${L(b.slice(jj))}`;
    while (i < a.length && j < b.length) {
      const takeA = a[i] <= b[j];
      const x = takeA ? a[i] : b[j];
      const y = takeA ? b[j] : a[i];
      const nm = [...m, x];
      const [ni, nj] = takeA ? [i + 1, j] : [i, j + 1];
      steps.push(
        mk({
          at: `A head ${a[i]}, B head ${b[j]}`,
          context: `Heads: A ${a[i]}, B ${b[j]}. Merged so far: ${L(m)}.`,
          before: pic(i, j, m),
          after: pic(ni, nj, nm),
          afterContext: `Linked ${x}; merged ${L(nm)}.`,
          right: { text: `${a[i]} ${takeA ? '<=' : '>'} ${b[j]}: link ${x} from ${takeA ? 'A' : 'B'} and step that list.`, result: res(nm, ni, nj) },
          wrong: [
            ...(x !== y ? [{ text: `Link the larger head ${y}.`, result: res([...m, y], takeA ? i : i + 1, takeA ? j + 1 : j) + ' (out of order)' }] : []),
            { text: `Link both heads, ${x} then ${y}.`, result: res([...m, x, y], i + 1, j + 1) + ' (skipped a compare)' },
            { text: `Link the rest of ${takeA ? 'A' : 'B'} now.`, result: res([...m, ...(takeA ? a.slice(i) : b.slice(j))], takeA ? a.length : i, takeA ? j : b.length) + ' (too early)' },
          ],
          explain: 'The smaller head is the smallest value left in either list, so it comes next.',
        })
      );
      m.push(x);
      [i, j] = [ni, nj];
    }
    const restA = i < a.length;
    const rest = restA ? a.slice(i) : b.slice(j);
    const out = [...m, ...rest];
    if (rest.length) {
      steps.push(
        mk({
          at: `${restA ? 'B' : 'A'} is empty`,
          context: `${restA ? 'B' : 'A'} has no nodes left; ${restA ? 'A' : 'B'} still has ${L(rest)}. Merged so far: ${L(m)}.`,
          before: pic(i, j, m),
          after: pic(a.length, b.length, out, `Linked the rest of ${restA ? 'A' : 'B'} in one move.`),
          afterContext: `Merged: ${L(out)}.`,
          right: { text: `Link tail.next to the rest of ${restA ? 'A' : 'B'} (${rest[0]}) in one move.`, result: `returns ${L(out)}` },
          wrong: [
            { text: 'Stop and return the merged part.', result: `returns ${L(m)} (lost the rest)` },
            ...(rest.length > 1 ? [{ text: `Link only ${rest[0]} and stop.`, result: `returns ${L([...m, rest[0]])} (lost ${L(rest.slice(1))})` }] : []),
          ],
          explain: 'The rest is already sorted and every value is at least the last merged one, so one link finishes the job.',
        })
      );
    }
    return { steps, result: out };
  },
  solve: ({ a, b }) => [...a, ...b].sort((x, y) => x - y),
  hint: 'Which of the two heads can safely come next?',
  java: `ListNode mergeTwoLists(ListNode a, ListNode b) {
    ListNode dummy = new ListNode(0), tail = dummy;
    while (a != null && b != null) {
        if (a.val <= b.val) { tail.next = a; a = a.next; }
        else { tail.next = b; b = b.next; }
        tail = tail.next;
    }
    tail.next = (a != null) ? a : b;
    return dummy.next;
}`,
  bug: {
    code: `ListNode dummy = new ListNode(0), tail = dummy;
while (a != null && b != null) {
    if (a.val <= b.val) { tail.next = a; a = a.next; }
    else { tail.next = b; b = b.next; }
    tail = tail.next;
}
return dummy.next;`,
    question: 'What does this return for [1, 4, 7] and [2, 3, 8]?',
    correct: '1 → 2 → 3 → 4 → 7: once A runs out, 8 is never linked.',
    wrong: ['1 → 2 → 3 → 4 → 7 → 8, which is right.', '1 → 4 → 7.', 'It throws when a becomes null.'],
    explain: 'After the loop one list may still have nodes; link them with tail.next = (a != null) ? a : b.',
  },
  why: {
    question: 'Why use a dummy node?',
    correct: 'The first merged node is not known in advance; a dummy gives tail a node to start from, so the first link needs no special case.',
    wrong: ['Because Java needs it for garbage collection.', 'Because the lists may be unsorted.', 'Because it stores the length.'],
    explain: 'Return dummy.next at the end.',
  },
  pseudo: {
    decisions: [
      { label: 'compare the two heads and link the smaller', any: [/(smaller|smallest|lower|min|less).{0,40}(head|node|value|first)/, /(compare).{0,40}(head|node|value)/] },
      { label: 'step the list you took from', any: [/(move|step|advance).{0,40}(that|its|the) list/, /(move|step|advance).{0,40}(next|forward)/] },
      { label: 'attach the rest of the non-empty list', any: [/(rest|remaining|leftover|whatever is left)/] },
    ],
  },
  javaCheck: {
    must: [must(/\.\s*next\s*=\s*\(?\s*\w+\s*(!=|==)\s*null|if\s*\(\s*\w+\s*!=\s*null\s*\)\s*\w+\s*\.\s*next\s*=/, 'After the loop, link the rest of the list that is not empty.')],
  },
};

// ---------------------------------------------------------------- Linked list cycle

export const listCycle: Problem<{ a: number[]; pos: number }, boolean> = {
  id: 'list-cycle',
  pattern: 'linked',
  title: 'Linked list cycle',
  level: 'Easy',
  summary: 'Fast meets slow inside a loop.',
  takeaway: 'slow takes one hop, fast takes two. Without a loop fast reaches null; with a loop fast laps slow and they land on the same node. Compare nodes, not values.',
  defaultInput: '[4, 9, 2, 7, 5] ; 1',
  secondInput: '[6, 3, 8] ; -1',
  custom: true,
  inputHint: '[values] ; pos where the tail links back to index pos (-1 for no loop). 1 to 8 values. Example: [3, 6, 1] ; 0',
  parse(t) {
    const parts = splitParts(t, 2, '[values] ; pos   e.g. [3, 6, 1] ; 0');
    if (!parts.ok) return parts;
    const a = parseIntList(parts.value[0], { minLen: 1, maxLen: 8, min: -99, max: 99 });
    if (!a.ok) return a;
    const pos = parseInt1(parts.value[1], 'pos', -1, a.value.length - 1);
    if (!pos.ok) return { ok: false, error: `pos must be -1 (no loop) or an index from 0 to ${a.value.length - 1}.` };
    return { ok: true, value: { a: a.value, pos: pos.value } };
  },
  trace({ a, pos }) {
    const steps: Step[] = [];
    const n = a.length;
    const nx = (i: number) => (i < 0 ? -1 : i + 1 < n ? i + 1 : pos);
    const name = (i: number) => (i < 0 ? 'null' : `#${i} (${a[i]})`);
    const pic = (s: number, f: number, msg: string) => {
      const ptr: { i: number; label: string }[] = [];
      if (s >= 0) ptr.push({ i: s, label: s === f ? 'slow,fast' : 'slow' });
      if (f >= 0 && f !== s) ptr.push({ i: f, label: 'fast' });
      return [
        arr([...a, pos >= 0 ? `↩${pos}` : NIL], { label: pos >= 0 ? `tail links back to index ${pos}` : 'tail → null', arrows: true, pointers: ptr, tones: tones(n + 1, pos >= 0 ? { [pos]: 'y', [n]: 'm' } : { [n]: 'm' }) }),
        note(msg),
      ];
    };
    let s = 0;
    let f = 0;
    const P = 'slow 1 hop, fast 2 hops.';
    for (let guard = 0; guard < 4 * n + 4; guard++) {
      const f1 = nx(f);
      if (f1 < 0 || nx(f1) < 0) {
        steps.push(
          mk({
            at: `fast at ${name(f)}`,
            context: `slow at ${name(s)}, fast at ${name(f)}; fast.next is ${name(f1)}.`,
            before: pic(s, f, P),
            after: pic(s, -1, 'fast fell off the end: **no loop**.'),
            afterContext: 'fast reached null, so there is no loop.',
            right: { text: `fast cannot take two hops (it reaches null): return false.`, result: 'returns false' },
            wrong: [
              { text: 'Move both again.', result: 'NullPointerException (fast.next.next of null)' },
              { text: 'Return true.', result: 'returns true' },
              { text: 'Move only slow until it reaches the end.', result: `slow at the end, returns nothing yet` },
            ],
            explain: 'A list without a loop ends; fast, moving faster, hits the end first.',
          })
        );
        return { steps, result: false };
      }
      const ns = nx(s);
      const nf = nx(f1);
      const meet = ns === nf;
      steps.push(
        mk({
          at: `slow ${name(s)}, fast ${name(f)}`,
          context: `slow at ${name(s)}, fast at ${name(f)}.`,
          before: pic(s, f, P),
          after: pic(ns, nf, meet ? `Same node ${name(ns)}: **loop found**.` : P),
          afterContext: `slow at ${name(ns)}, fast at ${name(nf)}${meet ? ': the same node' : ''}.`,
          right: { text: `slow → ${name(ns)}, fast → ${name(f1)} → ${name(nf)}${meet ? ': same node, return true' : ''}.`, result: `slow ${name(ns)}, fast ${name(nf)}${meet ? ' | returns true' : ''}` },
          wrong: [
            { text: `slow → ${name(ns)}, fast → ${name(f1)} (one hop).`, result: `slow ${name(ns)}, fast ${name(f1)} (fast too slow)` },
            { text: `slow → ${name(nx(ns))} (two hops), fast → ${name(nf)}.`, result: `slow ${name(nx(ns))}, fast ${name(nf)} (slow too fast)` },
            meet ? { text: 'Keep going: they must meet twice.', result: `slow ${name(ns)}, fast ${name(nf)} (missed the meeting)` } : { text: `Return true: the list is long.`, result: 'returns true (guess)' },
          ],
          explain: meet ? 'Two pointers on the same node can only happen inside a loop.' : 'Inside a loop, fast gains one node per round on slow, so it cannot jump over it.',
        })
      );
      s = ns;
      f = nf;
      if (meet) return { steps, result: true };
    }
    return { steps, result: false };
  },
  solve({ a, pos }) {
    const seen = new Set<number>();
    let i = 0;
    while (i >= 0) {
      if (seen.has(i)) return true;
      seen.add(i);
      i = i + 1 < a.length ? i + 1 : pos;
    }
    return false;
  },
  hint: 'If there is a loop, can a pointer moving twice as fast ever reach null?',
  java: `boolean hasCycle(ListNode head) {
    ListNode slow = head, fast = head;
    while (fast != null && fast.next != null) {
        slow = slow.next;
        fast = fast.next.next;
        if (slow == fast) return true;
    }
    return false;
}`,
  bug: {
    code: `ListNode slow = head, fast = head;
while (fast != null && fast.next != null) {
    slow = slow.next;
    fast = fast.next;
    if (slow == fast) return true;
}
return false;`,
    question: 'What does this return for a list with a loop?',
    correct: 'It loops forever: fast moves one hop like slow, so it never catches up and never reaches null.',
    wrong: ['true, which is right.', 'false.', 'It throws a NullPointerException.'],
    explain: 'fast must take two hops so the gap shrinks by one each round inside the loop.',
  },
  why: {
    question: 'Why can fast not jump over slow inside the loop?',
    correct: 'Each round the gap from fast to slow shrinks by exactly one, so it reaches zero instead of skipping past.',
    wrong: ['Because the loop always has even length.', 'Because slow waits for fast.', 'Because values are unique.'],
    explain: 'fast gains 2 - 1 = 1 node per round.',
  },
  pseudo: {
    decisions: [
      { label: 'slow one step, fast two steps', any: [/(slow|tortoise).{0,60}(fast|hare)/, /(one|1).{0,30}(two|2) (step|hop)/] },
      { label: 'fast reaching null means no loop', any: [/(null|end|none).{0,40}(false|no (loop|cycle))/, /(false|no (loop|cycle)).{0,40}(null|end)/] },
      { label: 'meeting means a loop', any: [/(meet|same node|equal|catch).{0,40}(true|loop|cycle)/] },
    ],
    reject: [{ re: /\b(hash ?set|visited set|set of)/, msg: 'A set works but uses O(n) memory; this round wants two pointers (O(1)).' }],
  },
  javaCheck: {
    must: [
      must(/fast\s*=\s*fast\s*\.\s*next\s*\.\s*next|(\w+)\s*=\s*\1\s*\.\s*next\s*\.\s*next/, 'fast takes two hops: fast = fast.next.next.'),
      must(/!=\s*null/, 'Stop when fast or fast.next is null.'),
    ],
    mustNot: [must(/HashSet|Set\s*</, 'Use two pointers, not a set (O(1) memory).')],
  },
};

// ---------------------------------------------------------------- Reorder list

export const reorderList: Problem<number[], number[]> = {
  id: 'reorder-list',
  pattern: 'linked',
  title: 'Reorder list',
  level: 'Medium',
  summary: 'Split, reverse the back, weave.',
  takeaway: 'Find the middle with slow/fast and cut after it. Reverse the back half. Then weave: one from the front, one from the reversed back, until the back runs out.',
  defaultInput: '[2, 7, 4, 9, 6]',
  secondInput: '[5, 1, 8, 3]',
  custom: true,
  inputHint: 'The list head first, 2 to 8 numbers. Example: [1, 5, 2, 8]',
  parse: (t) => parseIntList(t, { minLen: 2, maxLen: 8, min: -99, max: 99 }),
  trace(a) {
    const steps: Step[] = [];
    const n = a.length;
    let s = 0;
    let f = 0;
    const walk = (sl: number, fa: number, msg: string) => [
      arr(a, { arrows: true, pointers: sl === fa ? [{ i: sl, label: 'slow,fast' }] : [{ i: sl, label: 'slow' }, { i: fa, label: 'fast' }], tones: tones(n, { [sl]: 'w' }) }),
      note(msg),
    ];
    while (f + 2 < n) {
      steps.push(
        mk({
          at: `slow ${a[s]}, fast ${a[f]}`,
          context: `slow at index ${s}, fast at index ${f}; fast can still take two hops.`,
          before: walk(s, f, 'Find the middle: slow 1 hop, fast 2 hops.'),
          after: walk(s + 1, f + 2, 'Find the middle: slow 1 hop, fast 2 hops.'),
          afterContext: `slow at index ${s + 1}, fast at index ${f + 2}.`,
          right: { text: `slow → ${a[s + 1]}, fast → ${a[f + 2]}.`, result: `slow #${s + 1}, fast #${f + 2}` },
          wrong: [
            { text: `slow → ${a[s + 1]}, fast → ${a[f + 1]} (one hop).`, result: `slow #${s + 1}, fast #${f + 1} (fast too slow)` },
            { text: `Stop: cut after ${a[s]}.`, result: `cut after #${s} (too early)` },
            { text: 'Reverse the whole list now.', result: `list ${L([...a].reverse())} (no split)` },
          ],
          explain: 'When fast is near the end, slow is at the end of the front half.',
        })
      );
      s++;
      f += 2;
    }
    const front = a.slice(0, s + 1);
    const back = a.slice(s + 1);
    steps.push(
      mk({
        at: `slow ${a[s]}, fast ${a[f]}`,
        context: `slow at index ${s}, fast at index ${f}; fast has fewer than two hops left.`,
        before: walk(s, f, 'Find the middle: slow 1 hop, fast 2 hops.'),
        after: [chain(front, 'front half', [], { [s]: 'g' }), chain(back, 'back half', [], {}), note(`Cut: ${a[s]}.next = null.`)],
        afterContext: `Cut after ${a[s]}: front ${L(front)}, back ${L(back)}.`,
        right: { text: `Cut after slow (${a[s]}.next = null): front ${L(front)}, back ${L(back)}.`, result: `front ${L(front)} | back ${L(back)}` },
        wrong: [
          ...(s > 0 ? [{ text: `Cut before slow: front ${L(a.slice(0, s))}.`, result: `front ${L(a.slice(0, s))} | back ${L(a.slice(s))}` }] : []),
          { text: 'Keep the list whole and weave from both ends.', result: `front ${L(a)} | back (same nodes, a loop)` },
          { text: `Cut after fast (${a[f]}).`, result: `front ${L(a.slice(0, f + 1))} | back ${L(a.slice(f + 1))}` },
        ],
        explain: 'The front half keeps the middle node; cutting stops the weave from running into a loop.',
      })
    );
    const rev = [...back].reverse();
    steps.push(
      mk({
        at: 'reverse the back half',
        context: `Front ${L(front)}, back ${L(back)}.`,
        before: [chain(front, 'front half'), chain(back, 'back half')],
        after: [chain(front, 'front half'), chain(rev, 'back half, reversed', [], { 0: 'g' })],
        afterContext: `Back reversed: ${L(rev)}.`,
        right: { text: `Reverse the back half: ${L(back)} becomes ${L(rev)}.`, result: `front ${L(front)} | back ${L(rev)}` },
        wrong: [
          ...(back.length > 1 ? [{ text: 'Keep the back half in order.', result: `front ${L(front)} | back ${L(back)} (not reversed)` }] : []),
          ...(front.length > 1 ? [{ text: 'Reverse the front half instead.', result: `front ${L([...front].reverse())} | back ${L(back)}` }] : []),
          { text: 'Reverse the whole list.', result: `list ${L([...a].reverse())}` },
        ],
        explain: 'The weave needs the back from its last node first, which a singly linked list can only give after reversing.',
      })
    );
    const out: number[] = [];
    for (let k = 0; k < front.length; k++) {
      const before = [...out];
      out.push(front[k]);
      if (k < rev.length) out.push(rev[k]);
      if (k >= rev.length) continue;
      const nxt = front[k + 1];
      steps.push(
        mk({
          at: `weave ${front[k]} and ${rev[k]}`,
          context: `Woven so far: ${L(before)}. Next front ${front[k]}, next back ${rev[k]}.`,
          before: [chain(before, 'woven'), chain(front.slice(k), 'front (rest)', [{ i: 0, label: 'p' }]), chain(rev.slice(k), 'back (rest)', [{ i: 0, label: 'q' }])],
          after: [chain([...out], 'woven', [], { [out.length - 1]: 'g', [out.length - 2]: 'g' }), chain(front.slice(k + 1), 'front (rest)', [{ i: 0, label: 'p' }]), chain(rev.slice(k + 1), 'back (rest)', [{ i: 0, label: 'q' }])],
          afterContext: `Woven: ${L(out)}.`,
          right: { text: `Link ${front[k]} → ${rev[k]} → ${nxt ?? 'null'}.`, result: `woven ${L(out)}` },
          wrong: [
            ...(nxt !== undefined ? [{ text: `Link ${front[k]} → ${nxt} and skip ${rev[k]}.`, result: `woven ${L([...before, front[k]])} (lost ${rev[k]})` }] : []),
            { text: `Link ${rev[k]} → ${front[k]} (back first).`, result: `woven ${L([...before, rev[k], front[k]])}` },
            ...(rev.length > k + 1 ? [{ text: `Link ${front[k]} → ${rev[rev.length - 1]} (the back's last node).`, result: `woven ${L([...before, front[k], rev[rev.length - 1]])}` }] : []),
          ],
          explain: 'Save both next pointers, then put the back node between the front node and its old next.',
        })
      );
    }
    return { steps, result: out };
  },
  solve(a) {
    const out: number[] = [];
    let i = 0;
    let j = a.length - 1;
    while (i <= j) {
      out.push(a[i++]);
      if (i <= j) out.push(a[j--]);
    }
    return out;
  },
  hint: 'Which node goes after the first one? How do you reach the last node from the front cheaply?',
  java: `void reorderList(ListNode head) {
    ListNode slow = head, fast = head;
    while (fast.next != null && fast.next.next != null) {
        slow = slow.next;
        fast = fast.next.next;
    }
    ListNode back = slow.next;
    slow.next = null;
    ListNode prev = null;
    while (back != null) {
        ListNode nx = back.next;
        back.next = prev;
        prev = back;
        back = nx;
    }
    ListNode p = head, q = prev;
    while (q != null) {
        ListNode pn = p.next, qn = q.next;
        p.next = q;
        q.next = pn;
        p = pn;
        q = qn;
    }
}`,
  bug: {
    code: `ListNode slow = head, fast = head;
while (fast.next != null && fast.next.next != null) {
    slow = slow.next;
    fast = fast.next.next;
}
ListNode back = slow.next;
ListNode prev = null;
while (back != null) {
    ListNode nx = back.next;
    back.next = prev;
    prev = back;
    back = nx;
}
// weave head and prev as usual`,
    question: 'What is missing?',
    correct: 'slow.next = null: the front half still points into the back, so the woven list ends in a loop.',
    wrong: ['Nothing is missing.', 'The back half should not be reversed.', 'fast should start at head.next.next.'],
    explain: 'Cut the list after the middle before weaving.',
  },
  why: {
    question: 'Why reverse the back half instead of walking to the end each time?',
    correct: 'Walking to the end for each node is O(n²); reversing once makes the back available in order, so the whole thing is O(n).',
    wrong: ['Because the back half is sorted.', 'Because Java cannot walk to the end.', 'Because reversing saves memory over the cut.'],
    explain: 'Split, reverse and weave are each one linear pass.',
  },
  pseudo: {
    decisions: [
      { label: 'find the middle with slow and fast', any: [/(middle|mid|half).{0,60}(slow|fast)/, /(slow|fast).{0,60}(middle|mid|half)/] },
      { label: 'reverse the back half', any: [/(reverse).{0,40}(back|second|rest|half)/] },
      { label: 'weave front and back alternately', any: [/(weave|alternate|interleave|merge|zip|one from)/] },
    ],
  },
  javaCheck: {
    must: [
      must(/\.\s*next\s*=\s*null/, 'Cut after the middle: slow.next = null.'),
      must(/(\w+)\s*=\s*\1\s*\.\s*next\s*\.\s*next/, 'Find the middle: fast takes two hops.'),
    ],
  },
};

// ---------------------------------------------------------------- Remove nth node from end

export const removeNth: Problem<{ a: number[]; n: number }, number[]> = {
  id: 'remove-nth',
  pattern: 'linked',
  title: 'Remove nth node from end',
  level: 'Medium',
  summary: 'A gap of n between two pointers.',
  takeaway: 'Start both at a dummy. Move fast n + 1 hops, then move both until fast is null: slow is then just before the node to remove, so slow.next = slow.next.next. The dummy handles removing the head.',
  defaultInput: '[6, 2, 9, 4, 7] ; 2',
  secondInput: '[3, 5] ; 2',
  custom: true,
  inputHint: '[values] ; n with 1 to 7 values and n from 1 to the length. Example: [4, 1, 8] ; 1',
  parse(t) {
    const parts = splitParts(t, 2, '[values] ; n   e.g. [4, 1, 8] ; 1');
    if (!parts.ok) return parts;
    const a = parseIntList(parts.value[0], { minLen: 1, maxLen: 7, min: -99, max: 99 });
    if (!a.ok) return a;
    const n = parseInt1(parts.value[1], 'n', 1, a.value.length);
    if (!n.ok) return { ok: false, error: `n must be between 1 and ${a.value.length} (the list length).` };
    return { ok: true, value: { a: a.value, n: n.value } };
  },
  trace({ a, n }) {
    const steps: Step[] = [];
    const cells = ['D', ...a.map(String), 'null'];
    const len = a.length;
    const nm = (i: number) => (i === 0 ? 'dummy' : i === len + 1 ? 'null' : String(cells[i]));
    const pic = (s: number, f: number, msg: string, marks: Record<number, 'x' | 'g'> = {}) => [
      arr(cells, { arrows: true, pointers: s === f ? [{ i: s, label: 'slow,fast' }] : [{ i: s, label: 'slow' }, { i: f, label: 'fast' }], tones: tones(cells.length, { 0: 'm', [len + 1]: 'm', ...marks }) }),
      note(msg),
    ];
    const gapTo = n + 1;
    steps.push(
      mk({
        at: `n = ${n}`,
        context: `slow and fast both start at the dummy before ${a[0]}.`,
        before: pic(0, 0, `Remove the ${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'} node from the end.`),
        after: pic(0, gapTo, `fast is ${n + 1} hops ahead of slow.`),
        afterContext: `fast is at ${nm(gapTo)}, ${n + 1} hops ahead of slow.`,
        right: { text: `Move fast ${n + 1} hops ahead (to ${nm(gapTo)}).`, result: `slow dummy, fast ${nm(gapTo)}` },
        wrong: [
          { text: `Move fast ${n} hops ahead (to ${nm(n)}).`, result: `slow dummy, fast ${nm(n)} (gap one short)` },
          ...(gapTo !== len + 1 ? [{ text: 'Move fast to the end of the list.', result: 'slow dummy, fast null (no gap kept)' }] : []),
          { text: 'Move both one hop together.', result: `slow ${nm(1)}, fast ${nm(1)} (no gap)` },
        ],
        explain: `With a gap of n + 1, when fast reaches null slow stops just before the node to remove.`,
      })
    );
    let s = 0;
    let f = gapTo;
    while (f <= len) {
      steps.push(
        mk({
          at: `slow ${nm(s)}, fast ${nm(f)}`,
          context: `slow at ${nm(s)}, fast at ${nm(f)}; fast is not null yet.`,
          before: pic(s, f, 'Keep the gap: both move one hop.'),
          after: pic(s + 1, f + 1, 'Keep the gap: both move one hop.'),
          afterContext: `slow at ${nm(s + 1)}, fast at ${nm(f + 1)}.`,
          right: { text: `Both one hop: slow → ${nm(s + 1)}, fast → ${nm(f + 1)}.`, result: `slow ${nm(s + 1)}, fast ${nm(f + 1)}` },
          wrong: [
            ...(f + 2 <= len + 1 ? [{ text: `fast two hops, slow one.`, result: `slow ${nm(s + 1)}, fast ${nm(f + 2)} (gap grew)` }] : []),
            { text: `Remove ${nm(s + 1)} now (slow.next).`, result: `removed ${nm(s + 1)} (too early)` },
            { text: `Move only fast → ${nm(f + 1)}.`, result: `slow ${nm(s)}, fast ${nm(f + 1)} (slow left behind)` },
          ],
          explain: 'Moving both keeps the gap fixed at n + 1.',
        })
      );
      s++;
      f++;
    }
    const out = [...a.slice(0, s), ...a.slice(s + 1)];
    steps.push(
      mk({
        at: `fast is null`,
        context: `slow at ${nm(s)}, fast at null.`,
        before: pic(s, f, 'fast reached null.'),
        after: [...pic(s, f, `Unlinked ${a[s]}: ${nm(s)}.next skips it.`, { [s + 1]: 'x' }), chain(out, 'result')],
        afterContext: `Removed ${a[s]}; the list is ${L(out)}.`,
        right: { text: `slow.next = slow.next.next: unlink ${a[s]}.`, result: `returns ${L(out)}` },
        wrong: [
          ...(s > 0 ? [{ text: `Unlink slow itself (${nm(s)}).`, result: `returns ${L([...a.slice(0, s - 1), ...a.slice(s)])}` }] : []),
          ...(s + 1 < len ? [{ text: `Unlink ${a[s + 1]} (two after slow).`, result: `returns ${L([...a.slice(0, s + 1), ...a.slice(s + 2)])}` }] : []),
          { text: 'Return head without unlinking.', result: `returns ${L(a)}` },
        ],
        explain: `The node after slow is the ${n}th from the end. Return dummy.next, which is right even when the head was removed.`,
      })
    );
    return { steps, result: out };
  },
  solve: ({ a, n }) => a.filter((_, i) => i !== a.length - n),
  hint: 'If fast is n + 1 nodes ahead and reaches null, where is slow?',
  java: `ListNode removeNthFromEnd(ListNode head, int n) {
    ListNode dummy = new ListNode(0, head), slow = dummy, fast = dummy;
    for (int i = 0; i <= n; i++) fast = fast.next;
    while (fast != null) {
        slow = slow.next;
        fast = fast.next;
    }
    slow.next = slow.next.next;
    return dummy.next;
}`,
  bug: {
    code: `ListNode dummy = new ListNode(0, head), slow = dummy, fast = dummy;
for (int i = 0; i < n; i++) fast = fast.next;
while (fast != null) {
    slow = slow.next;
    fast = fast.next;
}
slow.next = slow.next.next;
return dummy.next;`,
    question: 'What does this do for [6, 2, 9, 4, 7] with n = 2?',
    correct: 'It removes 7, the last node, instead of 4: with a gap of n, slow stops one node too far.',
    wrong: ['It removes 4, which is right.', 'It removes 9.', 'It throws on slow.next.next.'],
    explain: 'Either move fast n + 1 hops and loop while fast != null, or n hops and loop while fast.next != null.',
  },
  why: {
    question: 'Why start slow and fast at a dummy node?',
    correct: 'When the head itself is removed, slow must stand before it; the dummy is that node.',
    wrong: ['Because the list may be empty.', 'Because the dummy stores n.', 'Because fast needs a head start.'],
    explain: 'Return dummy.next so a removed head is handled with no special case.',
  },
  pseudo: {
    decisions: [
      { label: 'move fast n (+1) ahead', any: [/(fast|first|lead).{0,40}(n|ahead|gap)/, /(gap|ahead).{0,20}\bn\b/] },
      { label: 'move both until fast is null / at the end', any: [/(both|together).{0,60}(null|end)/, /(until|while).{0,30}(fast|lead).{0,30}(null|end)/] },
      { label: 'unlink the node after slow', any: [/(slow|behind).{0,40}next.{0,20}(next|skip)/, /(skip|unlink|remove|delete).{0,40}(next|node)/] },
    ],
  },
  javaCheck: {
    must: [must(/\.\s*next\s*=\s*\w+\s*\.\s*next\s*\.\s*next/, 'Unlink with slow.next = slow.next.next.')],
    custom(c) {
      const plusOne = /<=\s*n\b|<\s*n\s*\+\s*1/.test(c);
      const untilNull = /while\s*\(\s*\w+\s*!=\s*null\s*\)/.test(c);
      const untilLast = /while\s*\(\s*\w+\s*\.\s*next\s*!=\s*null\s*\)/.test(c);
      if ((plusOne && untilNull) || (!plusOne && /<\s*n\b/.test(c) && untilLast)) return null;
      return 'The gap is off by one: move fast n + 1 hops and loop while fast != null (or n hops and loop while fast.next != null).';
    },
  },
};

// ---------------------------------------------------------------- Copy list with random pointer

type RNode = { v: number; r: number | null };
const rText = (ns: RNode[]) => `[${ns.map((x) => `[${x.v}, ${x.r === null ? 'null' : x.r}]`).join(', ')}]`;

export const copyRandom: Problem<RNode[], string> = {
  id: 'copy-random',
  pattern: 'linked',
  title: 'Copy list with random pointer',
  level: 'Medium',
  summary: 'Map old nodes to new ones.',
  takeaway: 'Pass 1: make a copy of every node and remember old → new in a map. Pass 2: copy.next = map[old.next] and copy.random = map[old.random]. A random pointer must point at a copy, never at an old node.',
  defaultInput: '[[4, 2], [9, null], [1, 0]]',
  secondInput: '[[7, 0], [3, 0]]',
  custom: true,
  inputHint: 'Each node as [value, random index or null], head first, 1 to 5 nodes. Example: [[5, 1], [2, null]]',
  parse(t) {
    const s = t.trim();
    if (!/^\[.*\]$/.test(s)) return { ok: false, error: 'Use the form [[value, random], ...], e.g. [[5, 1], [2, null]].' };
    const inner = s.slice(1, -1).trim();
    const re = /\[\s*(-?\d+)\s*,\s*(null|-?\d+)\s*\]/gy;
    const out: RNode[] = [];
    let pos = 0;
    while (pos < inner.length) {
      re.lastIndex = pos;
      const m = re.exec(inner);
      if (!m) return { ok: false, error: 'Each node is [value, random index or null], e.g. [[5, 1], [2, null]].' };
      out.push({ v: Number(m[1]), r: m[2] === 'null' ? null : Number(m[2]) });
      pos = re.lastIndex;
      const sep = /^\s*,?\s*/.exec(inner.slice(pos))!;
      pos += sep[0].length;
    }
    if (out.length < 1) return { ok: false, error: 'Give at least one node.' };
    if (out.length > 5) return { ok: false, error: 'Keep it to at most 5 nodes, so the trace stays small.' };
    if (out.some((x) => Math.abs(x.v) > 99)) return { ok: false, error: 'Values must be from -99 to 99.' };
    const bad = out.find((x) => x.r !== null && (x.r < 0 || x.r >= out.length));
    if (bad) return { ok: false, error: `random ${bad.r} is not a node index (0 to ${out.length - 1}).` };
    return { ok: true, value: out };
  },
  trace(ns) {
    const steps: Step[] = [];
    const n = ns.length;
    const tbl = (made: number, wired: number, msg?: string) => [
      table(
        ['old #', 'val', 'old random →', 'copy', 'copy.next', 'copy.random'],
        ns.map((x, i) => [
          `#${i}`,
          String(x.v),
          x.r === null ? 'null' : `#${x.r}`,
          i < made ? `${x.v}'` : '—',
          i < wired ? (i + 1 < n ? `${ns[i + 1].v}' (#${i + 1}')` : 'null') : '—',
          i < wired ? (x.r === null ? 'null' : `${ns[x.r].v}' (#${x.r}')`) : '—',
        ]),
        'map old → copy',
        tones(n, Object.fromEntries(ns.map((_, i) => [i, i < wired ? 'g' : i < made ? 'w' : '.'])))
      ),
      ...(msg ? [note(msg)] : []),
    ];
    for (let i = 0; i < n; i++) {
      steps.push(
        mk({
          at: `pass 1, old #${i} (${ns[i].v})`,
          context: `Copies made: ${i}. Next old node #${i} has value ${ns[i].v}.`,
          before: tbl(i, 0),
          after: tbl(i + 1, 0),
          afterContext: `map now holds ${i + 1} cop${i ? 'ies' : 'y'}.`,
          right: { text: `Make copy ${ns[i].v}' and store map[#${i}] = ${ns[i].v}'. Do not wire pointers yet.`, result: `map has #0..#${i}, nothing wired` },
          wrong: [
            ...(ns[i].r !== null ? [{ text: `Make ${ns[i].v}' and set its random to old #${ns[i].r} now.`, result: `copy ${ns[i].v}'.random → old #${ns[i].r} (points into the old list)` }] : []),
            { text: `Make ${ns[i].v}' and point it at old #${i}.next.`, result: `copy ${ns[i].v}'.next → old node (mixed lists)` },
            ...(i > 0 ? [{ text: `Reuse old #${i} as its own copy.`, result: `map[#${i}] = old #${i} (not a copy)` }] : []),
          ],
          explain: 'A random pointer may point forward to a node not copied yet, so make every copy first.',
        })
      );
    }
    for (let i = 0; i < n; i++) {
      const r = ns[i].r;
      const rn = r === null ? 'null' : `map[#${r}] = ${ns[r].v}'`;
      steps.push(
        mk({
          at: `pass 2, old #${i} (${ns[i].v})`,
          context: `Every copy exists; ${i} wired. Old #${i}: next ${i + 1 < n ? `#${i + 1}` : 'null'}, random ${r === null ? 'null' : `#${r}`}.`,
          before: tbl(n, i),
          after: tbl(n, i + 1, i === n - 1 ? 'Every copy is wired: return map[head].' : undefined),
          afterContext: `${ns[i].v}' is wired.`,
          right: { text: `${ns[i].v}'.next = ${i + 1 < n ? `map[#${i + 1}] = ${ns[i + 1].v}'` : 'null'}; ${ns[i].v}'.random = ${rn}.`, result: `${ns[i].v}' → next ${i + 1 < n ? `#${i + 1}'` : 'null'}, random ${r === null ? 'null' : `#${r}'`}` },
          wrong: [
            ...(r !== null ? [{ text: `${ns[i].v}'.random = old.random (old #${r}).`, result: `${ns[i].v}' → random old #${r} (into the old list)` }] : []),
            ...(i + 1 < n ? [{ text: `${ns[i].v}'.next = old.next (old #${i + 1}).`, result: `${ns[i].v}' → next old #${i + 1} (into the old list)` }] : []),
            ...(r !== null && r !== i ? [{ text: `${ns[i].v}'.random = ${ns[i].v}' (itself).`, result: `${ns[i].v}' → random #${i}' (itself)` }] : []),
            { text: `${ns[i].v}'.random = null.`, result: `${ns[i].v}' → random null (dropped)` },
          ],
          explain: 'Every pointer in the copy goes through the map, so it lands on a copy.',
        })
      );
    }
    return { steps, result: rText(ns) };
  },
  solve(ns) {
    // Interleave copies (A → A' → B → B'), set randoms, then split: no map at all.
    type N = { v: number; next: N | null; random: N | null };
    const old: N[] = ns.map((x) => ({ v: x.v, next: null, random: null }));
    old.forEach((o, i) => {
      o.next = old[i + 1] ?? null;
      o.random = ns[i].r === null ? null : old[ns[i].r as number];
    });
    for (let p: N | null = old[0]; p; p = p.next!.next) p.next = { v: p.v, next: p.next, random: null };
    for (let p: N | null = old[0]; p; p = p.next!.next) p.next!.random = p.random ? p.random.next : null;
    const head = old[0].next!;
    for (let p: N | null = old[0]; p; p = p.next) {
      const c: N = p.next!;
      p.next = c.next;
      c.next = c.next ? c.next.next : null;
    }
    const copies: N[] = [];
    for (let c: N | null = head; c; c = c.next) copies.push(c);
    if (copies.some((c) => old.includes(c) || (c.random && old.includes(c.random)))) return 'shares nodes with the old list';
    return rText(copies.map((c) => ({ v: c.v, r: c.random ? copies.indexOf(c.random) : null })));
  },
  hint: 'A random pointer may point to a node you have not copied yet. What would you need to have first?',
  java: `Node copyRandomList(Node head) {
    Map<Node, Node> map = new HashMap<>();
    for (Node cur = head; cur != null; cur = cur.next) map.put(cur, new Node(cur.val));
    for (Node cur = head; cur != null; cur = cur.next) {
        map.get(cur).next = map.get(cur.next);
        map.get(cur).random = map.get(cur.random);
    }
    return map.get(head);
}`,
  bug: {
    code: `Map<Node, Node> map = new HashMap<>();
for (Node cur = head; cur != null; cur = cur.next) map.put(cur, new Node(cur.val));
for (Node cur = head; cur != null; cur = cur.next) {
    map.get(cur).next = map.get(cur.next);
    map.get(cur).random = cur.random;
}
return map.get(head);`,
    question: 'What is wrong with the copy?',
    correct: 'Its random pointers point at nodes of the old list, so the copy is not independent.',
    wrong: ['Nothing: the values are copied.', 'The next pointers are wrong.', 'It throws when random is null.'],
    explain: 'Use map.get(cur.random) so random lands on the copy.',
  },
  why: {
    question: 'Why two passes instead of one?',
    correct: 'random may point forward to a node with no copy yet; after pass 1 every copy exists, so pass 2 can wire any pointer.',
    wrong: ['Because HashMap needs two passes.', 'Because next must be set before values.', 'Because random is always backwards.'],
    explain: 'Make all copies, then wire.',
  },
  pseudo: {
    decisions: [
      { label: 'map each old node to a new copy', any: [/(map|hash|dictionary).{0,60}(copy|new|clone)/, /(copy|clone|new).{0,60}(map|hash|dictionary)/] },
      { label: 'set next through the map', any: [/next.{0,40}(map|copy of|clone)/] },
      { label: 'set random through the map', any: [/random.{0,40}(map|copy of|clone)/] },
    ],
  },
  javaCheck: {
    must: [must(/\.\s*random\s*=\s*\w+\s*\.\s*get\s*\(|\.\s*random\s*=\s*\w+\s*\.\s*random\s*\.\s*next/, 'Set random to the copy: map.get(cur.random).')],
  },
};

// ---------------------------------------------------------------- Add two numbers

function digits(t: string, name: string): Parsed<number[]> {
  const p = parseIntList(t, { minLen: 1, maxLen: 5, min: 0, max: 9, name });
  if (!p.ok) return p;
  if (p.value.length > 1 && p.value[p.value.length - 1] === 0) return { ok: false, error: `${name} ends in 0: the last node is the leading digit, so it cannot be 0.` };
  return p;
}

export const addTwo: Problem<{ a: number[]; b: number[] }, number[]> = {
  id: 'add-two',
  pattern: 'linked',
  title: 'Add two numbers',
  level: 'Medium',
  summary: 'Digit by digit with a carry.',
  takeaway: 'The digits are stored ones-first, so add from the heads: digit = (x + y + carry) % 10, carry = sum / 10. A missing digit counts as 0, and a carry left at the end becomes one more node.',
  defaultInput: '[4, 8, 2] ; [7, 5]',
  secondInput: '[9, 9] ; [1]',
  custom: true,
  inputHint: 'Two numbers as digit lists, ones digit first, 1 to 5 digits each. [4, 8, 2] is 284. Example: [5, 1] ; [8]',
  parse(t) {
    const parts = splitParts(t, 2, '[digits] ; [digits]   e.g. [5, 1] ; [8]');
    if (!parts.ok) return parts;
    const a = digits(parts.value[0], 'The first number');
    if (!a.ok) return a;
    const b = digits(parts.value[1], 'The second number');
    if (!b.ok) return b;
    return { ok: true, value: { a: a.value, b: b.value } };
  },
  trace({ a, b }) {
    const steps: Step[] = [];
    const out: number[] = [];
    let carry = 0;
    const n = Math.max(a.length, b.length);
    const pic = (i: number, o: number[], c: number) => [
      chain(a, 'first (ones first)', [{ i, label: 'p' }], { [i]: 'w' }),
      chain(b, 'second (ones first)', [{ i, label: 'q' }], { [i]: 'w' }),
      chain(o, 'sum (ones first)', [], { [o.length - 1]: 'g' }),
      chips('carry', [c]),
    ];
    for (let i = 0; i < n; i++) {
      const x = a[i] ?? 0;
      const y = b[i] ?? 0;
      const s = x + y + carry;
      const d = s % 10;
      const c = Math.floor(s / 10);
      const no = [...out, d];
      const xs = a[i] === undefined ? '0 (no digit)' : String(x);
      const ys = b[i] === undefined ? '0 (no digit)' : String(y);
      steps.push(
        mk({
          at: `digit ${i}`,
          context: `Digits here: ${xs} and ${ys}; carry in ${carry}. Sum so far ${L(out)}.`,
          before: pic(i, out, carry),
          after: pic(i, no, c),
          afterContext: `Wrote ${d}; carry ${c}.`,
          right: { text: `${x} + ${y} + carry ${carry} = ${s}: write ${d}, carry ${c}.`, result: `sum ${L(no)}, carry ${c}` },
          wrong: [
            ...(s >= 10 ? [{ text: `${x} + ${y} + ${carry} = ${s}: write ${s}.`, result: `sum ${L([...out, s])} (two digits in one node)` }] : []),
            ...(s >= 10 ? [{ text: `Write ${d} and drop the carry.`, result: `sum ${L(no)}, carry 0 (lost)` }] : []),
            ...(carry ? [{ text: `${x} + ${y} = ${x + y}: write ${(x + y) % 10} (ignore the carry in).`, result: `sum ${L([...out, (x + y) % 10])}, carry ${Math.floor((x + y) / 10)} (carry in ignored)` }] : []),
            ...(a[i] === undefined || b[i] === undefined ? [{ text: 'One number ran out: stop here.', result: `sum ${L(out)} (stopped early)` }] : []),
          ],
          explain: 'Each node holds one digit; anything from 10 up moves to the next digit as the carry.',
        })
      );
      out.push(d);
      carry = c;
    }
    if (carry) {
      const no = [...out, carry];
      steps.push(
        mk({
          at: 'both lists ended',
          context: `No digits left, carry ${carry}. Sum so far ${L(out)}.`,
          before: pic(n, out, carry),
          after: pic(n, no, 0),
          afterContext: `Added a node ${carry}: ${L(no)}.`,
          right: { text: `Carry ${carry} is left: add one more node ${carry}.`, result: `returns ${L(no)}` },
          wrong: [
            { text: 'Return now; the carry is not a digit.', result: `returns ${L(out)} (lost the carry)` },
            { text: 'Add a node 0.', result: `returns ${L([...out, 0])}` },
          ],
          explain: 'A carry out of the last digit is the new leading digit.',
        })
      );
      out.push(carry);
    }
    return { steps, result: out };
  },
  solve({ a, b }) {
    const num = (d: number[]) => BigInt([...d].reverse().join(''));
    return [...String(num(a) + num(b))].reverse().map(Number);
  },
  hint: 'Add like on paper, starting from the ones digit. What happens to a sum of 10 or more?',
  java: `ListNode addTwoNumbers(ListNode l1, ListNode l2) {
    ListNode dummy = new ListNode(0), tail = dummy;
    int carry = 0;
    while (l1 != null || l2 != null || carry != 0) {
        int sum = carry;
        if (l1 != null) { sum += l1.val; l1 = l1.next; }
        if (l2 != null) { sum += l2.val; l2 = l2.next; }
        tail.next = new ListNode(sum % 10);
        tail = tail.next;
        carry = sum / 10;
    }
    return dummy.next;
}`,
  bug: {
    code: `ListNode dummy = new ListNode(0), tail = dummy;
int carry = 0;
while (l1 != null || l2 != null) {
    int sum = carry;
    if (l1 != null) { sum += l1.val; l1 = l1.next; }
    if (l2 != null) { sum += l2.val; l2 = l2.next; }
    tail.next = new ListNode(sum % 10);
    tail = tail.next;
    carry = sum / 10;
}
return dummy.next;`,
    question: 'What does this return for [9, 9] ; [1] (99 + 1)?',
    correct: '[0, 0], which is 0: the final carry 1 is dropped. The answer is [0, 0, 1] (100).',
    wrong: ['[0, 0, 1], which is right.', '[1, 9].', '[10, 9].'],
    explain: 'Keep looping while carry != 0, or add a node for the carry after the loop.',
  },
  why: {
    question: 'Why is ones-first order convenient?',
    correct: 'Addition starts at the ones digit, and the heads are the ones digits, so one forward walk adds in the right order.',
    wrong: ['Because it saves memory.', 'Because the lists are sorted.', 'Because Java stores numbers that way.'],
    explain: 'With the most significant digit first you would need to reverse or use a stack.',
  },
  pseudo: {
    decisions: [
      { label: 'add digit by digit with a carry', any: [/(carry)/] },
      { label: 'write sum mod 10, carry sum / 10', any: [/(mod|%|remainder|ones digit|last digit)/, /(\/ ?10|divide|tens)/] },
      { label: 'a leftover carry becomes a new node', any: [/(carry).{0,60}(end|left|remain|extra|new node|last)/, /(end|left|remain|extra|last).{0,60}carry/] },
    ],
  },
  javaCheck: {
    must: [
      must(/%\s*10/, 'Write sum % 10 in the node.'),
      must(/while\s*\([^)]*carry|if\s*\(\s*carry/, 'Do not lose the last carry: loop while carry != 0, or add a node for it after the loop.'),
    ],
  },
};

// ---------------------------------------------------------------- LRU cache

type LruOp = { op: 'get'; key: number } | { op: 'put'; key: number; val: number };

export const lruCache: Problem<{ cap: number; ops: LruOp[] }, number[]> = {
  id: 'lru-cache',
  pattern: 'linked',
  title: 'LRU cache',
  level: 'Medium',
  summary: 'A map plus a doubly linked list.',
  takeaway: 'The list keeps use order: front = most recent, back = least recent. get moves a hit to the front; put updates or adds at the front, and when full evicts the back first. The map finds a node in O(1); the doubly linked list unlinks it in O(1).',
  defaultInput: '2 ; put 1 10, put 2 20, get 1, put 3 30, get 2, get 3',
  secondInput: '1 ; put 5 50, put 6 60, get 5, get 6',
  custom: true,
  inputHint: 'capacity ; operations. Capacity 1 to 3, then 1 to 8 of "put key value" or "get key" (keys 0-9, values 0-99). Example: 2 ; put 1 7, get 1, put 2 8',
  parse(t) {
    const parts = splitParts(t, 2, 'capacity ; ops   e.g. 2 ; put 1 7, get 1');
    if (!parts.ok) return parts;
    const cap = parseInt1(parts.value[0], 'The capacity', 1, 3);
    if (!cap.ok) return cap;
    const raw = parts.value[1].split(',').map((s) => s.trim()).filter(Boolean);
    if (raw.length < 1 || raw.length > 8) return { ok: false, error: 'Give 1 to 8 operations, so the trace stays small.' };
    const ops: LruOp[] = [];
    for (const r of raw) {
      let m = /^put\s+(\d)\s+(\d{1,2})$/i.exec(r);
      if (m) {
        ops.push({ op: 'put', key: Number(m[1]), val: Number(m[2]) });
        continue;
      }
      m = /^get\s+(\d)$/i.exec(r);
      if (m) {
        ops.push({ op: 'get', key: Number(m[1]) });
        continue;
      }
      return { ok: false, error: `"${r}" is not "put key value" or "get key" (keys 0-9, values 0-99).` };
    }
    if (!ops.some((o) => o.op === 'get')) return { ok: false, error: 'Add at least one get, so there is something to return.' };
    return { ok: true, value: { cap: cap.value, ops } };
  },
  trace({ cap, ops }) {
    const steps: Step[] = [];
    let order: { k: number; v: number }[] = [];
    const outs: number[] = [];
    const words = (o: { k: number; v: number }[]) => (o.length ? o.map((x) => `${x.k}=${x.v}`).join(' ⇄ ') : 'empty');
    const pic = (o: { k: number; v: number }[], got: number[], marks: Record<number, 'g' | 'x' | 'y'> = {}, msg?: string) => [
      arr(o.length ? o.map((x) => `${x.k}=${x.v}`) : [NIL], {
        label: `front (most recent) ⇄ back (least recent), capacity ${cap}`,
        arrows: true,
        pointers: o.length ? (o.length === 1 ? [{ i: 0, label: 'MRU,LRU' }] : [{ i: 0, label: 'MRU' }, { i: o.length - 1, label: 'LRU' }]) : [],
        tones: tones(Math.max(1, o.length), marks),
      }),
      chips('map keys', o.map((x) => x.k)),
      chips('get returned', got),
      ...(msg ? [note(msg)] : []),
    ];
    const res = (o: { k: number; v: number }[], got: number[]) => `list ${words(o)} | returned [${got.join(', ')}]`;
    for (const op of ops) {
      const idx = order.findIndex((x) => x.k === op.key);
      const ctx = `List ${words(order)} (capacity ${cap}).`;
      if (op.op === 'get') {
        if (idx >= 0) {
          const node = order[idx];
          const no = [node, ...order.filter((_, i) => i !== idx)];
          const got = [...outs, node.v];
          steps.push(
            mk({
              at: `get ${op.key}`,
              context: ctx,
              before: pic(order, outs, { [idx]: 'y' }),
              after: pic(no, got, { 0: 'g' }),
              afterContext: `Returned ${node.v}; ${op.key} is now most recent.`,
              right: { text: `Hit: return ${node.v} and move ${op.key} to the front.`, result: res(no, got) },
              wrong: [
                ...(idx > 0 ? [{ text: `Return ${node.v} and leave ${op.key} where it is.`, result: res(order, got) + ' (use not recorded)' }] : []),
                { text: 'Return -1.', result: res(order, [...outs, -1]) },
                { text: `Return ${node.v} and remove ${op.key}.`, result: res(order.filter((_, i) => i !== idx), got) + ' (removed on read)' },
              ],
              explain: 'A get is a use, so the key becomes the most recent.',
            })
          );
          order = no;
          outs.push(node.v);
        } else {
          const got = [...outs, -1];
          steps.push(
            mk({
              at: `get ${op.key}`,
              context: ctx,
              before: pic(order, outs),
              after: pic(order, got, {}, `${op.key} is not in the map.`),
              afterContext: `Returned -1; nothing moved.`,
              right: { text: `Miss: ${op.key} is not in the map; return -1, nothing moves.`, result: res(order, got) },
              wrong: [
                { text: 'Return 0.', result: res(order, [...outs, 0]) },
                ...(order.length > 1 ? [{ text: 'Return -1 and move the back node to the front.', result: res([order[order.length - 1], ...order.slice(0, -1)], got) + ' (moved a stranger)' }] : []),
                ...(order.length ? [{ text: `Return -1 and evict ${order[order.length - 1].k}.`, result: res(order.slice(0, -1), got) + ' (evicted on a miss)' }] : []),
              ],
              explain: 'A miss changes nothing.',
            })
          );
          outs.push(-1);
        }
        continue;
      }
      const node = { k: op.key, v: op.val };
      if (idx >= 0) {
        const no = [node, ...order.filter((_, i) => i !== idx)];
        steps.push(
          mk({
            at: `put ${op.key} ${op.val}`,
            context: ctx,
            before: pic(order, outs, { [idx]: 'y' }),
            after: pic(no, outs, { 0: 'g' }),
            afterContext: `${op.key} updated to ${op.val} and moved to the front.`,
            right: { text: `${op.key} exists: set it to ${op.val} and move it to the front.`, result: res(no, outs) },
            wrong: [
              { text: `Add a second ${op.key}=${op.val} at the front.`, result: res([node, ...order], outs) + ' (duplicate key)' },
              ...(idx > 0 ? [{ text: `Update ${op.key} in place; leave it where it is.`, result: res(order.map((x, i) => (i === idx ? node : x)), outs) + ' (use not recorded)' }] : []),
              ...(order.length === cap && idx !== order.length - 1 ? [{ text: `Evict ${order[order.length - 1].k}, then add ${op.key}=${op.val}.`, result: res([node, ...order.filter((_, i) => i !== idx).slice(0, -1)], outs) + ' (needless eviction)' }] : []),
            ],
            explain: 'Updating is a use too; the key stays once in the map and list.',
          })
        );
        order = no;
      } else if (order.length < cap) {
        const no = [node, ...order];
        steps.push(
          mk({
            at: `put ${op.key} ${op.val}`,
            context: ctx,
            before: pic(order, outs),
            after: pic(no, outs, { 0: 'g' }),
            afterContext: `Added ${op.key}=${op.val} at the front.`,
            right: { text: `Room left: add ${op.key}=${op.val} at the front and in the map.`, result: res(no, outs) },
            wrong: [
              ...(order.length ? [{ text: `Add ${op.key}=${op.val} at the back.`, result: res([...order, node], outs) + ' (marked least recent)' }] : []),
              ...(order.length ? [{ text: `Evict ${order[order.length - 1].k} first, then add.`, result: res([node, ...order.slice(0, -1)], outs) + ' (evicted with room left)' }] : []),
              { text: `Add ${op.key} to the map only.`, result: res(order, outs) + ` (${op.key} missing from the list)` },
            ],
            explain: 'A new key is the most recent one; there is room, so nothing is evicted.',
          })
        );
        order = no;
      } else {
        const lru = order[order.length - 1];
        const no = [node, ...order.slice(0, -1)];
        steps.push(
          mk({
            at: `put ${op.key} ${op.val}`,
            context: ctx,
            before: pic(order, outs, { [order.length - 1]: 'y' }),
            after: pic(no, outs, { 0: 'g' }, `Evicted ${lru.k}=${lru.v}.`),
            afterContext: `Evicted ${lru.k}; added ${op.key}=${op.val} at the front.`,
            right: { text: `Full: evict ${lru.k} (the back, least recent), then add ${op.key}=${op.val} at the front.`, result: res(no, outs) },
            wrong: [
              ...(order.length > 1 ? [{ text: `Evict ${order[0].k} (the front), then add ${op.key}=${op.val}.`, result: res([node, ...order.slice(1)], outs) + ' (evicted the most recent)' }] : []),
              { text: `Add ${op.key}=${op.val} without evicting.`, result: res([node, ...order], outs) + ' (over capacity)' },
              { text: `Do nothing: the cache is full.`, result: res(order, outs) + ' (put ignored)' },
            ],
            explain: 'The back of the list is the key used longest ago; it goes first.',
          })
        );
        order = no;
      }
    }
    return { steps, result: outs };
  },
  solve({ cap, ops }) {
    const m = new Map<number, number>();
    const out: number[] = [];
    for (const o of ops) {
      if (o.op === 'get') {
        if (!m.has(o.key)) out.push(-1);
        else {
          const v = m.get(o.key)!;
          m.delete(o.key);
          m.set(o.key, v);
          out.push(v);
        }
      } else {
        m.delete(o.key);
        m.set(o.key, o.val);
        if (m.size > cap) m.delete(m.keys().next().value as number);
      }
    }
    return out;
  },
  hint: 'Which key goes when the cache is full? What makes a key "recent" again?',
  java: `class LRUCache {
    class Node { int key, val; Node prev, next; Node(int k, int v) { key = k; val = v; } }
    Map<Integer, Node> map = new HashMap<>();
    Node head = new Node(0, 0), tail = new Node(0, 0);
    int cap;
    LRUCache(int capacity) { cap = capacity; head.next = tail; tail.prev = head; }
    void unlink(Node n) { n.prev.next = n.next; n.next.prev = n.prev; }
    void addFront(Node n) { n.next = head.next; n.prev = head; head.next.prev = n; head.next = n; }
    int get(int key) {
        Node n = map.get(key);
        if (n == null) return -1;
        unlink(n);
        addFront(n);
        return n.val;
    }
    void put(int key, int value) {
        Node n = map.get(key);
        if (n != null) { n.val = value; unlink(n); addFront(n); return; }
        if (map.size() == cap) { Node lru = tail.prev; unlink(lru); map.remove(lru.key); }
        n = new Node(key, value);
        map.put(key, n);
        addFront(n);
    }
}`,
  bug: {
    code: `int get(int key) {
    Node n = map.get(key);
    if (n == null) return -1;
    return n.val;
}`,
    question: 'With capacity 2: put 1, put 2, get 1, put 3. Which key is evicted?',
    correct: '1, though it was just read: get never moves it to the front, so 1 still looks least recent. Key 2 should go.',
    wrong: ['2, which is right.', '3.', 'Nothing is evicted.'],
    explain: 'A get is a use: unlink the node and add it at the front.',
  },
  why: {
    question: 'Why a doubly linked list and not a singly linked one?',
    correct: 'To move or evict a node in O(1) you must reach its previous node; prev pointers give that without a walk.',
    wrong: ['Because the map needs two pointers per key.', 'Because Java has no singly linked list.', 'Because values can repeat.'],
    explain: 'The map finds the node; prev/next let you unlink it in O(1).',
  },
  pseudo: {
    decisions: [
      { label: 'a map from key to node', any: [/(map|hash|dictionary)/] },
      { label: 'a list ordered by use, most recent at the front', any: [/(front|head|top).{0,40}(recent|newest|latest)/, /(recent|newest|latest).{0,40}(front|head|top)/, /(move|bring).{0,30}(front|head|top)/] },
      { label: 'evict the least recent (back) when full', any: [/(evict|remove|drop).{0,60}(back|tail|least|oldest|last)/, /(full|capacity).{0,60}(evict|remove|drop)/] },
    ],
  },
  javaCheck: {
    must: [must(/Map\s*<|HashMap|LinkedHashMap/, 'Use a map from key to node.')],
    custom(c) {
      if (/LinkedHashMap\s*<[^>]*>\s*\([^)]*true/.test(c)) return null;
      const g = methodBody(c, 'get');
      if (!g) return 'Write get(int key).';
      if (!/(unlink|remove|moveToFront|moveToHead|addFront|addFirst|insert|addToHead|toFront|touch)\s*\(/.test(g)) return 'get must move a hit to the front (it is a use).';
      return null;
    },
  },
};

// ---------------------------------------------------------------- Merge k sorted lists

export const mergeK: Problem<number[][], number[]> = {
  id: 'merge-k',
  pattern: 'linked',
  title: 'Merge k sorted lists',
  level: 'Hard',
  summary: 'A heap of list heads.',
  takeaway: 'Put every list head on a min-heap. Pop the smallest, link it, and push the next node of the list it came from. The heap never holds more than k nodes, so each step is O(log k).',
  defaultInput: '[2, 6] ; [1, 4, 9] ; [3]',
  secondInput: '[5] ; [] ; [1, 7]',
  custom: true,
  inputHint: '2 to 4 sorted lists separated by ";", each [] or up to 4 numbers, 1 to 10 values in all. Example: [1, 5] ; [2, 3]',
  parse(t) {
    const parts = t.split(';').map((s) => s.trim());
    if (parts.length < 2 || parts.length > 4 || parts.some((p) => p === '')) return { ok: false, error: 'Give 2 to 4 lists separated by ";", e.g. [1, 5] ; [2, 3].' };
    const lists: number[][] = [];
    for (let i = 0; i < parts.length; i++) {
      const p = sortedList(parts[i], `List ${i + 1}`, 4);
      if (!p.ok) return p;
      lists.push(p.value);
    }
    const total = lists.reduce((s, l) => s + l.length, 0);
    if (total < 1 || total > 10) return { ok: false, error: 'Use 1 to 10 values in all, so the trace stays small.' };
    return { ok: true, value: lists };
  },
  trace(lists) {
    const steps: Step[] = [];
    const pos = lists.map(() => 0);
    let heap: { v: number; l: number }[] = [];
    const out: number[] = [];
    const hText = (h: { v: number; l: number }[]) => [...h].sort((x, y) => x.v - y.v || x.l - y.l).map((x) => `${x.v} (L${x.l + 1})`);
    const pic = (p: number[], h: { v: number; l: number }[], o: number[], msg?: string) => [
      ...lists.map((l, i) => chain(l.slice(p[i]), `list ${i + 1} (rest)`)),
      chips('min-heap of heads (smallest first)', hText(h)),
      chain(o, 'merged', [], { [o.length - 1]: 'g' }),
      ...(msg ? [note(msg)] : []),
    ];
    const heads = lists.map((l, i) => (l.length ? { v: l[0], l: i } : null)).filter((x): x is { v: number; l: number } => x !== null);
    const allVals = lists.flatMap((l, i) => l.map((v) => ({ v, l: i })));
    const res = (h: { v: number; l: number }[], o: number[]) => `heap {${hText(h).join(', ')}} | merged ${L(o)}`;
    steps.push(
      mk({
        at: 'start',
        context: `${lists.length} lists; the heap is empty.`,
        before: pic(pos, [], []),
        after: pic(pos, heads, []),
        afterContext: `Heap holds the heads ${hText(heads).join(', ')}.`,
        right: { text: `Push each non-empty list's head: ${heads.map((h) => h.v).join(', ')}.`, result: res(heads, []) },
        wrong: [
          ...(allVals.length > heads.length ? [{ text: 'Push every value of every list.', result: res(allVals, []) + ' (heap of size n, not k)' }] : []),
          ...(heads.length > 1 ? [{ text: `Push only the first list's head.`, result: res(heads.slice(0, 1), []) + ' (other lists ignored)' }] : []),
          { text: 'Link list 1 to list 2 to ... and sort.', result: `merged ${L(allVals.map((x) => x.v).sort((a, b) => a - b))} (sorted copy, no heap)` },
        ],
        explain: 'The next merged value is always one of the k heads.',
      })
    );
    heap = [...heads];
    while (heap.length) {
      const min = hText(heap)[0];
      const top = [...heap].sort((x, y) => x.v - y.v || x.l - y.l)[0];
      const rest = heap.filter((x) => x !== top);
      const li = top.l;
      const np = [...pos];
      np[li]++;
      const nx = lists[li][np[li]];
      const nh = nx === undefined ? rest : [...rest, { v: nx, l: li }];
      const no = [...out, top.v];
      const big = [...heap].sort((x, y) => y.v - x.v || y.l - x.l)[0];
      steps.push(
        mk({
          at: `pop ${min}`,
          context: `Heap: ${hText(heap).join(', ')}. Merged so far: ${L(out)}.`,
          before: pic(pos, heap, out),
          after: pic(np, nh, no),
          afterContext: `Linked ${top.v}; heap ${hText(nh).join(', ') || 'empty'}.`,
          right: { text: `Pop ${top.v} (list ${li + 1}), link it; ${nx === undefined ? `list ${li + 1} is done` : `push its next, ${nx}`}.`, result: res(nh, no) },
          wrong: [
            ...(big.v !== top.v ? [{ text: `Pop the largest head ${big.v}.`, result: res(heap.filter((x) => x !== big), [...out, big.v]) + ' (out of order)' }] : []),
            ...(nx !== undefined ? [{ text: `Pop ${top.v} and push nothing.`, result: res(rest, no) + ` (lost the rest of list ${li + 1})` }] : []),
            ...(lists[li].length - np[li] > 1 ? [{ text: `Pop ${top.v} and push all of list ${li + 1}'s rest.`, result: res([...rest, ...lists[li].slice(np[li]).map((v) => ({ v, l: li }))], no) + ' (heap grows past k)' }] : []),
          ],
          explain: `${top.v} is the smallest head, so it is the smallest value left anywhere. Its list's next node replaces it.`,
        })
      );
      heap = nh;
      pos.splice(0, pos.length, ...np);
      out.push(top.v);
    }
    return { steps, result: out };
  },
  solve: (lists) => lists.flat().sort((a, b) => a - b),
  hint: 'Out of all the lists, which nodes could possibly be the next smallest?',
  java: `ListNode mergeKLists(ListNode[] lists) {
    PriorityQueue<ListNode> pq = new PriorityQueue<>((a, b) -> a.val - b.val);
    for (ListNode l : lists) if (l != null) pq.offer(l);
    ListNode dummy = new ListNode(0), tail = dummy;
    while (!pq.isEmpty()) {
        ListNode n = pq.poll();
        tail.next = n;
        tail = n;
        if (n.next != null) pq.offer(n.next);
    }
    return dummy.next;
}`,
  bug: {
    code: `PriorityQueue<ListNode> pq = new PriorityQueue<>((a, b) -> a.val - b.val);
for (ListNode l : lists) if (l != null) pq.offer(l);
ListNode dummy = new ListNode(0), tail = dummy;
while (!pq.isEmpty()) {
    ListNode n = pq.poll();
    tail.next = n;
    tail = n;
}
return dummy.next;`,
    question: 'What does this return for [2, 6], [1, 4, 9], [3]?',
    correct: '1 → 2 → 3: only the three heads ever reach the heap, so 4, 6 and 9 are lost.',
    wrong: ['1 → 2 → 3 → 4 → 6 → 9, which is right.', 'It loops forever.', 'It throws on an empty heap.'],
    explain: 'After popping a node, push its next so its list stays in the race.',
  },
  why: {
    question: 'Why does the heap hold at most k nodes?',
    correct: 'Each list has at most one node on the heap at a time: its current head. Popping one pushes at most one.',
    wrong: ['Because k is the number of values.', 'Because the heap drops the largest each time.', 'Because lists are sorted.'],
    explain: 'So each step is O(log k), and the whole merge is O(n log k).',
  },
  pseudo: {
    decisions: [
      { label: 'put every list head on a min-heap', any: [/(heap|priority queue|pq).{0,60}(head|first)/, /(head|first).{0,60}(heap|priority queue|pq)/] },
      { label: 'pop the smallest and link it', any: [/(pop|poll|take|remove).{0,40}(smallest|min|lowest|top)/] },
      { label: 'push the popped node\'s next', any: [/(push|add|offer|insert).{0,40}(next|following)/, /(next).{0,40}(push|add|offer|heap)/] },
    ],
  },
  javaCheck: {
    must: [must(/PriorityQueue/, 'Use a PriorityQueue of list heads.')],
    custom(c) {
      const pushes = (c.match(/\.\s*(offer|add)\s*\(/g) ?? []).length;
      if (pushes < 2) return 'Push each head at the start, and push the next node after every pop.';
      return null;
    },
  },
};

// ---------------------------------------------------------------- Reverse nodes in k-group

export const reverseKGroup: Problem<{ a: number[]; k: number }, number[]> = {
  id: 'reverse-k-group',
  pattern: 'linked',
  title: 'Reverse nodes in k-group',
  level: 'Hard',
  summary: 'Reverse k, reconnect, repeat.',
  takeaway: 'Before reversing, check that k nodes are left; a shorter tail stays as it is. Reverse the group, then reconnect: the node before the group points to the new group head, and the old group head (now last) points to what follows.',
  defaultInput: '[8, 3, 6, 1, 5, 2, 9] ; 3',
  secondInput: '[4, 7, 2] ; 2',
  custom: true,
  inputHint: '[values] ; k with 1 to 8 values and k from 1 to the length. Example: [5, 1, 4, 2] ; 2',
  parse(t) {
    const parts = splitParts(t, 2, '[values] ; k   e.g. [5, 1, 4, 2] ; 2');
    if (!parts.ok) return parts;
    const a = parseIntList(parts.value[0], { minLen: 1, maxLen: 8, min: -99, max: 99 });
    if (!a.ok) return a;
    const k = parseInt1(parts.value[1], 'k', 1, a.value.length);
    if (!k.ok) return { ok: false, error: `k must be between 1 and ${a.value.length} (the list length).` };
    return { ok: true, value: { a: a.value, k: k.value } };
  },
  trace({ a, k }) {
    const steps: Step[] = [];
    const out: number[] = [];
    const pic = (done: number[], start: number, msg?: string, revd = false) => {
      const g = a.slice(start, start + k);
      const cells = [...done, ...(revd ? [...g].reverse() : g), ...a.slice(start + k)];
      return [
        arr(cells, {
          arrows: true,
          pointers: start < a.length ? [{ i: done.length, label: 'group' }] : [],
          tones: tones(cells.length, Object.fromEntries(cells.map((_, i) => [i, i < done.length ? 'g' : i < done.length + g.length && g.length === k ? (revd ? 'g' : 'w') : 'm']))),
        }),
        ...(msg ? [note(msg)] : []),
      ];
    };
    for (let s = 0; s < a.length; s += k) {
      const g = a.slice(s, s + k);
      const restAll = a.slice(s);
      if (g.length === k) {
        const rg = [...g].reverse();
        const no = [...out, ...rg];
        steps.push(
          mk({
            at: `group at ${a[s]}`,
            context: `Done: ${L(out)}. From ${a[s]} on: ${L(restAll)}.`,
            before: pic(out, s),
            after: pic(out, s, `Reversed ${L(g)} and reconnected.`, true),
            afterContext: `Done: ${L(no)}.`,
            right: { text: `${k} nodes are left (${L(g)}): reverse them to ${L(rg)} and reconnect.`, result: `done ${L(no)} | rest ${L(a.slice(s + k))}` },
            wrong: [
              ...(restAll.length > k ? [{ text: `Reverse everything that is left: ${L([...restAll].reverse())}.`, result: `done ${L([...out, ...[...restAll].reverse()])} (one big reversal)` }] : []),
              ...(k > 1 ? [{ text: 'Leave this group as it is.', result: `done ${L([...out, ...g])} | rest ${L(a.slice(s + k))} (not reversed)` }] : []),
              ...(k > 2 ? [{ text: `Reverse only the first ${k - 1}.`, result: `done ${L([...out, ...g.slice(0, k - 1).reverse(), g[k - 1]])} (group too short)` }] : []),
              ...(out.length && k > 1 ? [{ text: `Reverse it but keep the previous group pointing at ${g[0]}.`, result: `done ${L([...out, g[0]])} (lost ${L(rg.slice(0, -1))})` }] : []),
            ],
            explain: `Count first: there are ${k} nodes, so this group is reversed. The node before it then points to ${rg[0]}, and ${g[0]} (now last) points on to ${a[s + k] ?? 'null'}.`,
          })
        );
        out.push(...rg);
      } else {
        const no = [...out, ...g];
        steps.push(
          mk({
            at: `group at ${a[s]}`,
            context: `Done: ${L(out)}. From ${a[s]} on: ${L(restAll)}.`,
            before: pic(out, s),
            after: [chain(no, 'result', [], Object.fromEntries(no.map((_, i) => [i, i < out.length ? 'g' : 'm']))), note(`Only ${g.length} left: unchanged.`)],
            afterContext: `Result: ${L(no)}.`,
            right: { text: `Only ${g.length} node${g.length === 1 ? '' : 's'} left (fewer than ${k}): leave ${g.length === 1 ? 'it' : 'them'} as ${g.length === 1 ? 'it is' : 'they are'}.`, result: `returns ${L(no)}` },
            wrong: [
              ...(g.length > 1 ? [{ text: `Reverse them anyway: ${L([...g].reverse())}.`, result: `returns ${L([...out, ...[...g].reverse()])} (short group reversed)` }] : []),
              { text: 'Drop them.', result: `returns ${L(out)} (lost ${L(g)})` },
              ...(out.length ? [{ text: 'Reverse the whole result once more.', result: `returns ${L([...no].reverse())}` }] : []),
            ],
            explain: 'Only full groups of k are reversed.',
          })
        );
        out.push(...g);
      }
    }
    return { steps, result: out };
  },
  solve({ a, k }) {
    const out: number[] = [];
    for (let i = 0; i < a.length; i += k) {
      const c = a.slice(i, i + k);
      out.push(...(c.length === k ? c.reverse() : c));
    }
    return out;
  },
  hint: 'Before reversing a group, what must you check? After reversing, which two links need fixing?',
  java: `ListNode reverseKGroup(ListNode head, int k) {
    ListNode dummy = new ListNode(0, head), groupPrev = dummy;
    while (true) {
        ListNode node = groupPrev.next;
        int count = 0;
        while (node != null && count < k) { node = node.next; count++; }
        if (count < k) break;
        ListNode first = groupPrev.next, prev = node, curr = first;
        for (int i = 0; i < k; i++) {
            ListNode next = curr.next;
            curr.next = prev;
            prev = curr;
            curr = next;
        }
        groupPrev.next = prev;
        groupPrev = first;
    }
    return dummy.next;
}`,
  bug: {
    code: `ListNode dummy = new ListNode(0, head), groupPrev = dummy;
while (groupPrev.next != null) {
    ListNode first = groupPrev.next, prev = null, curr = first;
    for (int i = 0; i < k && curr != null; i++) {
        ListNode next = curr.next;
        curr.next = prev;
        prev = curr;
        curr = next;
    }
    first.next = curr;
    groupPrev.next = prev;
    groupPrev = first;
}
return dummy.next;`,
    question: 'What does this return for [6, 2, 8, 1, 4] with k = 3?',
    correct: '8 → 2 → 6 → 4 → 1: the last two nodes are reversed though they are fewer than k. The answer ends 1 → 4.',
    wrong: ['8 → 2 → 6 → 1 → 4, which is right.', 'It loops forever.', '4 → 1 → 8 → 2 → 6.'],
    explain: 'Count k nodes ahead first; if fewer are left, stop and leave them as they are.',
  },
  why: {
    question: 'Why does the old group head become groupPrev for the next group?',
    correct: 'After reversing, the old head is the last node of the group, so it is the node just before the next group.',
    wrong: ['Because it has the smallest value.', 'Because the dummy moves every time.', 'Because k is even.'],
    explain: 'groupPrev always stands just before the group being reversed.',
  },
  pseudo: {
    decisions: [
      { label: 'check that k nodes are left', any: [/(check|count|at least|enough|fewer|less than).{0,40}\bk\b/, /\bk\b.{0,30}(left|remain|nodes ahead)/] },
      { label: 'reverse the k nodes', any: [/(reverse).{0,40}(group|k\b|nodes)/] },
      { label: 'reconnect the group to the parts before and after', any: [/(reconnect|connect|link|attach|join).{0,60}(before|after|next|prev|rest)/] },
    ],
  },
  javaCheck: {
    must: [must(/if\s*\(\s*\w+\s*<\s*k\s*\)|if\s*\(\s*\w+\s*==\s*null\s*\)\s*(break|return)/, 'Count k nodes ahead first and stop when fewer are left.')],
  },
};
