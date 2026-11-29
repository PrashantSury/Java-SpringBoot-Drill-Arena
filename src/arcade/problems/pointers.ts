import type { Parsed, Problem, Step } from '../types';
import { arr, chips, isSortedAsc, note, options, parseInt1, parseIntList, splitParts, table, tones } from '../lib';
import { must } from './common';

const lrPic = (v: (number | string)[], l: number, r: number, extra: Record<number, 'g' | 'x' | 'y' | 'm'> = {}, label?: string) =>
  arr(v, {
    label,
    pointers: [
      ...(l >= 0 && l < v.length ? [{ i: l, label: l === r ? 'l,r' : 'l' }] : []),
      ...(r >= 0 && r < v.length && r !== l ? [{ i: r, label: 'r' }] : []),
    ],
    tones: tones(v.length, Object.fromEntries(v.map((_, k) => [k, extra[k] ?? (k === l || k === r ? 'w' : k < l || k > r ? 'm' : '.')]))),
  });

function numsAndTarget(t: string, o: { sorted?: boolean; minLen?: number; maxLen?: number } = {}): Parsed<{ nums: number[]; target: number }> {
  const p = splitParts(t, 2, '[numbers] ; target');
  if (!p.ok) return p;
  const nums = parseIntList(p.value[0], { minLen: o.minLen ?? 2, maxLen: o.maxLen ?? 8, min: -99, max: 99 });
  if (!nums.ok) return nums;
  if (o.sorted && !isSortedAsc(nums.value)) return { ok: false, error: 'This algorithm needs the numbers already sorted (smallest first). The list is not sorted, and it will not be sorted for you.' };
  const target = parseInt1(p.value[1], 'target', -198, 198);
  if (!target.ok) return target;
  return { ok: true, value: { nums: nums.value, target: target.value } };
}

// ---------------------------------------------------------------- Valid palindrome

const isAlnum = (c: string) => /[a-z0-9]/i.test(c);

export const validPalindrome: Problem<string, boolean> = {
  id: 'valid-palindrome',
  pattern: 'pointers',
  title: 'Valid palindrome',
  level: 'Easy',
  summary: 'Skip non-letters, compare the ends.',
  takeaway: 'l and r walk inward. Skip anything that is not a letter or digit; compare the rest ignoring case. One mismatch means false.',
  defaultInput: 'Top, spot!',
  secondInput: 'Ox, box',
  custom: true,
  inputHint: '1 to 14 characters. Example: No lemon, no melon',
  parse(t) {
    if (t.length < 1 || t.length > 14) return { ok: false, error: 'Use 1 to 14 characters.' };
    return { ok: true, value: t };
  },
  trace(s) {
    const cells = [...s].map((c) => (c === ' ' ? '␣' : c));
    let l = 0;
    let r = s.length - 1;
    const steps: Step[] = [];
    const res = (a: number, b: number, ret?: string) => (ret ? `returns ${ret}` : `l ${a}, r ${b}`);
    const pic = (a: number, b: number, mark: Record<number, 'g' | 'x' | 'y' | 'm'> = {}) => [lrPic(cells, a, b, mark)];
    while (l < r) {
      const a = s[l];
      const b = s[r];
      if (!isAlnum(a)) {
        steps.push({
          at: `l = ${l} ('${cells[l]}'), r = ${r} ('${cells[r]}')`,
          context: `Comparing from both ends; l = ${l}, r = ${r}.`,
          before: pic(l, r),
          after: pic(l + 1, r),
          afterContext: `'${cells[l]}' is skipped; l is ${l + 1}.`,
          options: options({ text: `'${cells[l]}' is not a letter or digit: l++.`, result: res(l + 1, r) }, [
            { text: `Compare '${cells[l]}' with '${cells[r]}'.`, result: res(l, r, a.toLowerCase() === b.toLowerCase() ? 'compare' : 'false') + ' (compared)' },
            { text: 'r--.', result: res(l, r - 1) },
            { text: 'Return false: it is not a letter.', result: res(l, r, 'false') },
          ]),
          explain: 'Only letters and digits count, so the pointer steps over anything else.',
          key: true,
        });
        l++;
        continue;
      }
      if (!isAlnum(b)) {
        steps.push({
          at: `l = ${l} ('${cells[l]}'), r = ${r} ('${cells[r]}')`,
          context: `Comparing from both ends; l = ${l}, r = ${r}.`,
          before: pic(l, r),
          after: pic(l, r - 1),
          afterContext: `'${cells[r]}' is skipped; r is ${r - 1}.`,
          options: options({ text: `'${cells[r]}' is not a letter or digit: r--.`, result: res(l, r - 1) }, [
            { text: `Compare '${cells[l]}' with '${cells[r]}'.`, result: res(l, r, 'false') + ' (compared)' },
            { text: 'l++.', result: res(l + 1, r) },
            { text: 'Return false: it is not a letter.', result: res(l, r, 'false') },
          ]),
          explain: 'Only letters and digits count, so r steps over this character.',
          key: true,
        });
        r--;
        continue;
      }
      if (a.toLowerCase() === b.toLowerCase()) {
        steps.push({
          at: `l = ${l} ('${a}'), r = ${r} ('${b}')`,
          context: `Both are letters or digits.`,
          before: pic(l, r),
          after: pic(l + 1, r - 1, { [l]: 'g', [r]: 'g' }),
          afterContext: `'${a}' and '${b}' match; l = ${l + 1}, r = ${r - 1}.`,
          options: options({ text: `'${a}' and '${b}' match ignoring case: l++, r--.`, result: res(l + 1, r - 1) }, [
            ...(a !== b ? [{ text: `'${a}' and '${b}' differ in case: return false.`, result: res(l, r, 'false') }] : [{ text: 'Return true: the ends match.', result: res(l, r, 'true') }]),
            { text: 'l++ only.', result: res(l + 1, r) },
            { text: 'r-- only.', result: res(l, r - 1) },
          ]),
          explain: 'The two ends agree, so both pointers move inward to the next pair.',
          key: a !== b || r - l <= 3,
        });
        l++;
        r--;
        continue;
      }
      steps.push({
        at: `l = ${l} ('${a}'), r = ${r} ('${b}')`,
        context: 'Both are letters or digits.',
        before: pic(l, r),
        after: [...pic(l, r, { [l]: 'x', [r]: 'x' }), note('Mismatch: **false**.')],
        afterContext: `'${a}' and '${b}' differ, so the answer is false.`,
        options: options({ text: `'${a}' and '${b}' differ: return false.`, result: res(l, r, 'false') }, [
          { text: 'Skip both and keep going.', result: res(l + 1, r - 1) },
          { text: 'l++ and try again.', result: res(l + 1, r) },
          { text: 'Return true: most pairs matched.', result: res(l, r, 'true') },
        ]),
        explain: 'A palindrome needs every mirrored pair to match. One mismatch is enough.',
        key: true,
      });
      return { steps, result: false };
    }
    steps.push({
      at: `l = ${l}, r = ${r}`,
      context: 'The pointers met or crossed.',
      before: pic(l, r),
      after: [...pic(l, r), note('Every pair matched: **true**.')],
      afterContext: 'Every pair matched, so the answer is true.',
      options: options({ text: 'l >= r: return true.', result: res(l, r, 'true') }, [
        { text: 'Return false.', result: res(l, r, 'false') },
        { text: 'Compare the middle character with itself.', result: res(l, r) + ' (middle)' },
        { text: 'Restart from the ends ignoring case.', result: res(0, s.length - 1) },
      ]),
      explain: 'Nothing is left to compare.',
      key: false,
    });
    return { steps, result: true };
  },
  solve(s) {
    const t = [...s].filter(isAlnum).map((c) => c.toLowerCase()).join('');
    return t === [...t].reverse().join('');
  },
  hint: 'What counts, and what is skipped?',
  java: `boolean isPalindrome(String s) {
    int l = 0, r = s.length() - 1;
    while (l < r) {
        if (!Character.isLetterOrDigit(s.charAt(l))) l++;
        else if (!Character.isLetterOrDigit(s.charAt(r))) r--;
        else if (Character.toLowerCase(s.charAt(l)) != Character.toLowerCase(s.charAt(r))) return false;
        else { l++; r--; }
    }
    return true;
}`,
  bug: {
    code: `while (l < r) {
    if (!Character.isLetterOrDigit(s.charAt(l))) l++;
    else if (!Character.isLetterOrDigit(s.charAt(r))) r--;
    else if (s.charAt(l) != s.charAt(r)) return false;
    else { l++; r--; }
}`,
    question: 'What does this return for "Top, spot!"?',
    correct: 'false: it compares "T" with "t" without ignoring case.',
    wrong: ['true, which is right.', 'It throws at the comma.', 'false because of the space.'],
    explain: 'Compare Character.toLowerCase of both sides.',
  },
  why: {
    question: 'Why can both pointers move after a match?',
    correct: 'That mirrored pair is settled; the next pair to check is one step in on each side.',
    wrong: ['To finish twice as fast; one pointer would also work.', 'Because the string is sorted.', 'Because the middle is always a letter.'],
    explain: 'Each step settles one pair from the outside in.',
  },
  pseudo: {
    decisions: [
      { label: 'two pointers from both ends', any: [/(two pointers|left and right|both ends|start and end|l and r|from each end)/] },
      { label: 'skip characters that are not letters or digits', any: [/(skip|ignore|step over).{0,60}(non|not|punctuation|space|symbol|letter|alnum)/] },
      { label: 'compare ignoring case', any: [/(ignor\w* case|lower ?case|case-insensitive|tolowercase|upper ?case)/] },
      { label: 'a mismatch means false, otherwise true', any: [/(mismatch|differ|not equal|!=).{0,40}false|false.{0,40}(mismatch|differ)/] },
    ],
  },
  javaCheck: {
    must: [must(/while\s*\(\s*\w+\s*<\s*\w+\s*\)/, 'Loop while l < r.'), must(/isLetterOrDigit|matches\s*\(|isAlphabetic|isDigit/, 'Skip characters that are not letters or digits.')],
    custom(c) {
      if (!/toLowerCase|toUpperCase|equalsIgnoreCase/.test(c)) return 'Compare ignoring case (Character.toLowerCase).';
      return null;
    },
  },
};

// ---------------------------------------------------------------- Two sum II (sorted input, never sorted for you)

export const twoSumII: Problem<{ nums: number[]; target: number }, string> = {
  id: 'two-sum-ii',
  pattern: 'pointers',
  title: 'Two sum II',
  level: 'Medium',
  summary: 'Sorted input: too small moves left, too big moves right.',
  takeaway: 'The input is already sorted. Sum too small: l++ (the only way to grow). Too big: r-- (the only way to shrink). Never sort it yourself.',
  defaultInput: '[1, 3, 4, 6, 9] ; 10',
  secondInput: '[2, 5, 8] ; 13',
  custom: true,
  inputHint: 'sorted numbers ; target. The list must already be sorted (smallest first); unsorted input is rejected. Example: [1, 2, 7, 11] ; 9',
  parse: (t) => numsAndTarget(t, { sorted: true }),
  trace({ nums, target }) {
    let l = 0;
    let r = nums.length - 1;
    const steps: Step[] = [];
    const res = (a: number, b: number, ret?: string) => (ret ? `returns ${ret}` : `l ${a}, r ${b}`);
    const pic = (a: number, b: number, mark: Record<number, 'g' | 'x' | 'y' | 'm'> = {}) => [lrPic(nums, a, b, mark), note(`target **${target}**`)];
    while (l < r) {
      const sum = nums[l] + nums[r];
      const ctx = `nums[l] + nums[r] = ${nums[l]} + ${nums[r]} = ${sum}; target ${target}.`;
      if (sum === target) {
        steps.push({
          at: `l = ${l}, r = ${r}`,
          context: ctx,
          before: pic(l, r),
          after: [...pic(l, r, { [l]: 'g', [r]: 'g' }), note(`**[${l}, ${r}]**`)],
          afterContext: `${sum} equals the target: answer [${l}, ${r}].`,
          options: options({ text: `${sum} = ${target}: return [${l}, ${r}].`, result: res(l, r, `[${l}, ${r}]`) }, [
            { text: 'l++ to look for a smaller pair.', result: res(l + 1, r) },
            { text: 'r-- to look for another pair.', result: res(l, r - 1) },
            { text: 'Return [l + 1, r + 1] only if the sum is even.', result: res(l, r, 'maybe') },
          ]),
          explain: 'The pair adds up to the target.',
          key: true,
        });
        return { steps, result: `[${l}, ${r}]` };
      }
      const small = sum < target;
      steps.push({
        at: `l = ${l}, r = ${r}`,
        context: ctx,
        before: pic(l, r),
        after: pic(small ? l + 1 : l, small ? r : r - 1, { [small ? l : r]: 'x' }),
        afterContext: small ? `l moves to ${l + 1}.` : `r moves to ${r - 1}.`,
        options: options(
          small ? { text: `${sum} < ${target}: l++ (a bigger left value).`, result: res(l + 1, r) } : { text: `${sum} > ${target}: r-- (a smaller right value).`, result: res(l, r - 1) },
          [
            small ? { text: 'r-- (try a smaller right value).', result: res(l, r - 1) } : { text: 'l++ (try a bigger left value).', result: res(l + 1, r) },
            { text: 'Move both: l++ and r--.', result: res(l + 1, r - 1) },
            { text: 'Sort the array again, then retry.', result: res(l, r) + ' (sorted)' },
            { text: 'Return -1: this pair failed.', result: res(l, r, '-1') },
          ]
        ),
        explain: small
          ? `${nums[l]} plus the largest value left (${nums[r]}) is still too small, so ${nums[l]} can never be in the pair. Drop it.`
          : `${nums[r]} plus the smallest value left (${nums[l]}) is already too big, so ${nums[r]} can never be in the pair. Drop it.`,
        key: true,
      });
      if (small) l++;
      else r--;
    }
    steps.push({
      at: `l = ${l}, r = ${r}`,
      context: 'The pointers met.',
      before: pic(l, r),
      after: [...pic(l, r), note('No pair: throw IllegalArgumentException.')],
      afterContext: 'No pair adds up to the target.',
      options: options({ text: 'No pair: throw IllegalArgumentException.', result: res(l, r, 'throws') }, [
        { text: `Return [${l}, ${r}].`, result: res(l, r, `[${l}, ${r}]`) },
        { text: 'Reset l to 0 and keep going.', result: res(0, r) },
        { text: 'Return [0, 0].', result: res(l, r, '[0, 0]') },
      ]),
      explain: 'Every value was ruled out, so no pair exists.',
      key: false,
    });
    return { steps, result: 'none' };
  },
  solve({ nums, target }) {
    for (let i = 0; i < nums.length; i++) for (let j = nums.length - 1; j > i; j--) if (nums[i] + nums[j] === target) return `[${i}, ${j}]`;
    return 'none';
  },
  hint: 'The array is sorted. Which pointer can make the sum bigger?',
  java: `int[] twoSum(int[] numbers, int target) {
    int l = 0, r = numbers.length - 1;         // already sorted: do not sort
    while (l < r) {
        int sum = numbers[l] + numbers[r];
        if (sum == target) return new int[]{l, r};
        if (sum < target) l++;
        else r--;
    }
    throw new IllegalArgumentException("no pair");
}`,
  bug: {
    code: `while (l < r) {
    int sum = numbers[l] + numbers[r];
    if (sum == target) return new int[]{l, r};
    if (sum < target) r--;
    else l++;
}`,
    question: 'On [1, 3, 4, 6, 9] with target 10, what happens?',
    correct: '1 + 9 = 10 is found at once here, but on any sum that is too small it moves r, shrinking the sum further and missing pairs.',
    wrong: ['Nothing; both directions work on sorted input.', 'It sorts the array first.', 'It returns 1-based indices.'],
    explain: 'Too small must grow: l++. Too big must shrink: r--. The moves are swapped.',
  },
  why: {
    question: 'Why is it safe to drop nums[l] when the sum is too small?',
    correct: 'nums[l] is already paired with the largest value left; every other partner is smaller, so it can never reach the target.',
    wrong: ['Because l is always smaller than r.', 'Because the array has no duplicates.', 'It is not safe; it is a heuristic.'],
    explain: 'Sortedness proves the dropped value has no partner left.',
  },
  pseudo: {
    decisions: [
      { label: 'pointers at both ends of the sorted array', any: [/(two pointers|left and right|both ends|start and end|l and r|first and last)/, /(start|beginning|first).{0,40}\b(end|last)\b/] },
      { label: 'sum too small moves the left pointer right', any: [/(small|less|<|below|low).{0,60}(left|l\+\+|l \+\+|move l|increase l|advance)/] },
      { label: 'sum too big moves the right pointer left', any: [/(big|large|greater|>|above|high).{0,60}(right|r--|r --|move r|decrease r)/] },
      { label: 'equal returns the pair', any: [/(equal|==|matches|found|hits).{0,40}(return|answer)/] },
    ],
    reject: [{ re: /\b(sort|sorting|re-?sort)\b/, msg: 'The input is already sorted. Do not sort it.' }],
  },
  javaCheck: {
    must: [must(/while\s*\(\s*\w+\s*<\s*\w+\s*\)/, 'Loop while l < r.')],
    mustNot: [must(/Arrays\s*\.\s*sort|\.sort\s*\(/, 'The input is already sorted. Do not sort it.')],
    custom(c) {
      const m = /if\s*\(\s*(\w+)\s*<\s*target\s*\)\s*(\w+)\s*(\+\+|--)/.exec(c) ?? /if\s*\(\s*target\s*>\s*(\w+)\s*\)\s*(\w+)\s*(\+\+|--)/.exec(c);
      if (m && m[3] === '--') return 'A sum below the target must move the left pointer right (l++).';
      if (!/(\+\+|--)/.test(c)) return 'Move one pointer each step.';
      return null;
    },
  },
};

// ---------------------------------------------------------------- 3Sum

export const threeSum: Problem<number[], string[]> = {
  id: 'three-sum',
  pattern: 'pointers',
  title: '3Sum',
  level: 'Medium',
  summary: 'Fix one, two-pointer the rest, skip repeats.',
  takeaway: 'Sort once (the algorithm sorts a copy, shown as its own step). Fix i, run two pointers on the rest, and skip any value equal to the one before it so no triple repeats.',
  defaultInput: '[-3, 1, 2, -1, 2, 0]',
  secondInput: '[0, -2, 2, 0]',
  custom: true,
  inputHint: '3 to 7 whole numbers between -20 and 20. Example: [-2, 0, 1, 1, 2]',
  parse: (t) => parseIntList(t, { minLen: 3, maxLen: 7, min: -20, max: 20 }),
  trace(input) {
    const a = [...input].sort((x, y) => x - y);
    const n = a.length;
    const found: string[] = [];
    const steps: Step[] = [];
    const tri = (i: number, l: number, r: number) => `[${a[i]}, ${a[l]}, ${a[r]}]`;
    const res = (i: number, l: number, r: number, f: string[]) => `i ${i}, l ${l}, r ${r} | found ${f.length ? f.join(' ') : 'none'}`;
    const pic = (i: number, l: number, r: number, f: string[], mark: Record<number, 'g' | 'x' | 'y' | 'm'> = {}) => [
      arr(a, {
        label: 'sorted copy',
        pointers: [
          ...(i < n ? [{ i, label: 'i' }] : []),
          ...(l < n && l > i ? [{ i: l, label: l === r ? 'l,r' : 'l' }] : []),
          ...(r < n && r > i && r !== l ? [{ i: r, label: 'r' }] : []),
        ],
        tones: tones(n, Object.fromEntries(a.map((_, k) => [k, mark[k] ?? (k === i ? 'y' : k === l || k === r ? 'w' : k < i ? 'm' : '.')]))),
      }),
      chips('found', f),
    ];
    steps.push({
      at: 'before the loop',
      context: `Input: [${input.join(', ')}].`,
      before: [arr(input, { label: 'input' }), chips('found', [])],
      after: pic(0, 1, n - 1, []),
      afterContext: `Sorted copy: [${a.join(', ')}].`,
      options: options({ text: 'Sort a copy so two pointers can steer the sum and repeats sit together.', result: `sorted [${a.join(', ')}]` }, [
        { text: 'Put every value in a set to drop repeats first.', result: `set {${[...new Set(input)].join(', ')}}` },
        { text: 'Start the loops right away on the input as typed.', result: `unsorted [${input.join(', ')}]` },
        { text: 'Reverse the array.', result: `reversed [${[...input].reverse().join(', ')}]` },
      ]),
      explain: 'Two pointers only steer a sum on sorted values. This sort is part of the algorithm, not something done to your example behind your back.',
      key: false,
    });
    for (let i = 0; i < n - 2; i++) {
      if (i > 0 && a[i] === a[i - 1]) {
        steps.push({
          at: `i = ${i} (value ${a[i]})`,
          context: `a[i] = ${a[i]}, the same as a[i - 1].`,
          before: pic(i, i + 1, n - 1, found),
          after: pic(i + 1, i + 2, n - 1, found, { [i]: 'm' }),
          afterContext: `i moves on to ${i + 1}.`,
          options: options({ text: `${a[i]} equals the value before it: skip this i.`, result: res(i + 1, i + 2, n - 1, found) }, [
            { text: `Run the two pointers again for ${a[i]}.`, result: res(i, i + 1, n - 1, found) },
            { text: `Stop: a repeat means no more triples.`, result: `returns ${found.join(' ') || 'none'}` },
            { text: 'Skip the next i as well.', result: res(i + 2, i + 3, n - 1, found) },
          ]),
          explain: `Every triple starting with ${a[i]} was already found when i was ${i - 1}. Running again would add repeats.`,
          key: true,
        });
        continue;
      }
      if (a[i] > 0) {
        steps.push({
          at: `i = ${i} (value ${a[i]})`,
          context: `a[i] = ${a[i]} is positive.`,
          before: pic(i, i + 1, n - 1, found),
          after: [...pic(i, i + 1, n - 1, found), note('Everything from here is positive: stop.')],
          afterContext: 'Three positive values cannot add to 0, so the search ends.',
          options: options({ text: `${a[i]} > 0: stop, nothing to the right can bring the sum to 0.`, result: `returns ${found.join(' ') || 'none'}` }, [
            { text: 'Run the two pointers as usual.', result: res(i, i + 1, n - 1, found) },
            { text: 'Move r left until the sum is 0.', result: res(i, i + 1, n - 2, found) },
            { text: 'Skip this i and try the next one.', result: res(i + 1, i + 2, n - 1, found) },
          ]),
          explain: 'The array is sorted, so every value after a positive one is also positive.',
          key: true,
        });
        return { steps, result: found };
      }
      let l = i + 1;
      let r = n - 1;
      while (l < r) {
        const sum = a[i] + a[l] + a[r];
        const ctx = `a[i] + a[l] + a[r] = ${a[i]} + ${a[l]} + ${a[r]} = ${sum}. Found: ${found.join(' ') || 'none'}.`;
        if (sum === 0) {
          const t = tri(i, l, r);
          const f2 = [...found, t];
          let nl = l + 1;
          let nr = r - 1;
          while (nl < nr && a[nl] === a[nl - 1]) nl++;
          while (nl < nr && a[nr] === a[nr + 1]) nr--;
          steps.push({
            at: `i = ${i}, l = ${l}, r = ${r}`,
            context: ctx,
            before: pic(i, l, r, found),
            after: pic(i, nl, nr, f2, { [i]: 'g', [l]: 'g', [r]: 'g' }),
            afterContext: `${t} recorded; l = ${nl}, r = ${nr} after skipping repeats.`,
            options: options({ text: `Record ${t}, then move l and r inward past equal values.`, result: res(i, nl, nr, f2) }, [
              { text: `Record ${t} and stop looking for this i.`, result: res(i + 1, i + 2, n - 1, f2) },
              { text: `Record ${t}, then l++ only.`, result: res(i, l + 1, r, f2) },
              { text: `Record ${t}, then l++ and r-- once each.`, result: res(i, l + 1, r - 1, f2) },
            ]),
            explain: 'A hit fixes this pair; moving both past equal values finds the next different pair without repeats.',
            key: true,
          });
          found.push(t);
          l = nl;
          r = nr;
          continue;
        }
        const small = sum < 0;
        steps.push({
          at: `i = ${i}, l = ${l}, r = ${r}`,
          context: ctx,
          before: pic(i, l, r, found),
          after: pic(i, small ? l + 1 : l, small ? r : r - 1, found),
          afterContext: small ? `l moves to ${l + 1}.` : `r moves to ${r - 1}.`,
          options: options(
            small ? { text: `${sum} < 0: l++.`, result: res(i, l + 1, r, found) } : { text: `${sum} > 0: r--.`, result: res(i, l, r - 1, found) },
            [
              small ? { text: 'r--.', result: res(i, l, r - 1, found) } : { text: 'l++.', result: res(i, l + 1, r, found) },
              { text: 'Move on to the next i.', result: res(i + 1, i + 2, n - 1, found) },
              { text: 'l++ and r--.', result: res(i, l + 1, r - 1, found) },
            ]
          ),
          explain: small ? 'Too small: only a bigger left value can raise it.' : 'Too big: only a smaller right value can lower it.',
          key: true,
        });
        if (small) l++;
        else r--;
      }
    }
    steps.push({
      at: 'end',
      context: `i has no room left for two more values.`,
      before: pic(n - 2, n - 1, n - 1, found),
      after: [...pic(n - 2, n - 1, n - 1, found), note(`Answer: **${found.join(' ') || 'none'}**`)],
      afterContext: 'All values of i were tried.',
      options: options({ text: 'Return the recorded triples.', result: `returns ${found.join(' ') || 'none'}` }, [
        { text: 'Run once more with i = n - 1.', result: res(n - 1, n, n - 1, found) },
        { text: 'Return only the first triple.', result: `returns ${found[0] ?? 'nothing'} (first)` },
        { text: 'Return the count of triples.', result: `returns ${found.length}` },
      ]),
      explain: 'Each triple was recorded once.',
      key: false,
    });
    return { steps, result: found };
  },
  solve(v) {
    const out = new Set<string>();
    for (let i = 0; i < v.length; i++)
      for (let j = i + 1; j < v.length; j++)
        for (let k = j + 1; k < v.length; k++)
          if (v[i] + v[j] + v[k] === 0) out.add(JSON.stringify([v[i], v[j], v[k]].sort((x, y) => x - y)));
    return [...out]
      .map((s) => JSON.parse(s) as number[])
      .sort((p, q) => p[0] - q[0] || p[1] - q[1] || p[2] - q[2])
      .map((t) => `[${t.join(', ')}]`);
  },
  hint: 'After sorting, which pointer raises the sum? And what if a[i] repeats?',
  java: `List<List<Integer>> threeSum(int[] nums) {
    int[] a = nums.clone();
    Arrays.sort(a);
    List<List<Integer>> out = new ArrayList<>();
    for (int i = 0; i < a.length - 2 && a[i] <= 0; i++) {
        if (i > 0 && a[i] == a[i - 1]) continue;
        int l = i + 1, r = a.length - 1;
        while (l < r) {
            int sum = a[i] + a[l] + a[r];
            if (sum < 0) l++;
            else if (sum > 0) r--;
            else {
                out.add(List.of(a[i], a[l], a[r]));
                l++; r--;
                while (l < r && a[l] == a[l - 1]) l++;
                while (l < r && a[r] == a[r + 1]) r--;
            }
        }
    }
    return out;
}`,
  bug: {
    code: `for (int i = 0; i < a.length - 2; i++) {
    int l = i + 1, r = a.length - 1;
    while (l < r) {
        int sum = a[i] + a[l] + a[r];
        if (sum < 0) l++;
        else if (sum > 0) r--;
        else { out.add(List.of(a[i], a[l], a[r])); l++; r--; }
    }
}`,
    question: 'On the sorted array [-2, -2, 0, 2, 4], what goes wrong?',
    correct: 'It records [-2, 0, 2] twice: once with i at the first -2 and again at the second -2, because equal values are never skipped.',
    wrong: ['It misses [-2, 0, 2].', 'It throws when l meets r.', 'Nothing; the answer is right.'],
    explain: 'Skip a[i] equal to a[i - 1], and after a hit skip equal values at l and r.',
  },
  why: {
    question: 'Why skip i when a[i] equals a[i - 1]?',
    correct: 'Every triple starting with that value was already found on the previous i, so running again only adds repeats.',
    wrong: ['To make the loop O(n).', 'Because equal values cannot be in a triple.', 'To keep the array sorted.'],
    explain: 'Sorting puts repeats together, so one comparison with the previous value is enough.',
  },
  pseudo: {
    decisions: [
      { label: 'sort a copy first', any: [/\bsort/] },
      { label: 'fix one value, two pointers on the rest', any: [/(fix|for each|pick|choose|anchor).{0,60}(two pointers|left and right|l and r|both ends|pointers)/] },
      { label: 'too small moves left, too big moves right', any: [/(small|less|< ?0|negative|below).{0,60}(left|l\+\+|move l|increase)/] },
      { label: 'skip repeated values', any: [/(skip|ignore|jump).{0,60}(duplicate|repeat|same|equal)/] },
    ],
  },
  javaCheck: {
    must: [must(/sort\s*\(/, 'Sort (a copy) first so the pointers can steer the sum.'), must(/while\s*\(\s*\w+\s*<\s*\w+\s*\)/, 'Run two pointers while l < r.')],
    custom(c) {
      if (!/\[\s*\w+\s*\]\s*==\s*\w+\s*\[\s*\w+\s*-\s*1\s*\]|\[\s*\w+\s*-\s*1\s*\]\s*==\s*\w+\s*\[\s*\w+\s*\]|Set\s*</.test(c)) return 'Skip a value equal to the one before it (a[i] == a[i - 1]), or the answer repeats triples.';
      return null;
    },
  },
};

// ---------------------------------------------------------------- Container with most water

export const containerWater: Problem<number[], number> = {
  id: 'container-water',
  pattern: 'pointers',
  title: 'Container with most water',
  level: 'Medium',
  summary: 'Move the shorter wall.',
  takeaway: 'Area = min(h[l], h[r]) × (r - l). Record it, then move the shorter wall: keeping it can never give more area, because the width only shrinks.',
  defaultInput: '[2, 7, 3, 5, 4, 6]',
  secondInput: '[3, 1, 4]',
  custom: true,
  inputHint: '2 to 8 heights from 0 to 20. Example: [1, 5, 2, 6]',
  parse: (t) => parseIntList(t, { minLen: 2, maxLen: 8, min: 0, max: 20 }),
  trace(h) {
    let l = 0;
    let r = h.length - 1;
    let best = 0;
    const steps: Step[] = [];
    const res = (a: number, b: number, bst: number) => `l ${a}, r ${b}, best ${bst}`;
    const pic = (a: number, b: number, bst: number, mark: Record<number, 'g' | 'x' | 'y' | 'm'> = {}) => [lrPic(h, a, b, mark, 'height'), note(`best **${bst}**`)];
    while (l < r) {
      const area = Math.min(h[l], h[r]) * (r - l);
      const nb = Math.max(best, area);
      const ctx = `h[l] = ${h[l]}, h[r] = ${h[r]}, width ${r - l}. Best so far: ${best}.`;
      const areaTxt = `area min(${h[l]}, ${h[r]}) × ${r - l} = ${area}`;
      const moveL = h[l] < h[r];
      const tie = h[l] === h[r];
      const wrongArea = Math.max(h[l], h[r]) * (r - l);
      steps.push({
        at: `l = ${l}, r = ${r}`,
        context: ctx,
        before: pic(l, r, best),
        after: pic(moveL ? l + 1 : l, moveL ? r : r - 1, nb, { [moveL ? l : r]: 'x' }),
        afterContext: `${areaTxt}; best ${nb}. ${moveL ? `l moves to ${l + 1}` : `r moves to ${r - 1}`}.`,
        options: options(
          {
            text: tie ? `${areaTxt}. Equal walls: move r (either side works).` : `${areaTxt}. Move the shorter wall: ${moveL ? 'l++' : 'r--'}.`,
            result: res(moveL ? l + 1 : l, moveL ? r : r - 1, nb),
          },
          [
            ...(tie ? [] : [{ text: `${areaTxt}. Move the taller wall: ${moveL ? 'r--' : 'l++'}.`, result: res(moveL ? l : l + 1, moveL ? r - 1 : r, nb) }]),
            { text: `area max(${h[l]}, ${h[r]}) × ${r - l} = ${wrongArea}. Move the shorter wall.`, result: res(moveL ? l + 1 : l, moveL ? r : r - 1, Math.max(best, wrongArea)) + (wrongArea === area ? ' (max)' : '') },
            { text: `${areaTxt}. Stop: the width can only shrink from here.`, result: `returns ${nb}` },
            { text: `${areaTxt}, but keep the old best ${best}. Move the shorter wall.`, result: res(moveL ? l + 1 : l, moveL ? r : r - 1, best) + (nb === best ? ' (kept)' : '') },
          ]
        ),
        explain: tie
          ? 'With equal walls, neither can do better with a narrower partner, so moving either one is safe.'
          : `The shorter wall (${Math.min(h[l], h[r])}) caps the water. Any narrower container using it holds less, so it is done.`,
        key: true,
      });
      best = nb;
      if (moveL) l++;
      else r--;
    }
    steps.push({
      at: `l = ${l}, r = ${r}`,
      context: `The walls met. Best: ${best}.`,
      before: pic(l, r, best),
      after: [...pic(l, r, best), note(`Answer: **${best}**`)],
      afterContext: `The answer is ${best}.`,
      options: options({ text: `Return best = ${best}.`, result: `returns ${best}` }, [
        { text: 'Return the last area computed.', result: `returns last` },
        { text: 'Restart with l = 1.', result: res(1, h.length - 1, best) },
        { text: 'Return 0: the walls met.', result: 'returns 0' },
      ]),
      explain: 'Every wall that could still matter was paired with its widest useful partner.',
      key: false,
    });
    return { steps, result: best };
  },
  solve(h) {
    let b = 0;
    for (let i = 0; i < h.length; i++) for (let j = i + 1; j < h.length; j++) b = Math.max(b, Math.min(h[i], h[j]) * (j - i));
    return b;
  },
  hint: 'Which wall limits the water? Can that wall ever do better with a narrower partner?',
  java: `int maxArea(int[] h) {
    int l = 0, r = h.length - 1, best = 0;
    while (l < r) {
        best = Math.max(best, Math.min(h[l], h[r]) * (r - l));
        if (h[l] < h[r]) l++;
        else r--;
    }
    return best;
}`,
  bug: {
    code: `while (l < r) {
    best = Math.max(best, Math.min(h[l], h[r]) * (r - l));
    if (h[l] < h[r]) r--;
    else l++;
}`,
    question: 'On [2, 7, 3, 5, 4, 6], what goes wrong?',
    correct: 'It moves the taller wall, so the short wall 2 stays and caps every later area: it returns 10 instead of 24.',
    wrong: ['Nothing; either wall may move.', 'It throws when l meets r.', 'It counts the width as r - l + 1.'],
    explain: 'Move the shorter wall. The taller one might still pair with something better.',
  },
  why: {
    question: 'Why is moving the shorter wall safe?',
    correct: 'Its best possible container is the current one: any other partner is closer, and the height is capped by this short wall anyway.',
    wrong: ['Shorter walls hold no water.', 'It is a greedy guess that usually works.', 'Because the heights are sorted.'],
    explain: 'Width only shrinks, and the short wall still caps the height, so it can be dropped.',
  },
  pseudo: {
    decisions: [
      { label: 'two pointers at both ends', any: [/(two pointers|left and right|both ends|start and end|l and r|first and last)/, /(start|beginning|first).{0,40}\b(end|last)\b/] },
      { label: 'area is the shorter height times the width', any: [/(min|shorter|smaller|lower).{0,60}(width|distance|r ?- ?l|times|\*|×)/] },
      { label: 'keep the best area', any: [/(best|max|largest|record|answer)/] },
      { label: 'move the shorter wall', any: [/(move|advance|shift|drop).{0,40}(short|small|low)|(short|small|low)\w*.{0,40}(moves|move|advance)/] },
    ],
    reject: [{ re: /move.{0,30}(taller|higher|bigger|larger)/, msg: 'Moving the taller wall can skip the best container. Move the shorter one.' }],
  },
  javaCheck: {
    must: [must(/while\s*\(\s*\w+\s*<\s*\w+\s*\)/, 'Loop while l < r.'), must(/Math\s*\.\s*min/, 'Use the shorter wall: Math.min(h[l], h[r]).')],
    custom(c) {
      const m = /if\s*\(\s*\w+\s*\[\s*(\w+)\s*\]\s*(<=|<|>=|>)\s*\w+\s*\[\s*(\w+)\s*\]\s*\)\s*(\w+)\s*(\+\+|--)/.exec(c);
      if (!m) return 'Compare the two walls and move one pointer.';
      const [, a, op, b, moved] = m;
      const lessA = op === '<' || op === '<=';
      const shorter = lessA ? a : b;
      if (moved !== shorter) return 'Move the shorter wall, not the taller one.';
      return null;
    },
  },
};

// ---------------------------------------------------------------- Trapping rain water

export const trappingRain: Problem<number[], number> = {
  id: 'trapping-rain',
  pattern: 'pointers',
  title: 'Trapping rain water',
  level: 'Hard',
  summary: 'The lower side decides the water.',
  takeaway: 'Move the lower side. Its own max is the limit there, because the other side is already at least as high. Water = that max - height.',
  defaultInput: '[3, 0, 2, 1, 4, 1, 2]',
  secondInput: '[2, 0, 3]',
  custom: true,
  inputHint: '1 to 8 heights from 0 to 9. Example: [4, 1, 0, 3]',
  parse: (t) => parseIntList(t, { minLen: 1, maxLen: 8, min: 0, max: 9 }),
  trace(h) {
    let l = 0;
    let r = h.length - 1;
    let lmax = 0;
    let rmax = 0;
    let water = 0;
    const steps: Step[] = [];
    const res = (a: number, b: number, lm: number, rm: number, w: number) => `l ${a}, r ${b}, leftMax ${lm}, rightMax ${rm}, water ${w}`;
    const pic = (a: number, b: number, lm: number, rm: number, w: number, mark: Record<number, 'g' | 'x' | 'y' | 'm'> = {}) => [
      lrPic(h, a, b, mark, 'height'),
      table(['leftMax', 'rightMax', 'water'], [[String(lm), String(rm), String(w)]]),
    ];
    while (l < r) {
      const ctx = `h[l] = ${h[l]}, h[r] = ${h[r]}; leftMax ${lmax}, rightMax ${rmax}, water ${water}.`;
      if (h[l] < h[r]) {
        const raise = h[l] >= lmax;
        const nlm = raise ? h[l] : lmax;
        const add = raise ? 0 : lmax - h[l];
        const wrongAdd = Math.max(0, Math.min(lmax, rmax) - h[l]);
        steps.push({
          at: `l = ${l}, r = ${r}`,
          context: ctx,
          before: pic(l, r, lmax, rmax, water),
          after: pic(l + 1, r, nlm, rmax, water + add, { [l]: add ? 'g' : 'y' }),
          afterContext: raise ? `leftMax becomes ${nlm}; no water at ${l}.` : `${add} unit${add === 1 ? '' : 's'} of water at index ${l}.`,
          options: options(
            raise
              ? { text: `Left is lower; ${h[l]} >= leftMax: leftMax = ${h[l]}, l++.`, result: res(l + 1, r, nlm, rmax, water) }
              : { text: `Left is lower: add leftMax - ${h[l]} = ${add}, l++.`, result: res(l + 1, r, lmax, rmax, water + add) },
            [
              { text: `Right side moves: r--.`, result: res(l, r - 1, lmax, Math.max(rmax, h[r]), water) },
              { text: `Add rightMax - ${h[l]} and l++.`, result: res(l + 1, r, Math.max(lmax, h[l]), rmax, water + Math.max(0, rmax - h[l])) },
              { text: `Add min(leftMax, rightMax) - ${h[l]} = ${wrongAdd}, l++.`, result: res(l + 1, r, Math.max(lmax, h[l]), rmax, water + wrongAdd) + ' (min)' },
              { text: `Add ${h[r]} - ${h[l]} (the right wall), l++.`, result: res(l + 1, r, nlm, rmax, water + h[r] - h[l]) + ' (wall)' },
            ]
          ),
          explain: `h[r] = ${h[r]} is higher, so the right side will hold whatever the left max allows. Only leftMax matters at index ${l}.`,
          key: true,
        });
        lmax = nlm;
        water += add;
        l++;
      } else {
        const raise = h[r] >= rmax;
        const nrm = raise ? h[r] : rmax;
        const add = raise ? 0 : rmax - h[r];
        steps.push({
          at: `l = ${l}, r = ${r}`,
          context: ctx,
          before: pic(l, r, lmax, rmax, water),
          after: pic(l, r - 1, lmax, nrm, water + add, { [r]: add ? 'g' : 'y' }),
          afterContext: raise ? `rightMax becomes ${nrm}; no water at ${r}.` : `${add} unit${add === 1 ? '' : 's'} of water at index ${r}.`,
          options: options(
            raise
              ? { text: `Right is lower or equal; ${h[r]} >= rightMax: rightMax = ${h[r]}, r--.`, result: res(l, r - 1, lmax, nrm, water) }
              : { text: `Right is lower or equal: add rightMax - ${h[r]} = ${add}, r--.`, result: res(l, r - 1, lmax, rmax, water + add) },
            [
              { text: `Left side moves: l++.`, result: res(l + 1, r, Math.max(lmax, h[l]), rmax, water) },
              { text: `Add leftMax - ${h[r]} and r--.`, result: res(l, r - 1, lmax, Math.max(rmax, h[r]), water + Math.max(0, lmax - h[r])) },
              { text: `Add ${h[l]} - ${h[r]} (the left wall), r--.`, result: res(l, r - 1, lmax, nrm, water + h[l] - h[r]) + ' (wall)' },
              { text: 'Stop: the right side is done.', result: `returns ${water}` },
            ]
          ),
          explain: `h[l] = ${h[l]} is at least as high, so only rightMax limits the water at index ${r}.`,
          key: true,
        });
        rmax = nrm;
        water += add;
        r--;
      }
    }
    steps.push({
      at: `l = ${l}, r = ${r}`,
      context: `The pointers met. Water: ${water}.`,
      before: pic(l, r, lmax, rmax, water),
      after: [...pic(l, r, lmax, rmax, water), note(`Answer: **${water}**`)],
      afterContext: `The answer is ${water}.`,
      options: options({ text: `Return water = ${water}.`, result: `returns ${water}` }, [
        { text: `Add water at the meeting index too.`, result: `returns ${water} + more` },
        { text: 'Return leftMax + rightMax.', result: `returns ${lmax + rmax} (maxes)` },
        { text: 'Return 0.', result: 'returns 0 (zero)' },
      ]),
      explain: 'The tallest bar is where they meet; it holds no water.',
      key: false,
    });
    return { steps, result: water };
  },
  solve(h) {
    let w = 0;
    for (let i = 0; i < h.length; i++) {
      const lm = Math.max(...h.slice(0, i + 1));
      const rm = Math.max(...h.slice(i));
      w += Math.min(lm, rm) - h[i];
    }
    return w;
  },
  hint: 'Which side is lower? Which max limits the water there?',
  java: `int trap(int[] h) {
    int l = 0, r = h.length - 1, leftMax = 0, rightMax = 0, water = 0;
    while (l < r) {
        if (h[l] < h[r]) {
            if (h[l] >= leftMax) leftMax = h[l];
            else water += leftMax - h[l];
            l++;
        } else {
            if (h[r] >= rightMax) rightMax = h[r];
            else water += rightMax - h[r];
            r--;
        }
    }
    return water;
}`,
  bug: {
    code: `while (l < r) {
    if (h[l] < h[r]) {
        if (h[l] >= leftMax) leftMax = h[l];
        else water += rightMax - h[l];
        l++;
    } else {
        if (h[r] >= rightMax) rightMax = h[r];
        else water += rightMax - h[r];
        r--;
    }
}`,
    question: 'What is wrong in the left branch?',
    correct: 'It uses rightMax for the left side; the left side must use leftMax, so the water count is wrong.',
    wrong: ['Nothing; either max works.', 'It should move r, not l.', 'leftMax should be updated after adding water.'],
    explain: 'On the lower side, that side\'s own max is the limit.',
  },
  why: {
    question: 'Why does only leftMax matter when h[l] < h[r]?',
    correct: 'There is a wall at least h[r] > h[l] on the right, so the right side is never the limit; leftMax is.',
    wrong: ['Because rightMax is always 0 at first.', 'Because water flows left.', 'Because the array is sorted.'],
    explain: 'The lower side is bounded by its own max; the other side is already high enough.',
  },
  pseudo: {
    decisions: [
      { label: 'two pointers with a max on each side', any: [/(left ?max|max.{0,10}left)/] },
      { label: 'move the lower side', any: [/(lower|smaller|shorter|less).{0,40}(side|move|pointer|advance)|move.{0,30}(lower|smaller|shorter)/] },
      { label: 'water is that side max minus the height', any: [/(max|highest).{0,30}(minus|-|less)/] },
      { label: 'raise the max when the bar is higher', any: [/(update|raise|new|set).{0,40}max|max.{0,30}(update|becomes|=)/] },
    ],
  },
  javaCheck: {
    must: [must(/while\s*\(\s*\w+\s*<\s*\w+\s*\)/, 'Loop while l < r.')],
    custom(c) {
      if (!/(\w*[lL]eft\w*|lm\w*|lmax)\s*-\s*\w+\s*\[\s*\w+\s*\]/.test(c)) return 'On the left side, add leftMax - h[l].';
      if (/(\w*[rR]ight\w*|rm\w*|rmax)\s*-\s*\w+\s*\[\s*l\s*\]/.test(c)) return 'The left side must use leftMax, not rightMax.';
      return null;
    },
  },
};
