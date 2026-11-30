import type { Parsed, Problem, Step } from '../types';
import { arr, chips, note, parseInt1, parseIntList, q, splitParts, tones } from '../lib';
import { must } from './common';
import { mk, parseWord } from './kit';

/** Cells with L and R pointers; the window l..r is in focus, cells already left behind are faded. */
const winPic = (cells: (string | number)[], l: number, r: number, drop: number[] = [], label?: string) =>
  arr(cells, {
    ...(label ? { label } : {}),
    pointers: l <= r && l >= 0 ? [{ i: l, label: 'L' }, { i: r, label: 'R' }] : [],
    tones: tones(cells.length, Object.fromEntries(cells.map((_, k) => [k, drop.includes(k) ? 'x' : k >= l && k <= r ? 'w' : k < l ? 'm' : '.']))),
  });

function listAndK(t: string, lo = -20, hi = 20): Parsed<{ a: number[]; k: number }> {
  const parts = splitParts(t, 2, '[numbers] ; k   e.g. [3, 1, 4, 2] ; 2');
  if (!parts.ok) return parts;
  const a = parseIntList(parts.value[0], { minLen: 1, maxLen: 8, min: lo, max: hi });
  if (!a.ok) return a;
  const k = parseInt1(parts.value[1], 'k', 1, a.value.length);
  if (!k.ok) return { ok: false, error: `k must be between 1 and ${a.value.length} (the list length).` };
  return { ok: true, value: { a: a.value, k: k.value } };
}

const sum = (a: number[]) => a.reduce((x, y) => x + y, 0);

// ---------------------------------------------------------------- Maximum sum of size k

export const maxSumK: Problem<{ a: number[]; k: number }, number> = {
  id: 'max-sum-k',
  pattern: 'window',
  title: 'Maximum sum of size k',
  level: 'Easy',
  summary: 'Add the new right value, drop the old left one.',
  takeaway: 'A fixed window moves one step at a time: add the value entering on the right, subtract nums[i - k] leaving on the left. Each move is O(1), so the whole scan is O(n).',
  defaultInput: '[4, -1, 7, 2, -3, 6, 5] ; 3',
  secondInput: '[2, 9, 1, 3] ; 2',
  custom: true,
  inputHint: '[numbers] ; k with 1 to 8 numbers from -20 to 20 and k from 1 to the length. Example: [3, 1, 4, 2] ; 2',
  parse: (t) => listAndK(t),
  trace({ a, k }) {
    const steps: Step[] = [];
    let s = sum(a.slice(0, k));
    let best = s;
    const res = (l: number, r: number, x: number, b?: number) => `window [${l}..${r}], sum ${x}${b === undefined ? '' : `, best ${b}`}`;
    steps.push(
      mk({
        at: `first window (k = ${k})`,
        context: `No window yet. The window holds exactly ${k} value${k === 1 ? '' : 's'}.`,
        before: [winPic(a, -1, -2), chips('sum', ['0'])],
        after: [winPic(a, 0, k - 1), chips('sum', [s]), chips('best', [s])],
        afterContext: `Window [0..${k - 1}], sum ${s}, best ${s}.`,
        right: { text: `Add the first ${k} value${k === 1 ? '' : 's'}: sum = ${s}; best = ${s}.`, result: res(0, k - 1, s, s) },
        wrong: [
          { text: `Start with only nums[0] = ${a[0]}: sum = ${a[0]}.`, result: res(0, 0, a[0]) + ' (too small)' },
          { text: `Add every value: sum = ${sum(a)}.`, result: res(0, a.length - 1, sum(a)) + ' (whole list)' },
          { text: 'Start at sum 0 and best 0.', result: 'empty window, sum 0, best 0' },
        ],
        explain: `The first window is the first k values. Every later window reuses this sum.`,
      })
    );
    for (let r = k; r < a.length; r++) {
      const l = r - k;
      const ns = s + a[r] - a[l];
      const nb = Math.max(best, ns);
      const wide = s + a[r];
      const off = r - k + 1 < r ? s + a[r] - a[r - k + 1] : NaN;
      steps.push(
        mk({
          at: `R = ${r} (value ${a[r]})`,
          context: `Window [${l}..${r - 1}] has sum ${s}; best so far ${best}.`,
          before: [winPic(a, l, r - 1), chips('sum', [s]), chips('best', [best])],
          after: [winPic(a, l + 1, r, [l]), chips('sum', [ns]), chips('best', [nb])],
          afterContext: `Window [${l + 1}..${r}], sum ${ns}, best ${nb}.`,
          right: { text: `Add nums[${r}] = ${a[r]}, drop nums[${l}] = ${a[l]}: sum = ${ns}; best = ${nb}.`, result: res(l + 1, r, ns, nb) },
          wrong: [
            { text: `Add ${a[r]} and keep nums[${l}]: sum = ${wide}.`, result: res(l, r, wide) + ` (${k + 1} values)` },
            ...(Number.isNaN(off) ? [] : [{ text: `Add ${a[r]}, drop nums[${r - k + 1}] = ${a[r - k + 1]}: sum = ${off}.`, result: `sum ${off} (dropped the wrong end)` }]),
            { text: `Start over at nums[${r}]: sum = ${a[r]}.`, result: res(r, r, a[r]) + ' (restart)' },
          ],
          explain: `Only two values change between neighbouring windows: nums[${r}] enters, nums[${l}] (index r - k) leaves.`,
        })
      );
      s = ns;
      best = nb;
    }
    return { steps, result: best };
  },
  solve({ a, k }) {
    let best = -Infinity;
    for (let i = 0; i + k <= a.length; i++) best = Math.max(best, sum(a.slice(i, i + k)));
    return best;
  },
  hint: 'When the window moves one step right, which single value leaves it?',
  java: `int maxSum(int[] nums, int k) {
    int sum = 0;
    for (int i = 0; i < k; i++) sum += nums[i];
    int best = sum;
    for (int i = k; i < nums.length; i++) {
        sum += nums[i] - nums[i - k];
        best = Math.max(best, sum);
    }
    return best;
}`,
  bug: {
    code: `int sum = 0;
for (int i = 0; i < k; i++) sum += nums[i];
int best = sum;
for (int i = k; i < nums.length; i++) {
    sum += nums[i] - nums[i - k + 1];
    best = Math.max(best, sum);
}
return best;`,
    question: 'What is wrong with this window update?',
    correct: 'It subtracts nums[i - k + 1], which is still inside the new window. The value leaving is nums[i - k].',
    wrong: ['Nothing: i - k + 1 is the left edge.', 'The first loop should run to k + 1.', 'best should start at 0.'],
    explain: 'The new window is [i - k + 1 .. i], so the one that left is the index just before it: i - k.',
  },
  why: {
    question: 'Why is the sliding sum O(n) and not O(n·k)?',
    correct: 'Each move changes the sum by one added and one removed value, instead of re-adding all k.',
    wrong: ['Because k is always small.', 'Because the array is sorted first.', 'Because best only changes once.'],
    explain: 'Neighbouring windows share k - 1 values; only the two edges change.',
  },
  pseudo: {
    decisions: [
      { label: 'sum the first k values', any: [/(first|initial).{0,30}\bk\b/, /\bk\b.{0,30}(first|initial)/] },
      { label: 'add the new right value and subtract the one leaving (i - k)', any: [/(subtract|minus|remove|drop|take away|leav).{0,60}(left|i ?- ?k|old|oldest)/, /(i ?- ?k)/] },
      { label: 'keep the best sum', any: [/(best|max|maximum|largest)/] },
    ],
    reject: [{ re: /\bsort/, msg: 'Sorting breaks the windows: they are about neighbours in the original order.' }],
  },
  javaCheck: {
    must: [
      must(/\[\s*\w+\s*-\s*k\s*\]/, 'Drop the value leaving the window: nums[i - k].'),
      must(/Math\s*\.\s*max|>\s*best|best\s*</, 'Keep the best sum seen.'),
    ],
    mustNot: [must(/Arrays\s*\.\s*sort/, 'Do not sort: windows are about neighbours.')],
  },
};

// ---------------------------------------------------------------- Best time to buy and sell stock

export const buySellStock: Problem<number[], number> = {
  id: 'buy-sell-stock',
  pattern: 'window',
  title: 'Best time to buy and sell stock',
  level: 'Easy',
  summary: 'Track the lowest price so far.',
  takeaway: 'The buy day is the lowest price seen so far (the left edge); each day either becomes the new low or is a sell candidate. The highest price overall may come before the low, so max - min is wrong.',
  defaultInput: '[9, 4, 6, 2, 5, 8, 3]',
  secondInput: '[5, 3, 1]',
  custom: true,
  inputHint: '1 to 8 prices from 0 to 99, one per day. Example: [6, 3, 8, 1]',
  parse: (t) => parseIntList(t, { minLen: 1, maxLen: 8, min: 0, max: 99, name: 'The prices' }),
  trace(a) {
    const steps: Step[] = [];
    let lo = 0;
    let best = 0;
    const pic = (buy: number, i: number, b: number, marks: Record<number, 'g' | 'x'> = {}) => [
      arr(a, {
        label: 'prices by day',
        pointers: buy === i ? [{ i, label: 'buy,i' }] : [{ i: buy, label: 'buy' }, { i, label: 'i' }],
        tones: tones(a.length, { ...Object.fromEntries(a.map((_, k) => [k, k <= i ? '.' : 'm'])), [buy]: 'g', ...marks }),
      }),
      chips('lowest so far', [`${a[buy]} (day ${buy})`]),
      chips('best profit', [b]),
    ];
    const res = (d: number, b: number) => `buy day ${d} (${a[d]}), best ${b}`;
    steps.push(
      mk({
        at: `day 0 (price ${a[0]})`,
        context: 'Nothing bought yet; best profit 0.',
        before: [arr(a, { label: 'prices by day', pointers: [{ i: 0, label: 'i' }] }), chips('best profit', [0])],
        after: pic(0, 0, 0),
        afterContext: `Lowest so far ${a[0]} on day 0; best 0.`,
        right: { text: `Day 0 is the lowest so far: buy candidate ${a[0]}; best stays 0.`, result: res(0, 0) },
        wrong: [{ text: `Sell on day 0 for ${a[0]}.`, result: `best ${a[0]} (sold without buying)` }],
        explain: 'You must buy before you sell, so the first day can only be a buy candidate.',
        key: false,
      })
    );
    for (let i = 1; i < a.length; i++) {
      const p = a[i];
      const before = pic(lo, i, best);
      const ctx = `Lowest so far ${a[lo]} (day ${lo}); best ${best}. Today is ${p}.`;
      if (p < a[lo]) {
        steps.push(
          mk({
            at: `day ${i} (price ${p})`,
            context: ctx,
            before,
            after: [...pic(i, i, best), note(`New low ${p}: later sales buy here.`)],
            afterContext: `New lowest ${p} on day ${i}; best still ${best}.`,
            right: { text: `${p} is lower than ${a[lo]}: buy on day ${i} instead.`, result: res(i, best) },
            wrong: [
              { text: `Sell today: ${p} - ${a[lo]} = ${p - a[lo]}.`, result: `${res(lo, best)} (sold at a loss)` },
              { text: `Keep buying on day ${lo}; ignore ${p}.`, result: res(lo, best) + ' (missed the new low)' },
              { text: `Profit from yesterday: ${p} - ${a[i - 1]} = ${p - a[i - 1]}.`, result: `best ${Math.max(best, p - a[i - 1])} (vs yesterday)` },
            ],
            explain: 'A lower price is a better buy for every later day, so it replaces the old low.',
          })
        );
        lo = i;
      } else {
        const profit = p - a[lo];
        const nb = Math.max(best, profit);
        const yest = p - a[i - 1];
        steps.push(
          mk({
            at: `day ${i} (price ${p})`,
            context: ctx,
            before,
            after: [...pic(lo, i, nb, nb > best ? { [i]: 'g' } : {}), note(`Sell on day ${i}: ${p} - ${a[lo]} = ${profit}.`)],
            afterContext: `Selling today makes ${profit}; best ${nb}.`,
            right: { text: `Sell today: ${p} - ${a[lo]} = ${profit}; best = ${nb}.`, result: res(lo, nb) },
            wrong: [
              { text: `Move the buy to day ${i} (${p}).`, result: res(i, best) + ' (bought higher)' },
              ...(i - 1 !== lo ? [{ text: `Profit from yesterday: ${p} - ${a[i - 1]} = ${yest}; best = ${Math.max(best, yest)}.`, result: `best ${Math.max(best, yest)} (vs yesterday)` }] : []),
              { text: `Best = ${p}: take today's price as the profit.`, result: `best ${p} (price, not profit)` },
            ],
            explain: `Today is not a new low, so the best sale today buys at the lowest price before it (${a[lo]}).`,
          })
        );
        best = nb;
      }
    }
    return { steps, result: best };
  },
  solve(a) {
    let best = 0;
    for (let i = 0; i < a.length; i++) for (let j = i + 1; j < a.length; j++) best = Math.max(best, a[j] - a[i]);
    return best;
  },
  hint: 'For a sale today, which earlier day is the best one to have bought on?',
  java: `int maxProfit(int[] prices) {
    int min = Integer.MAX_VALUE, best = 0;
    for (int p : prices) {
        if (p < min) min = p;
        else best = Math.max(best, p - min);
    }
    return best;
}`,
  bug: {
    code: `int lo = Integer.MAX_VALUE, hi = 0;
for (int p : prices) {
    lo = Math.min(lo, p);
    hi = Math.max(hi, p);
}
return hi - lo;`,
    question: 'What does this return for prices [8, 1]?',
    correct: '7, but no profit is possible: it "sells" at 8 on day 0 before buying at 1 on day 1. The answer is 0.',
    wrong: ['0, which is right.', 'It throws on [8, 1].', '1.'],
    explain: 'The highest price may come before the lowest. The sale must come after the buy.',
  },
  why: {
    question: 'Why is the lowest price so far always the right buy for a sale today?',
    correct: 'Profit is today minus the buy price, so the smallest earlier price gives the largest profit for today.',
    wrong: ['Because prices only go up after the low.', 'Because the lowest price is always on day 0.', 'Because you may sell before you buy.'],
    explain: 'Fix the sell day; the best buy is simply the minimum of the earlier prices.',
  },
  pseudo: {
    decisions: [
      { label: 'track the lowest price so far', any: [/(lowest|minimum|min|cheapest|smallest).{0,30}(so far|seen|price|yet)/, /(track|keep|remember).{0,20}(min|low)/] },
      { label: 'profit is today minus the lowest', any: [/(today|current|price|sell).{0,30}(minus|-|less).{0,20}(min|low|cheap|buy)/, /(profit|difference)/] },
      { label: 'keep the best profit', any: [/(best|max|maximum|largest|highest).{0,20}(profit|answer|result)/, /(update|keep).{0,20}(best|max)/] },
    ],
    reject: [{ re: /(max|highest) ?(price)? ?(-|minus) ?(min|lowest)/, msg: 'Highest minus lowest ignores the order: the sale must come after the buy.' }],
  },
  javaCheck: {
    must: [must(/Math\s*\.\s*max\s*\(\s*\w+\s*,\s*\w+(\s*\[\s*\w+\s*\])?\s*-\s*\w+\s*\)|\w+(\s*\[\s*\w+\s*\])?\s*-\s*\w+\s*>\s*\w+/, 'Keep the best of (today - lowest so far).')],
    mustNot: [must(/return\s+\w+\s*-\s*\w+\s*;/, 'Do not return highest - lowest: the highest may come before the lowest.')],
  },
};

// ---------------------------------------------------------------- Longest substring without repeating characters

export const longestUnique: Problem<string, number> = {
  id: 'longest-unique',
  pattern: 'window',
  title: 'Longest substring without repeating characters',
  level: 'Medium',
  summary: 'Shrink until the repeat is gone.',
  takeaway: 'Grow R one letter at a time. When the new letter is already in the window, drop letters from the left until its earlier copy is gone (one drop may not be enough). Then record R - L + 1.',
  defaultInput: 'cdecbacd',
  secondInput: 'zxyzxq',
  custom: true,
  inputHint: '1 to 10 lowercase letters, e.g. pqpr',
  parse: (t) => parseWord(t, 'The string', 1, 10),
  trace(s) {
    const steps: Step[] = [];
    const cells = [...s];
    let l = 0;
    let best = 0;
    const pic = (lo: number, r: number, b: number, drop: number[] = []) => [winPic(cells, lo, r, drop), chips('in window', [...s.slice(lo, r + 1)]), chips('best', [b])];
    const res = (w: string, b: number) => `window ${q(w)}, best ${b}`;
    for (let r = 0; r < s.length; r++) {
      const c = s[r];
      const j = s.indexOf(c, l);
      const ctx = r === l ? `The window is empty; best ${best}.` : `Window ${q(s.slice(l, r))} (L = ${l}); best ${best}.`;
      if (j >= l && j < r) {
        const nl = j + 1;
        const len = r - nl + 1;
        const nb = Math.max(best, len);
        const dropped = cells.slice(l, nl);
        steps.push(
          mk({
            at: `R = ${r} ('${c}')`,
            context: ctx,
            before: pic(l, r - 1, best),
            after: pic(nl, r, nb, Array.from({ length: nl - l }, (_, k) => l + k)),
            afterContext: `'${c}' repeated, so L moved to ${nl}. Window ${q(s.slice(nl, r + 1))}, best ${nb}.`,
            right: { text: `'${c}' is already in the window: drop ${dropped.map((x) => `'${x}'`).join(', ')} from the left (L = ${nl}), then add '${c}'.`, result: res(s.slice(nl, r + 1), nb) },
            wrong: [
              ...(nl !== r ? [{ text: `Restart the window at '${c}' (L = ${r}).`, result: res(c, best) + ' (restart lost letters)' }] : []),
              ...(nl - l > 1 ? [{ text: `Drop only '${s[l]}' (L = ${l + 1}), then add '${c}'.`, result: res(s.slice(l + 1, r + 1), Math.max(best, r - l)) + ' (still a repeat)' }] : []),
              { text: `Add '${c}' anyway: length ${r - l + 1}.`, result: res(s.slice(l, r + 1), Math.max(best, r - l + 1)) + ' (has a repeat)' },
              { text: `Skip '${c}' and keep the window.`, result: res(s.slice(l, r), best) + ' (skipped)' },
            ],
            explain: `The earlier '${c}' is at index ${j}. Everything up to it must leave, so L jumps to ${nl}.`,
          })
        );
        l = nl;
        best = nb;
      } else {
        const len = r - l + 1;
        const nb = Math.max(best, len);
        steps.push(
          mk({
            at: `R = ${r} ('${c}')`,
            context: ctx,
            before: pic(l, r - 1, best),
            after: pic(l, r, nb),
            afterContext: `Window ${q(s.slice(l, r + 1))} has length ${len}; best ${nb}.`,
            right: { text: `'${c}' is not in the window: add it. Length ${len}; best = ${nb}.`, result: res(s.slice(l, r + 1), nb) },
            wrong: [
              ...(l < r ? [{ text: `Drop '${s[l]}' from the left first, then add '${c}'.`, result: res(s.slice(l + 1, r + 1), Math.max(best, len - 1)) + ' (shrunk for nothing)' }] : []),
              ...(l < r ? [{ text: `Restart the window at '${c}'.`, result: res(c, Math.max(best, 1)) + ' (restart)' }] : []),
              { text: `Skip '${c}'.`, result: res(s.slice(l, r), best) + ' (skipped)' },
            ],
            explain: 'A new letter never breaks the rule, so the window simply grows.',
          })
        );
        best = nb;
      }
    }
    return { steps, result: best };
  },
  solve(s) {
    let best = 0;
    for (let i = 0; i < s.length; i++) for (let j = i; j < s.length; j++) if (new Set(s.slice(i, j + 1)).size === j - i + 1) best = Math.max(best, j - i + 1);
    return best;
  },
  hint: 'When the new letter is a repeat, where must L end up so the window has no repeat again?',
  java: `int lengthOfLongestSubstring(String s) {
    Set<Character> seen = new HashSet<>();
    int l = 0, best = 0;
    for (int r = 0; r < s.length(); r++) {
        while (seen.contains(s.charAt(r))) {
            seen.remove(s.charAt(l));
            l++;
        }
        seen.add(s.charAt(r));
        best = Math.max(best, r - l + 1);
    }
    return best;
}`,
  bug: {
    code: `Set<Character> seen = new HashSet<>();
int l = 0, best = 0;
for (int r = 0; r < s.length(); r++) {
    if (seen.contains(s.charAt(r))) {
        seen.remove(s.charAt(l));
        l++;
    }
    seen.add(s.charAt(r));
    best = Math.max(best, r - l + 1);
}
return best;`,
    question: 'What does this return for "xyzyw"?',
    correct: "4 instead of 3: at the second 'y' it drops only 'x', so the window \"yzyw\" still holds a repeat and is counted.",
    wrong: ['3, which is right.', '5.', 'It throws when l passes r.'],
    explain: 'The repeated letter can sit deep inside the window. Shrink in a while loop until it is gone.',
  },
  why: {
    question: 'Why can L only move right, never back?',
    correct: 'Any window starting before L would still contain the repeat that pushed L forward, so it can never be valid again.',
    wrong: ['Because the string is sorted.', 'Because R moves right too.', 'Because a set cannot shrink.'],
    explain: 'That is what makes the scan O(n): each letter enters once and leaves once.',
  },
  pseudo: {
    decisions: [
      { label: 'grow the right edge one letter at a time', any: [/(right|\br\b|end).{0,30}(grow|move|extend|step|each|add)/, /(for each|each|every) (letter|char|character)/, /\b(add|grow|extend)\b/] },
      { label: 'while the letter repeats, drop from the left', any: [/(while|until).{0,60}(repeat|duplicate|already|seen|in the (set|window))/, /(shrink|drop|remove|move).{0,40}(left|\bl\b|start).{0,40}(until|while)/] },
      { label: 'record the window length', any: [/(r ?- ?l ?\+ ?1|length|size).{0,40}(best|max|record)/, /(best|max|record).{0,40}(length|size|r ?- ?l)/] },
    ],
    reject: [{ re: /\bsort/, msg: 'Sorting destroys the substring order.' }],
  },
  javaCheck: {
    must: [
      must(/while\s*\(\s*\w+\s*\.\s*contains|Math\s*\.\s*max\s*\(\s*\w+\s*,\s*\w+\s*\.\s*get\s*\(/, 'Shrink in a while loop until the repeat is gone (one drop may not be enough).'),
      must(/\w+\s*-\s*\w+\s*\+\s*1/, 'The window length is r - l + 1.'),
    ],
  },
};

// ---------------------------------------------------------------- Minimum size subarray sum

function listTarget(t: string, maxT: number, name = 'target'): Parsed<{ a: number[]; t: number }> {
  const parts = splitParts(t, 2, `[positive numbers] ; ${name}   e.g. [2, 4, 1] ; 5`);
  if (!parts.ok) return parts;
  const a = parseIntList(parts.value[0], { minLen: 1, maxLen: 8, min: 1, max: 20, name: 'The numbers' });
  if (!a.ok) return a;
  const k = parseInt1(parts.value[1], name, 1, maxT);
  if (!k.ok) return k;
  return { ok: true, value: { a: a.value, t: k.value } };
}

export const minSubarraySum: Problem<{ a: number[]; t: number }, number> = {
  id: 'min-subarray-sum',
  pattern: 'window',
  title: 'Minimum size subarray sum',
  level: 'Medium',
  summary: 'Shrink while the sum still reaches the target.',
  takeaway: 'Grow until the sum reaches the target, then shrink while it still does, recording the length before each drop. All values are positive, so dropping from the left only lowers the sum.',
  defaultInput: '[3, 1, 2, 4, 3] ; 6',
  secondInput: '[2, 5, 1] ; 9',
  custom: true,
  inputHint: '[positive numbers] ; target with 1 to 8 numbers from 1 to 20 and a target from 1 to 100. Example: [2, 4, 1] ; 5',
  parse: (t) => listTarget(t, 100),
  trace({ a, t }) {
    const steps: Step[] = [];
    let l = 0;
    let s = 0;
    let best = Infinity;
    const B = (b: number) => (b === Infinity ? '∞' : String(b));
    const pic = (lo: number, r: number, x: number, b: number, drop: number[] = []) => [winPic(a, lo, r, drop), chips('sum', [x]), chips('target', [t]), chips('best', [B(b)])];
    const res = (lo: number, r: number, x: number, b: number) => `window [${lo}..${r}], sum ${x}, best ${B(b)}`;
    for (let r = 0; r < a.length; r++) {
      const ns = s + a[r];
      steps.push(
        mk({
          at: `R = ${r} (value ${a[r]})`,
          context: l > r - 1 ? `The window is empty; sum 0; best ${B(best)}.` : `Window [${l}..${r - 1}] sums to ${s}, below ${t}; best ${B(best)}.`,
          before: pic(l, r - 1, s, best),
          after: pic(l, r, ns, best),
          afterContext: `Window [${l}..${r}] sums to ${ns}${ns >= t ? `, which reaches ${t}` : ''}.`,
          right: { text: `Add ${a[r]}: sum = ${ns}${ns >= t ? ` reaches ${t}` : ` is still below ${t}, keep growing`}.`, result: res(l, r, ns, best) },
          wrong: [
            { text: `Skip ${a[r]}.`, result: res(l, r - 1, s, best) + ' (skipped)' },
            ...(l < r ? [{ text: `Restart the window at ${a[r]}.`, result: res(r, r, a[r], best) + ' (restart)' }] : []),
            ...(ns < t ? [{ text: `Record length ${r - l + 1} now.`, result: res(l, r, ns, Math.min(best, r - l + 1)) + ' (not there yet)' }] : []),
          ],
          explain: 'The sum is below the target before this value, so the only move is to grow.',
        })
      );
      s = ns;
      while (s >= t) {
        const len = r - l + 1;
        const nb = Math.min(best, len);
        const after = s - a[l];
        steps.push(
          mk({
            at: `shrink, L = ${l}`,
            context: `Window [${l}..${r}] sums to ${s} and reaches ${t}; best ${B(best)}.`,
            before: pic(l, r, s, best),
            after: pic(l + 1, r, after, nb, [l]),
            afterContext: `Recorded ${len}; window [${l + 1}..${r}] now sums to ${after}.`,
            right: { text: `${s} >= ${t}: record length ${len} (best ${nb}), then drop ${a[l]} from the left.`, result: res(l + 1, r, after, nb) },
            wrong: [
              { text: `The sum reaches ${t}: stop shrinking and grow R.`, result: res(l, r, s, best) + ' (not shrunk)' },
              ...(len < best ? [{ text: `Drop ${a[l]} without recording.`, result: res(l + 1, r, after, best) + ' (missed)' }] : []),
              ...(l < r ? [{ text: `Drop ${a[r]} from the right.`, result: res(l, r - 1, s - a[r], nb) + ' (wrong end)' }] : []),
            ],
            explain: 'While the window still reaches the target it is a valid answer: record it, then try a shorter one.',
          })
        );
        best = nb;
        s = after;
        l++;
      }
    }
    return { steps, result: best === Infinity ? 0 : best };
  },
  solve({ a, t }) {
    let best = 0;
    for (let i = 0; i < a.length; i++) {
      let x = 0;
      for (let j = i; j < a.length; j++) {
        x += a[j];
        if (x >= t) {
          if (!best || j - i + 1 < best) best = j - i + 1;
          break;
        }
      }
    }
    return best;
  },
  hint: 'Once the sum reaches the target, can a shorter window ending here also reach it?',
  java: `int minSubArrayLen(int target, int[] nums) {
    int l = 0, sum = 0, best = Integer.MAX_VALUE;
    for (int r = 0; r < nums.length; r++) {
        sum += nums[r];
        while (sum >= target) {
            best = Math.min(best, r - l + 1);
            sum -= nums[l++];
        }
    }
    return best == Integer.MAX_VALUE ? 0 : best;
}`,
  bug: {
    code: `int l = 0, sum = 0, best = Integer.MAX_VALUE;
for (int r = 0; r < nums.length; r++) {
    sum += nums[r];
    if (sum >= target) {
        best = Math.min(best, r - l + 1);
        sum -= nums[l++];
    }
}
return best == Integer.MAX_VALUE ? 0 : best;`,
    question: 'What does this return for [1, 1, 1, 6] ; 6?',
    correct: '4 instead of 1: each R drops only one value, so the window never shrinks down to [6].',
    wrong: ['1, which is right.', '0: nothing reaches 6.', '3.'],
    explain: 'After a big value arrives, several left values may become unnecessary. Shrink in a while loop.',
  },
  why: {
    question: 'Why does this only work for positive numbers?',
    correct: 'With positives, dropping from the left always lowers the sum and adding always raises it, so the shrink/grow decision is safe.',
    wrong: ['Because negative numbers cannot be summed.', 'Because the target is positive.', 'Because Math.min needs positives.'],
    explain: 'A negative value could make a shorter window reach the target later, breaking the one-pass rule.',
  },
  pseudo: {
    decisions: [
      { label: 'grow the right edge, adding to the sum', any: [/\b(add|grow|extend)\b/] },
      { label: 'while the sum reaches the target, shrink from the left', any: [/(while|until|as long as).{0,60}(sum|total).{0,30}(>=|at least|reach|target|enough)/, /(sum|total).{0,30}(>=|at least|reach).{0,60}(shrink|drop|remove|left)/] },
      { label: 'record the length before dropping', any: [/(record|min|best|shortest).{0,40}(length|size|r ?- ?l)/, /(length|size).{0,40}(record|min|best)/] },
    ],
  },
  javaCheck: {
    must: [
      must(/while\s*\(\s*\w+\s*>=\s*\w+\s*\)/, 'Shrink in a while loop while the sum still reaches the target.'),
      must(/Math\s*\.\s*min|<\s*best/, 'Keep the shortest length.'),
    ],
  },
};

// ---------------------------------------------------------------- Permutation in string

const letterCounts = (s: string) => {
  const m = new Map<string, number>();
  for (const c of s) m.set(c, (m.get(c) ?? 0) + 1);
  return m;
};
/** "a:1 b:2" in letter order: a fingerprint that ignores order. */
const countText = (s: string) => [...letterCounts([...s].sort().join(''))].map(([k, c]) => `${k}:${c}`);
const sameCounts = (a: string, b: string) => [...a].sort().join('') === [...b].sort().join('');

export const permutationInString: Problem<{ p: string; s: string }, boolean> = {
  id: 'permutation-in-string',
  pattern: 'window',
  title: 'Permutation in string',
  level: 'Medium',
  summary: 'A fixed window with matching counts.',
  takeaway: 'A permutation has the same letter counts. Slide a window exactly as long as s1 over s2: add the entering letter, drop the leaving one, and compare 26 counts.',
  defaultInput: 'ab ; cbdab',
  secondInput: 'ab ; xaybx',
  custom: true,
  inputHint: 's1 ; s2 in lowercase: s1 has 1 to 4 letters, s2 up to 9 and at least as long as s1. Example: ca ; bxac',
  parse(t) {
    const parts = splitParts(t, 2, 's1 ; s2   e.g. ca ; bxac');
    if (!parts.ok) return parts;
    const p = parseWord(parts.value[0], 's1', 1, 4);
    if (!p.ok) return p;
    const s = parseWord(parts.value[1], 's2', 1, 9);
    if (!s.ok) return s;
    if (p.value.length > s.value.length) return { ok: false, error: 's1 must not be longer than s2.' };
    return { ok: true, value: { p: p.value, s: s.value } };
  },
  trace({ p, s }) {
    const steps: Step[] = [];
    const m = p.length;
    const cells = [...s];
    const pic = (l: number, r: number, drop: number[] = [], extra?: string) => [
      winPic(cells, l, r, drop, 's2'),
      chips('s1 counts', countText(p)),
      chips('window counts', l <= r ? countText(s.slice(l, r + 1)) : []),
      ...(extra ? [note(extra)] : []),
    ];
    const res = (w: string, ret?: boolean) => `window ${q(w)} {${countText(w).join(' ')}}${ret === undefined ? '' : ` | returns ${ret}`}`;
    const first = s.slice(0, m);
    const ok0 = sameCounts(first, p);
    steps.push(
      mk({
        at: `first window (size ${m})`,
        context: `s1 = ${q(p)} has ${m} letter${m === 1 ? '' : 's'}. No window yet.`,
        before: [winPic(cells, -1, -2, [], 's2'), chips('s1 counts', countText(p))],
        after: pic(0, m - 1, [], ok0 ? 'Counts match: **true**.' : 'Counts differ: slide.'),
        afterContext: `Window ${q(first)}${ok0 ? ' matches' : ' does not match'}.`,
        right: { text: `Count the first ${m} letters ${q(first)}: ${ok0 ? 'same counts as s1, return true' : 'counts differ, slide on'}.`, result: res(first, ok0 ? true : undefined) },
        wrong: [
          ...(s.length > m ? [{ text: `Count all of s2: ${q(s)}.`, result: res(s) + ' (whole string)' }] : []),
          ...(m > 1 ? [{ text: `Count only ${q(s[0])}.`, result: res(s[0]) + ' (one letter)' }] : []),
          { text: ok0 ? 'Counts match but keep sliding.' : 'Return false: the first window is not a match.', result: ok0 ? res(first) + ' (ignored match)' : res(first, false) },
        ],
        explain: 'The window is always exactly as long as s1.',
      })
    );
    if (ok0) return { steps, result: true };
    for (let r = m; r < s.length; r++) {
      const lo = r - m;
      const w = s.slice(lo + 1, r + 1);
      const ok = sameCounts(w, p);
      const wide = s.slice(lo, r + 1);
      const off = s.slice(lo, lo + 1) + s.slice(lo + 2, r + 1);
      steps.push(
        mk({
          at: `R = ${r} ('${s[r]}')`,
          context: `Window ${q(s.slice(lo, r))} does not match s1.`,
          before: pic(lo, r - 1),
          after: pic(lo + 1, r, [lo], ok ? 'Counts match: **true**.' : 'Counts differ.'),
          afterContext: `Window ${q(w)}${ok ? ' matches s1' : ' still differs'}.`,
          right: { text: `Add '${s[r]}', drop '${s[lo]}': window ${q(w)} ${ok ? 'matches, return true' : 'does not match'}.`, result: res(w, ok ? true : undefined) },
          wrong: [
            { text: `Add '${s[r]}' and keep '${s[lo]}': window ${q(wide)}.`, result: res(wide) + ' (too long)' },
            ...(m > 1 && s[lo + 1] !== s[lo] ? [{ text: `Add '${s[r]}', drop '${s[lo + 1]}' instead.`, result: res(off) + ' (dropped the wrong letter)' }] : []),
            ok ? { text: 'Keep sliding to look for more.', result: res(w) + ' (missed the match)' } : { text: 'Return false now.', result: res(w, false) + ' (gave up early)' },
          ],
          explain: `The window moves one step: '${s[r]}' enters, '${s[lo]}' (index R - ${m}) leaves. Then compare counts.`,
        })
      );
      if (ok) return { steps, result: true };
    }
    return { steps, result: false };
  },
  solve({ p, s }) {
    const key = [...p].sort().join('');
    for (let i = 0; i + p.length <= s.length; i++) if ([...s.slice(i, i + p.length)].sort().join('') === key) return true;
    return false;
  },
  hint: 'Two strings are permutations of each other when their letter counts are the same.',
  java: `boolean checkInclusion(String s1, String s2) {
    int m = s1.length();
    if (m > s2.length()) return false;
    int[] need = new int[26], have = new int[26];
    for (int i = 0; i < m; i++) {
        need[s1.charAt(i) - 'a']++;
        have[s2.charAt(i) - 'a']++;
    }
    if (Arrays.equals(need, have)) return true;
    for (int i = m; i < s2.length(); i++) {
        have[s2.charAt(i) - 'a']++;
        have[s2.charAt(i - m) - 'a']--;
        if (Arrays.equals(need, have)) return true;
    }
    return false;
}`,
  bug: {
    code: `for (int i = m; i < s2.length(); i++) {
    have[s2.charAt(i) - 'a']++;
    have[s2.charAt(i - m + 1) - 'a']--;
    if (Arrays.equals(need, have)) return true;
}
return false;`,
    question: 'What is wrong with this slide?',
    correct: 'It removes s2.charAt(i - m + 1), a letter still inside the new window. The leaving letter is at i - m.',
    wrong: ['Nothing: i - m + 1 is the left edge.', 'It should compare before adding.', 'need should be rebuilt each time.'],
    explain: 'The new window is [i - m + 1 .. i]; the letter that left is just before it.',
  },
  why: {
    question: 'Why compare letter counts instead of trying every ordering of s1?',
    correct: 'Any ordering has the same counts, so one count check covers all m! orderings at once.',
    wrong: ['Because counts are sorted.', 'Because s2 has no repeats.', 'Because orderings cannot be generated.'],
    explain: 'Counts are an order-free fingerprint of a string.',
  },
  pseudo: {
    decisions: [
      { label: 'count the letters of s1', any: [/(count|frequency|freq|tally)/] },
      { label: 'a window as long as s1 slides over s2', any: [/(window).{0,40}(length|size|long|of s1|\bm\b)/, /(fixed|same) (size|length)/] },
      { label: 'add the entering letter, remove the leaving one', any: [/(add|enter|new).{0,40}(remove|drop|leav|subtract|old)/, /(remove|drop|leav|subtract).{0,40}(add|enter|new)/] },
      { label: 'counts equal means true', any: [/(equal|match|same).{0,40}(true|found|return)/, /(true|found|return).{0,40}(equal|match|same)/] },
    ],
  },
  javaCheck: {
    must: [must(/charAt\s*\(\s*\w+\s*-\s*\w+\s*\)/, 'Drop the letter leaving the window: s2.charAt(i - m).')],
    mustNot: [must(/\bsort\s*\(/, 'No sorting per window: compare counts instead.')],
  },
};

// ---------------------------------------------------------------- Longest repeating character replacement

export const charReplacement: Problem<{ s: string; k: number }, number> = {
  id: 'char-replacement',
  pattern: 'window',
  title: 'Longest repeating character replacement',
  level: 'Medium',
  summary: 'Window size minus the top count must fit in k.',
  takeaway: 'Keep the most common letter and change the rest: a window is fine while size - top count <= k. Grow R; when it breaks, drop from the left. (Keeping top as the highest count ever seen also works, since the answer only grows when a letter beats it.)',
  defaultInput: 'ABCCB ; 1',
  secondInput: 'BAAB ; 1',
  custom: true,
  inputHint: 'letters ; k with 1 to 9 capital letters and k from 0 to 4. Example: ABBA ; 1',
  parse(t) {
    const parts = splitParts(t, 2, 'letters ; k   e.g. ABBA ; 1');
    if (!parts.ok) return parts;
    const s = parts.value[0];
    if (!/^[A-Z]+$/.test(s)) return { ok: false, error: 'Use capital letters A-Z only.' };
    if (s.length > 9) return { ok: false, error: 'Keep it to at most 9 letters, so the trace stays small.' };
    const k = parseInt1(parts.value[1], 'k', 0, 4);
    if (!k.ok) return k;
    return { ok: true, value: { s, k: k.value } };
  },
  trace({ s, k }) {
    const steps: Step[] = [];
    const cells = [...s];
    let l = 0;
    let best = 0;
    const top = (w: string) => Math.max(0, ...letterCounts(w).values());
    const need = (lo: number, r: number) => (lo <= r ? r - lo + 1 - top(s.slice(lo, r + 1)) : 0);
    const pic = (lo: number, r: number, b: number, drop: number[] = []) => [
      winPic(cells, lo, r, drop),
      chips('counts', countText(s.slice(lo, r + 1))),
      chips('changes needed (size - top)', [need(lo, r)]),
      chips('best', [b]),
    ];
    const res = (w: string, b: number) => `window ${q(w)}, best ${b}`;
    for (let r = 0; r < s.length; r++) {
      const c = s[r];
      const grown = s.slice(l, r + 1);
      const size = grown.length;
      const tp = top(grown);
      let nl = l;
      while (r - nl + 1 - top(s.slice(nl, r + 1)) > k) nl++;
      const w = s.slice(nl, r + 1);
      const nb = Math.max(best, w.length);
      const n0 = need(l, r - 1);
      const ctx = l > r - 1 ? `Window empty; k = ${k}; best ${best}.` : `Window ${q(s.slice(l, r))} needs ${n0} change${n0 === 1 ? '' : 's'} (k = ${k}); best ${best}.`;
      if (nl > l) {
        const drops = cells.slice(l, nl).map((x) => `'${x}'`).join(', ');
        steps.push(
          mk({
            at: `R = ${r} ('${c}')`,
            context: ctx,
            before: pic(l, r - 1, best),
            after: pic(nl, r, nb, Array.from({ length: nl - l }, (_, i) => l + i)),
            afterContext: `Window ${q(w)} fits again; best ${nb}.`,
            right: { text: `Add '${c}': ${size} - top ${tp} = ${size - tp} > ${k}, so drop ${drops} from the left.`, result: res(w, nb) },
            wrong: [
              { text: `Add '${c}' and keep the window: ${size} letters.`, result: res(grown, Math.max(best, size)) + ' (too many changes)' },
              ...(r > nl ? [{ text: `Restart the window at '${c}'.`, result: res(c, Math.max(best, 1)) + ' (restart)' }] : []),
              { text: `Skip '${c}'.`, result: res(s.slice(l, r), best) + ' (skipped)' },
            ],
            explain: `Changing all but the most common letter costs size - top = ${size - tp}, more than k = ${k}. Dropping from the left fixes it.`,
          })
        );
      } else {
        steps.push(
          mk({
            at: `R = ${r} ('${c}')`,
            context: ctx,
            before: pic(l, r - 1, best),
            after: pic(l, r, nb),
            afterContext: `Window ${q(w)} fits; best ${nb}.`,
            right: { text: `Add '${c}': ${size} - top ${tp} = ${size - tp} <= ${k}, it fits; best = ${nb}.`, result: res(w, nb) },
            wrong: [
              ...(l < r ? [{ text: `Add '${c}' and drop '${s[l]}' from the left.`, result: res(s.slice(l + 1, r + 1), Math.max(best, size - 1)) + ' (shrunk for nothing)' }] : []),
              ...(l < r ? [{ text: `Restart the window at '${c}'.`, result: res(c, Math.max(best, 1)) + ' (restart)' }] : []),
              { text: `Skip '${c}'.`, result: res(s.slice(l, r), best) + ' (skipped)' },
            ],
            explain: 'The changes needed still fit in k, so the window just grows.',
          })
        );
      }
      l = nl;
      best = nb;
    }
    return { steps, result: best };
  },
  solve({ s, k }) {
    let best = 0;
    for (let i = 0; i < s.length; i++)
      for (let j = i; j < s.length; j++) {
        const w = s.slice(i, j + 1);
        const t = Math.max(...letterCounts(w).values());
        if (w.length - t <= k) best = Math.max(best, w.length);
      }
    return best;
  },
  hint: 'In a window, which letters would you change? How many is that?',
  java: `int characterReplacement(String s, int k) {
    int[] count = new int[26];
    int l = 0, top = 0, best = 0;
    for (int r = 0; r < s.length(); r++) {
        top = Math.max(top, ++count[s.charAt(r) - 'A']);
        while (r - l + 1 - top > k) {
            count[s.charAt(l) - 'A']--;
            l++;
        }
        best = Math.max(best, r - l + 1);
    }
    return best;
}`,
  bug: {
    code: `for (int r = 0; r < s.length(); r++) {
    top = Math.max(top, ++count[s.charAt(r) - 'A']);
    while (r - l + 1 - top >= k) {
        count[s.charAt(l) - 'A']--;
        l++;
    }
    best = Math.max(best, r - l + 1);
}`,
    question: 'What does this return for "AAB" with k = 1?',
    correct: '2 instead of 3: it shrinks when exactly k changes are needed, though k changes are allowed.',
    wrong: ['3, which is right.', '1.', 'It loops forever.'],
    explain: 'The window is fine while size - top <= k. Shrink only when it is > k.',
  },
  why: {
    question: 'Why is size - (top count) the number of changes?',
    correct: 'Keep the most common letter and change every other one; any other choice changes more letters.',
    wrong: ['Because the letters are sorted.', 'Because k is the window size.', 'Because only the first letter can be kept.'],
    explain: 'Keeping the majority letter minimises the changes.',
  },
  pseudo: {
    decisions: [
      { label: 'count letters in the window', any: [/(count|frequency|freq)/] },
      { label: 'size minus the top count is the changes needed', any: [/(size|length|window).{0,30}(minus|-).{0,30}(max|top|most|largest|highest)/, /(max|top|most).{0,30}(count|freq)/] },
      { label: 'shrink from the left when changes exceed k', any: [/(>|more than|exceed|greater than|over).{0,20}\bk\b.{0,60}(shrink|drop|left|move)/, /(shrink|drop|move left).{0,60}(>|more than|exceed|greater than).{0,10}\bk\b/] },
    ],
  },
  javaCheck: {
    must: [must(/-\s*\w+\s*>\s*k\b/, 'Shrink only when size - top count > k.')],
    mustNot: [must(/-\s*\w+\s*>=\s*k\b/, 'size - top == k still fits: shrink only when it is greater than k.')],
  },
};

// ---------------------------------------------------------------- When to record

export const whenToRecord: Problem<{ a: number[]; t: number }, number> = {
  id: 'when-to-record',
  pattern: 'window',
  title: 'When to record',
  level: 'Medium',
  summary: 'Record before or after shrinking, in one decision.',
  takeaway: 'Ask: is the window valid right now? Longest window with sum <= limit: it is valid only after the shrink, so record after. (For the shortest window that reaches a target, it is valid before each drop, so record inside the shrink loop.)',
  defaultInput: '[2, 1, 3, 4, 1, 2] ; 5',
  secondInput: '[4, 4, 1] ; 4',
  custom: true,
  inputHint: 'Longest window with sum at most the limit. [positive numbers] ; limit with 1 to 8 numbers from 1 to 20 and a limit from 1 to 100. Example: [3, 2, 4] ; 5',
  parse: (t) => listTarget(t, 100, 'limit'),
  trace({ a, t }) {
    const steps: Step[] = [];
    let l = 0;
    let s = 0;
    let best = 0;
    const pic = (lo: number, r: number, x: number, b: number, drop: number[] = [], msg?: string) => [winPic(a, lo, r, drop), chips('sum', [x]), chips('limit', [t]), chips('best length', [b]), ...(msg ? [note(msg)] : [])];
    const res = (lo: number, r: number, x: number, b: number) => `window [${lo}..${r}], sum ${x}, best ${b}`;
    for (let r = 0; r < a.length; r++) {
      const s0 = s + a[r];
      let nl = l;
      let ns = s0;
      while (ns > t) ns -= a[nl++];
      const len = r - nl + 1;
      const nb = Math.max(best, len);
      const lenBefore = r - l + 1;
      const ctx = l > r - 1 ? `Window empty; best ${best}. Next value ${a[r]}.` : `Window [${l}..${r - 1}] sums to ${s}; best ${best}. Next value ${a[r]}.`;
      if (nl > l) {
        const drops = a.slice(l, nl).join(', ');
        steps.push(
          mk({
            at: `R = ${r} (value ${a[r]})`,
            context: ctx,
            before: pic(l, r - 1, s, best),
            after: pic(nl, r, ns, nb, Array.from({ length: nl - l }, (_, i) => l + i), `Shrunk first, then recorded ${len}.`),
            afterContext: `After the shrink the window [${nl}..${r}] sums to ${ns}; best ${nb}.`,
            right: { text: `Add ${a[r]}: sum ${s0} > ${t}. Shrink first (drop ${drops}), then record length ${len}; best = ${nb}.`, result: res(nl, r, ns, nb) },
            wrong: [
              { text: `Record length ${lenBefore} first, then shrink.`, result: res(nl, r, ns, Math.max(best, lenBefore)) + ' (recorded a window over the limit)' },
              { text: `Add ${a[r]} and record; no need to shrink.`, result: res(l, r, s0, Math.max(best, lenBefore)) + ' (over the limit)' },
              ...(r > l ? [{ text: `Drop ${a[r]} from the right instead.`, result: res(l, r - 1, s, best) + ' (wrong end)' }] : []),
            ],
            explain: `With ${a[r]} the sum is ${s0}, over ${t}: that window is not an answer. Only after the shrink is it valid, so record after.`,
          })
        );
      } else {
        steps.push(
          mk({
            at: `R = ${r} (value ${a[r]})`,
            context: ctx,
            before: pic(l, r - 1, s, best),
            after: pic(l, r, ns, nb, [], `Valid as it is: recorded ${len}.`),
            afterContext: `Window [${l}..${r}] sums to ${ns}; best ${nb}.`,
            right: { text: `Add ${a[r]}: sum ${s0} <= ${t}, nothing to shrink. Record length ${len}; best = ${nb}.`, result: res(l, r, ns, nb) },
            wrong: [
              ...(r > l ? [{ text: `Drop ${a[l]} from the left, then record.`, result: res(l + 1, r, ns - a[l], Math.max(best, len - 1)) + ' (shrunk for nothing)' }] : []),
              ...(nb > best ? [{ text: 'Wait: record only when the window breaks the limit.', result: res(l, r, ns, best) + ' (not recorded)' }] : []),
              { text: `Skip ${a[r]}.`, result: res(l, r - 1, s, best) + ' (skipped)' },
            ],
            explain: 'The window is valid right now, so its length counts.',
          })
        );
      }
      l = nl;
      s = ns;
      best = nb;
    }
    return { steps, result: best };
  },
  solve({ a, t }) {
    let best = 0;
    for (let i = 0; i < a.length; i++) for (let j = i; j < a.length; j++) if (sum(a.slice(i, j + 1)) <= t) best = Math.max(best, j - i + 1);
    return best;
  },
  hint: 'Right after you add the new value, is the window allowed? When is it allowed again?',
  java: `int longestAtMost(int[] nums, int limit) {
    int l = 0, sum = 0, best = 0;
    for (int r = 0; r < nums.length; r++) {
        sum += nums[r];
        while (sum > limit) sum -= nums[l++];
        best = Math.max(best, r - l + 1);
    }
    return best;
}`,
  bug: {
    code: `int l = 0, sum = 0, best = 0;
for (int r = 0; r < nums.length; r++) {
    sum += nums[r];
    best = Math.max(best, r - l + 1);
    while (sum > limit) sum -= nums[l++];
}
return best;`,
    question: 'What does this return for [4, 4, 1] ; 4?',
    correct: '2 instead of 1: it records [4, 4] (sum 8) before shrinking it back under the limit.',
    wrong: ['1, which is right.', '3.', '0.'],
    explain: 'For a longest valid window, record after the shrink, when the window is valid again.',
  },
  why: {
    question: 'One rule decides where the record goes. Which?',
    correct: 'Record where the window is valid: after shrinking for "longest within a limit", before each drop for "shortest that reaches a target".',
    wrong: ['Always record before shrinking.', 'Always record after the loop ends.', 'Record only when L moves.'],
    explain: 'The shrink loop exits when the window becomes valid (longest) or stops being valid (shortest); record on the valid side.',
  },
  pseudo: {
    decisions: [
      { label: 'add the new value on the right', any: [/\b(add|grow|extend)\b/] },
      { label: 'shrink while the sum is over the limit', any: [/(while|until).{0,60}(over|>|more than|exceed|above)/, /(shrink|drop|remove).{0,40}(left|\bl\b)/] },
      { label: 'record after the shrink', any: [/(after|then|once).{0,40}(shrink|valid|drop).{0,40}(record|best|max|length)/, /(record|update best|best).{0,40}after/] },
    ],
  },
  javaCheck: {
    must: [must(/while\s*\(\s*\w+\s*>\s*\w+\s*\)/, 'Shrink in a while loop while the sum is over the limit.')],
    custom(c) {
      const w = c.search(/\bwhile\s*\(/);
      const m = c.lastIndexOf('Math.max');
      if (m < 0) return 'Record the best length with Math.max.';
      if (m < w) return 'Record after the shrink loop: before it, the window may be over the limit.';
      return null;
    },
  },
};

// ---------------------------------------------------------------- Minimum window substring

export const minWindow: Problem<{ s: string; t: string }, string> = {
  id: 'min-window',
  pattern: 'window',
  title: 'Minimum window substring',
  level: 'Hard',
  summary: 'Grow until covered, shrink while still covered.',
  takeaway: 'Count what t needs. Grow R until every needed letter is covered; then, while still covered, record the window and drop from the left. "covered" counts letters whose need is fully met.',
  defaultInput: 'xbyaxcb ; abc',
  secondInput: 'ddaeb ; ae',
  custom: true,
  inputHint: 's ; t in lowercase: s up to 9 letters, t 1 to 3 letters. Example: pqrqp ; rp',
  parse(t) {
    const parts = splitParts(t, 2, 's ; t   e.g. pqrqp ; rp');
    if (!parts.ok) return parts;
    const s = parseWord(parts.value[0], 's', 1, 9);
    if (!s.ok) return s;
    const w = parseWord(parts.value[1], 't', 1, 3);
    if (!w.ok) return w;
    return { ok: true, value: { s: s.value, t: w.value } };
  },
  trace({ s, t }) {
    const steps: Step[] = [];
    const need = letterCounts(t);
    const req = need.size;
    const have = new Map<string, number>();
    const cells = [...s];
    let formed = 0;
    let l = 0;
    let best = '';
    const covText = () => [...need].map(([c, n]) => `${c}: ${have.get(c) ?? 0}/${n}`);
    const B = (b: string) => (b ? q(b) : 'none');
    const pic = (lo: number, r: number, b: string, drop: number[] = []) => [winPic(cells, lo, r, drop), chips('have/need', covText()), chips('best', [B(b)])];
    const res = (w: string, f: number, b: string) => `window ${q(w)}, covered ${f}/${req}, best ${B(b)}`;
    for (let r = 0; r < s.length; r++) {
      const c = s[r];
      const before = pic(l, r - 1, best);
      const ctx = l > r - 1 ? `Window empty; covered ${formed}/${req}.` : `Window ${q(s.slice(l, r))}; covered ${formed}/${req}; best ${B(best)}.`;
      have.set(c, (have.get(c) ?? 0) + 1);
      const hit = need.has(c) && have.get(c) === need.get(c);
      const f0 = formed;
      if (hit) formed++;
      const w = s.slice(l, r + 1);
      steps.push(
        mk({
          at: `R = ${r} ('${c}')`,
          context: ctx,
          before,
          after: pic(l, r, best),
          afterContext: `Window ${q(w)}; covered ${formed}/${req}.`,
          right: { text: `Add '${c}': ${need.has(c) ? `${c} ${have.get(c)}/${need.get(c)}` : 'not needed'}; covered ${formed}/${req}.`, result: res(w, formed, best) },
          wrong: [
            { text: `Skip '${c}'.`, result: res(s.slice(l, r), f0, best) + ' (skipped)' },
            ...(formed < req ? [{ text: `Record ${q(w)} as the answer now.`, result: res(w, formed, w) + ' (not covered)' }] : []),
            ...(l < r && formed < req ? [{ text: `Drop '${s[l]}' from the left too.`, result: `window ${q(s.slice(l + 1, r + 1))} (shrunk too early)` }] : []),
          ],
          explain: formed === req ? 'Every needed letter is now covered: time to shrink.' : 'Not every needed letter is covered yet, so keep growing.',
        })
      );
      while (formed === req) {
        const cur = s.slice(l, r + 1);
        const better = !best || cur.length < best.length;
        const nb = better ? cur : best;
        const d = s[l];
        const ctx2 = `Window ${q(cur)} covers t; best ${B(best)}.`;
        const b2 = pic(l, r, best);
        have.set(d, have.get(d)! - 1);
        if (need.has(d) && have.get(d)! < need.get(d)!) formed--;
        steps.push(
          mk({
            at: `shrink, L = ${l} ('${d}')`,
            context: ctx2,
            before: b2,
            after: pic(l + 1, r, nb, [l]),
            afterContext: `Dropped '${d}'; covered ${formed}/${req}; best ${B(nb)}.`,
            right: { text: `Covered: ${better ? `record ${q(cur)}` : `${q(cur)} is not shorter than ${q(best)}`}, then drop '${d}' from the left.`, result: res(s.slice(l + 1, r + 1), formed, nb) },
            wrong: [
              { text: 'Stop shrinking and grow R.', result: res(cur, req, best) + ' (stopped)' },
              ...(better ? [{ text: `Drop '${d}' without recording.`, result: res(s.slice(l + 1, r + 1), formed, best) + ' (missed)' }] : []),
              ...(l < r ? [{ text: `Drop '${s[r]}' from the right.`, result: `window ${q(s.slice(l, r))} (wrong end)` }] : []),
            ],
            explain: 'While the window still covers t it is a candidate: record it if shorter, then try dropping one more from the left.',
          })
        );
        best = nb;
        l++;
      }
    }
    return { steps, result: best };
  },
  solve({ s, t }) {
    const need = letterCounts(t);
    for (let len = t.length; len <= s.length; len++)
      for (let i = 0; i + len <= s.length; i++) {
        const w = letterCounts(s.slice(i, i + len));
        if ([...need].every(([c, n]) => (w.get(c) ?? 0) >= n)) return s.slice(i, i + len);
      }
    return '';
  },
  hint: 'Grow until everything in t is covered. Then, how far can the left edge move before something is missing?',
  java: `String minWindow(String s, String t) {
    Map<Character, Integer> need = new HashMap<>();
    for (char c : t.toCharArray()) need.merge(c, 1, Integer::sum);
    Map<Character, Integer> have = new HashMap<>();
    int formed = 0, l = 0, bestL = 0, bestLen = Integer.MAX_VALUE;
    for (int r = 0; r < s.length(); r++) {
        char c = s.charAt(r);
        have.merge(c, 1, Integer::sum);
        if (need.containsKey(c) && have.get(c).intValue() == need.get(c).intValue()) formed++;
        while (formed == need.size()) {
            if (r - l + 1 < bestLen) { bestLen = r - l + 1; bestL = l; }
            char d = s.charAt(l++);
            have.merge(d, -1, Integer::sum);
            if (need.containsKey(d) && have.get(d) < need.get(d)) formed--;
        }
    }
    return bestLen == Integer.MAX_VALUE ? "" : s.substring(bestL, bestL + bestLen);
}`,
  bug: {
    code: `for (int r = 0; r < s.length(); r++) {
    char c = s.charAt(r);
    have.merge(c, 1, Integer::sum);
    if (need.containsKey(c) && have.get(c).intValue() == need.get(c).intValue()) formed++;
    if (formed == need.size()) {
        if (r - l + 1 < bestLen) { bestLen = r - l + 1; bestL = l; }
        char d = s.charAt(l++);
        have.merge(d, -1, Integer::sum);
        if (need.containsKey(d) && have.get(d) < need.get(d)) formed--;
    }
}`,
    question: 'What goes wrong when several unneeded letters sit at the left of a covering window?',
    correct: 'Only one is dropped per R, so the window is not shrunk to its shortest and a longer answer can be returned.',
    wrong: ['Nothing: one drop per R is enough.', 'It returns "" every time.', 'It throws on the first drop.'],
    explain: 'Shrink in a while loop: keep dropping while the window still covers t.',
  },
  why: {
    question: 'Why count "covered letters" instead of comparing both maps every step?',
    correct: 'One counter changes by at most 1 per move, so checking "all covered" is O(1) instead of scanning the maps.',
    wrong: ['Because maps cannot be compared.', 'Because t has no repeats.', 'Because s is sorted.'],
    explain: 'formed goes up when a letter reaches its need and down when it drops below.',
  },
  pseudo: {
    decisions: [
      { label: 'count what t needs', any: [/(count|need|frequency|map)/] },
      { label: 'grow the right edge until every letter is covered', any: [/(grow|extend|add|move right).{0,60}(cover|all|every|contain)/, /(until|till).{0,40}(cover|contain|all)/] },
      { label: 'while covered, record and shrink from the left', any: [/(while|as long as).{0,40}(cover|contain|valid|all)/, /(shrink|drop|move left).{0,60}(while|until|still)/] },
      { label: 'keep the shortest window', any: [/(short|\bmin|small)/] },
    ],
  },
  javaCheck: {
    must: [must(/while\s*\(.{0,60}==/, 'Shrink in a while loop while every needed letter is still covered.')],
  },
};

// ---------------------------------------------------------------- Sliding window maximum

export const windowMax: Problem<{ a: number[]; k: number }, number[]> = {
  id: 'window-max',
  pattern: 'window',
  title: 'Sliding window maximum',
  level: 'Hard',
  summary: 'A falling deque; the front is the max.',
  takeaway: 'Keep indices whose values fall from front to back. A new value pops every back value not bigger than it (they can never be a max again). The front leaves when its index drops out of the window. The front is the max.',
  defaultInput: '[3, 1, 4, 2, 0, 5, 2] ; 3',
  secondInput: '[6, 2, 7] ; 2',
  custom: true,
  inputHint: '[numbers] ; k with 1 to 8 numbers from -20 to 20 and k from 1 to the length. Example: [2, 7, 1, 3] ; 2',
  parse: (t) => listAndK(t),
  trace({ a, k }) {
    const steps: Step[] = [];
    let dq: number[] = [];
    const out: number[] = [];
    const dqText = (d: number[]) => d.map((i) => `${a[i]}@${i}`);
    const pic = (i: number, d: number[], o: number[], popped: number[] = []) => [
      arr(a, {
        pointers: i >= 0 ? [{ i, label: 'i' }] : [],
        tones: tones(a.length, Object.fromEntries(a.map((_, x) => [x, popped.includes(x) ? 'x' : x <= i && x > i - k ? 'w' : x <= i ? 'm' : '.']))),
      }),
      chips('deque front → back (value@index)', dqText(d)),
      chips('maxes', o),
    ];
    const res = (d: number[], o: number[]) => `deque [${dqText(d).join(', ')}], maxes [${o.join(', ')}]`;
    for (let i = 0; i < a.length; i++) {
      const pops: number[] = [];
      const d = [...dq];
      while (d.length && a[d[d.length - 1]] <= a[i]) pops.push(d.pop()!);
      d.push(i);
      let evicted: number | null = null;
      if (d[0] <= i - k) evicted = d.shift()!;
      const o = i >= k - 1 ? [...out, a[d[0]]] : [...out];
      const parts: string[] = [];
      if (pops.length) parts.push(`pop ${pops.map((x) => a[x]).join(', ')} from the back (not bigger than ${a[i]})`);
      parts.push(`push ${a[i]}@${i}`);
      if (evicted !== null) parts.push(`drop front ${a[evicted]}@${evicted} (out of the window)`);
      if (i >= k - 1) parts.push(`max = ${a[d[0]]}`);
      const text = parts.join(', ') + '.';
      const noPop = [...dq, i].filter((x) => x > i - k);
      const noPopO = i >= k - 1 ? [...out, a[noPop[0]]] : [...out];
      const frontPop = [...dq.slice(pops.length), i].filter((x) => x > i - k);
      steps.push(
        mk({
          at: `i = ${i} (value ${a[i]})`,
          context: `Deque front → back: ${dq.length ? dqText(dq).join(', ') : 'empty'}. Maxes so far: ${out.length ? out.join(', ') : 'none'}.`,
          before: pic(i - 1, dq, out),
          after: pic(i, d, o, [...pops, ...(evicted !== null ? [evicted] : [])]),
          afterContext: `Deque ${dqText(d).join(', ')}; maxes ${o.join(', ') || 'none yet'}.`,
          right: { text: text[0].toUpperCase() + text.slice(1), result: res(d, o) },
          wrong: [
            ...(pops.length > 1 ? [{ text: `Pop only ${a[pops[0]]} from the back, then push ${a[i]}@${i}.`, result: res([...dq.slice(0, -1), i].filter((x) => x > i - k), i >= k - 1 ? [...out, a[[...dq.slice(0, -1), i].filter((x) => x > i - k)[0]]] : out) + ' (stopped popping early)' }] : []),
            ...(pops.length ? [{ text: `Push ${a[i]}@${i} without popping.`, result: res(noPop, noPopO) + ' (not falling)' }] : []),
            ...(pops.length && frontPop.join() !== d.join() ? [{ text: `Pop ${pops.length} from the front instead, then push ${a[i]}@${i}.`, result: res(frontPop, i >= k - 1 ? [...out, a[frontPop[0]]] : out) + ' (wrong end)' }] : []),
            ...(!pops.length && dq.length ? [{ text: `Pop ${a[dq[dq.length - 1]]} from the back, then push ${a[i]}@${i}.`, result: res([...dq.slice(0, -1), i].filter((x) => x > i - k), o) + ' (popped a bigger value)' }] : []),
            ...(i < k - 1 ? [{ text: `Record ${a[i]} as a max now.`, result: res(d, [...out, a[i]]) + ' (window not full yet)' }] : []),
            ...(dq.length > pops.length ? [{ text: `Clear the deque, then push ${a[i]}@${i}.`, result: res([i], i >= k - 1 ? [...out, a[i]] : out) + ' (cleared)' }] : []),
            ...(i >= k - 1 && a[d[0]] !== a[i] ? [{ text: `Record ${a[i]} (the new value) as the max.`, result: res(d, [...out, a[i]]) + ' (newest, not max)' }] : []),
          ],
          explain: pops.length ? `Values not bigger than ${a[i]} that came earlier can never be the max again while ${a[i]} is in the window.` : `${a[i]} is smaller than the back, so it waits behind it: it may be the max later.`,
        })
      );
      dq = d;
      if (i >= k - 1) out.push(a[d[0]]);
    }
    return { steps, result: out };
  },
  solve({ a, k }) {
    const out: number[] = [];
    for (let i = 0; i + k <= a.length; i++) out.push(Math.max(...a.slice(i, i + k)));
    return out;
  },
  hint: 'When a big value arrives, can the smaller values before it ever be a window max again?',
  java: `int[] maxSlidingWindow(int[] nums, int k) {
    int[] out = new int[nums.length - k + 1];
    Deque<Integer> dq = new ArrayDeque<>();
    for (int i = 0; i < nums.length; i++) {
        while (!dq.isEmpty() && nums[dq.peekLast()] <= nums[i]) dq.pollLast();
        dq.offerLast(i);
        if (dq.peekFirst() <= i - k) dq.pollFirst();
        if (i >= k - 1) out[i - k + 1] = nums[dq.peekFirst()];
    }
    return out;
}`,
  bug: {
    code: `for (int i = 0; i < nums.length; i++) {
    while (!dq.isEmpty() && nums[dq.peekLast()] <= nums[i]) dq.pollLast();
    dq.offerLast(i);
    if (i >= k - 1) out[i - k + 1] = nums[dq.peekFirst()];
}`,
    question: 'What does this return for [9, 1, 2] ; 2?',
    correct: '[9, 9] instead of [9, 2]: 9 never leaves the front after its index drops out of the window.',
    wrong: ['[9, 2], which is right.', '[1, 2].', 'It throws on the empty deque.'],
    explain: 'The front must be dropped when its index is <= i - k.',
  },
  why: {
    question: 'Why can a value be popped from the back for good?',
    correct: 'A later, bigger (or equal) value stays in the window at least as long, so the earlier one can never be the max again.',
    wrong: ['Because the deque is sorted by index only.', 'Because k is small.', 'Because the front is always popped too.'],
    explain: 'That keeps the deque falling, so its front is always the max.',
  },
  pseudo: {
    decisions: [
      { label: 'pop smaller values from the back', any: [/(pop|remove|drop).{0,40}(back|end|tail|last).{0,40}(smaller|less|<=|not bigger)/, /(smaller|less|<=).{0,40}(pop|remove|drop).{0,30}(back|end|tail|last)/, /(while).{0,40}(back|last|tail).{0,40}(smaller|less|<=)/] },
      { label: 'drop the front when it leaves the window', any: [/(front|first|head).{0,60}(out|leav|outside|i ?- ?k|expire|old)/, /(out of|outside|left) the window/] },
      { label: 'the front is the max', any: [/(front|first|head).{0,30}(max|largest|biggest|answer)/, /(max|largest).{0,30}(front|first|head)/] },
    ],
  },
  javaCheck: {
    must: [
      must(/peekFirst\s*\(\s*\)\s*(<=|==|<)\s*\w+\s*-\s*k|\w+\s*-\s*k\s*(>=|==|>)\s*\w+\s*\.\s*peekFirst/, 'Drop the front when its index has left the window (front <= i - k).'),
      must(/while\s*\(.{0,80}peekLast/, 'Pop smaller values from the back in a while loop.'),
    ],
  },
};
