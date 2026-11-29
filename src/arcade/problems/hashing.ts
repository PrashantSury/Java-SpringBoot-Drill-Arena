import type { Parsed, Problem, Step } from '../types';
import { arr, chips, grid, note, options, parseInt1, parseIntList, splitParts, table, tones } from '../lib';
import { must } from './common';

const scanPic = (v: (number | string)[], i: number, extra: Record<number, 'g' | 'x' | 'y'> = {}) =>
  arr(v, {
    pointers: i >= 0 && i < v.length ? [{ i, label: 'i' }] : [],
    tones: tones(v.length, Object.fromEntries(v.map((_, k) => [k, extra[k] ?? (k < i ? 'g' : k === i ? 'w' : 'm')]))),
  });

function listOrEmpty(t: string, maxLen = 8): Parsed<number[]> {
  const s = t.trim();
  if (/^null$/i.test(s)) return { ok: false, error: 'null is not an empty array. Type [] for an empty array.' };
  if (s === '[]') return { ok: true, value: [] };
  return parseIntList(s, { minLen: 1, maxLen, min: -99, max: 99 });
}

// ---------------------------------------------------------------- Contains duplicate

export const containsDuplicate: Problem<number[], boolean> = {
  id: 'contains-duplicate',
  pattern: 'hashing',
  title: 'Contains duplicate',
  level: 'Easy',
  summary: 'A set of values seen; a repeat answers true.',
  takeaway: 'Check the set before adding. Seen already means true; reaching the end means false. An empty array is false.',
  defaultInput: '[6, 2, 9, 4, 9, 1]',
  secondInput: '[3, 8, 5]',
  custom: true,
  inputHint: '0 to 8 whole numbers. [] is the empty array (false); null is not accepted as an empty array.',
  parse: (t) => listOrEmpty(t),
  trace(v) {
    const seen: number[] = [];
    const steps: Step[] = [];
    const res = (s: number[], ret?: string) => `seen {${s.join(', ')}}${ret ? ` | returns ${ret}` : ''}`;
    const pic = (i: number, s: number[], mark: Record<number, 'g' | 'x' | 'y'> = {}) => [scanPic(v, i, mark), chips('seen', s)];
    for (let i = 0; i < v.length; i++) {
      const x = v[i];
      const before = [...seen];
      if (seen.includes(x)) {
        const j = v.indexOf(x);
        steps.push({
          at: `i = ${i} (value ${x})`,
          context: `Seen so far: {${before.join(', ')}}.`,
          before: pic(i, before),
          after: [...pic(i, before, { [j]: 'y', [i]: 'x' }), note(`${x} repeats: **true**.`)],
          afterContext: `${x} was seen at index ${j}, so the answer is true.`,
          options: options({ text: `${x} is already in the set: return true.`, result: res(before, 'true') }, [
            { text: `Add ${x} again and keep going.`, result: res([...before, x]) },
            { text: `Remove ${x} from the set and keep going.`, result: res(before.filter((y) => y !== x)) },
            { text: 'Return false.', result: res(before, 'false') },
          ]),
          explain: `The set says ${x} appeared before, so a duplicate exists. No need to look further.`,
          key: true,
        });
        return { steps, result: true };
      }
      seen.push(x);
      steps.push({
        at: `i = ${i} (value ${x})`,
        context: `Seen so far: {${before.join(', ')}}.`,
        before: pic(i, before),
        after: pic(i + 1, seen),
        afterContext: `Seen so far: {${seen.join(', ')}}.`,
        options: options({ text: `${x} is not in the set: add it and keep going.`, result: res(seen) }, [
          { text: `Return true: ${x} is in the array.`, result: res(before, 'true') },
          { text: `Keep going without adding ${x}.`, result: res(before) },
          { text: 'Return false: no repeat so far.', result: res(before, 'false') },
        ]),
        explain: `${x} has not appeared yet. Remember it so a later copy is caught.`,
        key: before.length > 0,
      });
    }
    steps.push({
      at: 'end of the array',
      context: v.length ? `Every value was new. Seen: {${seen.join(', ')}}.` : 'The array is empty.',
      before: pic(v.length, seen),
      after: [...pic(v.length, seen), note('No repeat: **false**.')],
      afterContext: 'No value repeated, so the answer is false.',
      options: options({ text: 'Return false: no value repeated.', result: res(seen, 'false') }, [
        { text: 'Return true.', result: res(seen, 'true') },
        { text: `Return the set size (${seen.length}).`, result: `returns ${seen.length}` },
        { text: v.length ? 'Start again from index 1.' : 'Throw: an empty array has no answer.', result: v.length ? res([], 'again') : 'throws' },
      ]),
      explain: v.length ? 'Every value was checked against all earlier ones through the set. None matched.' : 'An empty array has no two equal values, so the answer is false.',
      key: v.length === 0,
    });
    return { steps, result: false };
  },
  solve: (v) => v.some((x, i) => v.indexOf(x) !== i),
  hint: 'Ask the set before you add to it.',
  java: `boolean containsDuplicate(int[] nums) {
    Set<Integer> seen = new HashSet<>();
    for (int x : nums) {
        if (seen.contains(x)) return true;
        seen.add(x);
    }
    return false;          // also covers the empty array
}`,
  bug: {
    code: `boolean containsDuplicate(int[] nums) {
    Set<Integer> seen = new HashSet<>();
    for (int x : nums) {
        seen.add(x);
        if (seen.contains(x)) return true;
    }
    return false;
}`,
    question: 'What does this return for [3, 8, 5]?',
    correct: 'true: it adds x and then finds that same x, so every array with a value says true.',
    wrong: ['false, which is right.', 'It throws on the first add.', 'true only because 8 > 5.'],
    explain: 'The lookup must happen before the insert, or a value finds itself.',
  },
  why: {
    question: 'Why check the set before adding the current value?',
    correct: 'The set must hold only earlier values; after adding, every value would find itself.',
    wrong: ['Adding first is faster.', 'Sets reject duplicates, so the order never matters.', 'To keep the set sorted.'],
    explain: 'contains(x) asks "did x appear earlier?". Add x only after asking.',
  },
  pseudo: {
    decisions: [
      { label: 'keep a set of values already seen', any: [/(set|seen|hash|visited)/] },
      { label: 'a value already in the set means true', any: [/(already|seen|in the set|contains|present|exists).{0,60}(true|duplicate|yes)/] },
      { label: 'otherwise add it and go on', any: [/(otherwise|else|not|new).{0,60}(add|insert|put|store|remember)/] },
      { label: 'no repeat by the end means false', any: [/(end|after|finish|no repeat|none|never).{0,60}false|false.{0,40}(end|otherwise)/] },
    ],
    reject: [{ re: /\bsort/, msg: 'Sorting works but changes the input and is not the set decision this problem teaches.' }],
  },
  javaCheck: {
    must: [must(/Set\s*<|HashSet|HashMap|boolean\s*\[\s*\]/, 'Keep the values seen in a set.'), must(/return\s+false/, 'Return false when no value repeats.')],
    mustNot: [
      must(/==\s*null[^;{]*\)\s*(\{\s*)?return\s+false/, 'null is not the empty array: do not return false for null (let it throw, or throw IllegalArgumentException).'),
      must(/\.\s*add\s*\(\s*(\w+)\s*\)\s*;\s*if\s*\(\s*\w+\s*\.\s*contains\s*\(/, 'Adding before checking makes every value find itself. Check first.'),
    ],
    custom(c) {
      if (/!\s*\w+\s*\.\s*add\s*\(/.test(c) || /\.\s*size\s*\(\s*\)\s*(!=|<)\s*\w+\s*\.\s*length|\.\s*length\s*(!=|>)\s*\w+\s*\.\s*size/.test(c)) return null;
      const iC = c.search(/\.\s*contains\s*\(/);
      const iA = c.search(/\.\s*add\s*\(/);
      if (iC < 0) return 'Check the set (contains) before adding.';
      if (iA >= 0 && iA < iC) return 'Adding before checking makes every value find itself. Check first.';
      if (!/return\s+true/.test(c)) return 'Return true as soon as a value repeats.';
      return null;
    },
  },
};

// ---------------------------------------------------------------- Valid anagram

export const validAnagram: Problem<{ s: string; t: string }, boolean> = {
  id: 'valid-anagram',
  pattern: 'hashing',
  title: 'Valid anagram',
  level: 'Easy',
  summary: 'Count up for one word, down for the other.',
  takeaway: 'Different lengths fail at once. Count each letter of s up, each letter of t down; a count going below zero means t has an extra letter.',
  defaultInput: 'plate ; leapt',
  secondInput: 'moon ; mono',
  custom: true,
  inputHint: 'two lowercase words, s ; t, up to 8 letters each. Example: drawer ; reward',
  parse(t) {
    const p = splitParts(t, 2, 's ; t  (for example drawer ; reward)');
    if (!p.ok) return p;
    const [a, b] = p.value;
    if (!/^[a-z]{1,8}$/.test(a) || !/^[a-z]{1,8}$/.test(b)) return { ok: false, error: 'Use 1 to 8 lowercase letters for each word.' };
    return { ok: true, value: { s: a, t: b } };
  },
  trace({ s, t }) {
    const steps: Step[] = [];
    const cnt: Record<string, number> = {};
    const view = (c: Record<string, number>) => Object.keys(c).sort().map((k) => `${k}:${c[k]}`);
    const res = (c: Record<string, number>, ret?: string) => `counts ${view(c).join(' ') || '(none)'}${ret ? ` | returns ${ret}` : ''}`;
    const wordPic = (w: string, label: string, active: boolean, i: number, done: boolean) =>
      arr([...w], {
        label,
        pointers: active && i >= 0 && i < w.length ? [{ i, label: 'i' }] : [],
        tones: tones(w.length, Object.fromEntries([...w].map((_, k) => [k, done || (active && k < i) ? 'g' : active && k === i ? 'w' : 'm']))),
      });
    const pic = (word: 's' | 't', i: number, c: Record<string, number>) => [
      wordPic(s, 's', word === 's', i, word === 't'),
      wordPic(t, 't', word === 't', i, false),
      chips('counts', view(c)),
    ];
    if (s.length !== t.length) {
      steps.push({
        at: 'before counting',
        context: `s has ${s.length} letters, t has ${t.length}.`,
        before: pic('s', -1, cnt),
        after: [...pic('s', -1, cnt), note('Lengths differ: **false**.')],
        afterContext: 'The lengths differ, so the answer is false without counting.',
        options: options({ text: 'Return false: the lengths differ.', result: res(cnt, 'false') }, [
          { text: 'Count the letters anyway, then decide.', result: res(cnt) + ' (count)' },
          { text: 'Return true if every letter of the shorter word appears in the longer one.', result: res(cnt, 'true') },
          { text: 'Trim the longer word, then compare.', result: res(cnt, 'trim') },
        ]),
        explain: 'An anagram uses every letter exactly once, so both words must be the same length.',
        key: true,
      });
      return { steps, result: false };
    }
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      const b = { ...cnt };
      cnt[c] = (cnt[c] ?? 0) + 1;
      steps.push({
        at: `s[${i}] = '${c}'`,
        context: `Counts: ${view(b).join(' ') || '(none)'}.`,
        before: pic('s', i, b),
        after: pic('s', i + 1, cnt),
        afterContext: `count['${c}'] is ${cnt[c]}.`,
        options: options({ text: `count['${c}']++ (now ${cnt[c]}).`, result: res(cnt) }, [
          { text: `count['${c}']-- (now ${(b[c] ?? 0) - 1}).`, result: res({ ...b, [c]: (b[c] ?? 0) - 1 }) },
          { text: `Set count['${c}'] = 1.`, result: res({ ...b, [c]: 1 }) + ((b[c] ?? 0) === 0 ? ' (set)' : '') },
          { text: `Skip '${c}': only t is counted.`, result: res(b) + ' (skipped)' },
        ]),
        explain: 'Letters of s add to their count.',
        key: false,
      });
    }
    for (let i = 0; i < t.length; i++) {
      const c = t[i];
      const b = { ...cnt };
      const now = (cnt[c] ?? 0) - 1;
      if (now < 0) {
        steps.push({
          at: `t[${i}] = '${c}'`,
          context: `Counts: ${view(b).join(' ')}.`,
          before: pic('t', i, b),
          after: [...pic('t', i, { ...b, [c]: now }), note(`'${c}' goes below zero: **false**.`)],
          afterContext: `t has more '${c}' than s, so the answer is false.`,
          options: options({ text: `count['${c}'] would go below 0: return false.`, result: res(b, 'false') }, [
            { text: `count['${c}']-- and keep going.`, result: res({ ...b, [c]: now }) },
            { text: `count['${c}']++ and keep going.`, result: res({ ...b, [c]: (b[c] ?? 0) + 1 }) },
            { text: 'Return true: the lengths match.', result: res(b, 'true') },
          ]),
          explain: `s has no '${c}' left to match, so t uses a letter s does not have.`,
          key: true,
        });
        return { steps, result: false };
      }
      cnt[c] = now;
      steps.push({
        at: `t[${i}] = '${c}'`,
        context: `Counts: ${view(b).join(' ')}.`,
        before: pic('t', i, b),
        after: pic('t', i + 1, cnt),
        afterContext: `count['${c}'] is ${now}.`,
        options: options({ text: `count['${c}']-- (now ${now}).`, result: res(cnt) }, [
          { text: `count['${c}']++ (now ${(b[c] ?? 0) + 1}).`, result: res({ ...b, [c]: (b[c] ?? 0) + 1 }) },
          { text: 'Return false: t is being counted.', result: res(b, 'false') },
          { text: `Skip '${c}'.`, result: res(b) + ' (skipped)' },
        ]),
        explain: 'Each letter of t uses up one matching letter of s.',
        key: i < 2,
      });
    }
    steps.push({
      at: 'end of t',
      context: `Counts: ${view(cnt).join(' ')}.`,
      before: pic('t', t.length, cnt),
      after: [...pic('t', t.length, cnt), note('All counts are 0: **true**.')],
      afterContext: 'Every count is back to 0, so the answer is true.',
      options: options({ text: 'Return true: every count is 0.', result: res(cnt, 'true') }, [
        { text: 'Return false.', result: res(cnt, 'false') },
        { text: 'Check that the counts are sorted.', result: res(cnt, 'sorted?') },
        { text: 'Recount s to be sure.', result: res(cnt) + ' (recount)' },
      ]),
      explain: 'Same length and nothing went below zero means every letter matched.',
      key: false,
    });
    return { steps, result: true };
  },
  solve: ({ s, t }) => [...s].sort().join('') === [...t].sort().join(''),
  hint: 'One word adds, the other takes away.',
  java: `boolean isAnagram(String s, String t) {
    if (s.length() != t.length()) return false;
    int[] count = new int[26];
    for (char c : s.toCharArray()) count[c - 'a']++;
    for (char c : t.toCharArray()) {
        if (--count[c - 'a'] < 0) return false;
    }
    return true;
}`,
  bug: {
    code: `boolean isAnagram(String s, String t) {
    int[] count = new int[26];
    for (char c : s.toCharArray()) count[c - 'a']++;
    for (char c : t.toCharArray()) {
        if (--count[c - 'a'] < 0) return false;
    }
    return true;
}`,
    question: 'Which input does this get wrong?',
    correct: 's = "ab", t = "a" returns true: there is no length check, so a shorter t never goes below zero.',
    wrong: ['s = "ab", t = "ba" returns false.', 's = "a", t = "b" returns true.', 'It throws on equal words.'],
    explain: 'Without the length check, leftover counts in s go unnoticed. Check lengths first.',
  },
  why: {
    question: 'With equal lengths, why is "no count goes below zero" enough?',
    correct: 'If t never takes more of a letter than s has, and both have the same total, every count must end at zero.',
    wrong: ['Because letters are sorted.', 'It is not enough; you must also check every count at the end.', 'Because t is always shorter.'],
    explain: 'Equal totals plus no negatives leave no room for a positive count.',
  },
  pseudo: {
    decisions: [
      { label: 'different lengths mean false', any: [/(length|size).{0,40}(differ|different|not equal|!=|unequal)|(differ|different).{0,30}(length|size)/] },
      { label: 'count letters of one word up', any: [/(count|tally|frequenc|map).{0,80}(up|increment|\+\+|add|increase)|(increment|\+\+|add one)/] },
      { label: 'count letters of the other word down', any: [/(down|decrement|--|subtract|decrease|minus|take away|reduce)/] },
      { label: 'a negative count (or a non-zero count) means false', any: [/(negative|below zero|< ?0|non-?zero|not zero|!= ?0).{0,40}(false)|false.{0,40}(negative|below zero|non-?zero)/] },
    ],
  },
  javaCheck: {
    must: [must(/length\s*\(\s*\)\s*!=|length\s*\(\s*\)\s*==/, 'Compare the lengths first.')],
    custom(c) {
      const sortShape = /Arrays\s*\.\s*sort/.test(c) && /Arrays\s*\.\s*equals|\.equals\s*\(/.test(c);
      if (sortShape) return null;
      if (!/(\+\+|\+=\s*1)/.test(c) || !/(--|-=\s*1)/.test(c)) return 'Count letters of s up and letters of t down (or sort both and compare).';
      if (!/<\s*0|!=\s*0|>\s*0/.test(c)) return 'Fail when a count goes below zero (or is non-zero at the end).';
      return null;
    },
  },
};

// ---------------------------------------------------------------- Two sum

export const twoSum: Problem<{ nums: number[]; target: number }, string> = {
  id: 'two-sum',
  pattern: 'hashing',
  title: 'Two sum',
  level: 'Easy',
  summary: 'Look up target - value before storing the value.',
  takeaway: 'For each value, look up target - value among EARLIER values first; only then store value -> index. Storing first lets a value pair with itself.',
  defaultInput: '[5, 1, 7, 3] ; 10',
  secondInput: '[4, 6, 2] ; 8',
  custom: true,
  inputHint: 'numbers ; target. 2 to 8 numbers. Example: [8, 3, 6, 1] ; 9',
  parse(t) {
    const p = splitParts(t, 2, '[numbers] ; target  (for example [8, 3, 6, 1] ; 9)');
    if (!p.ok) return p;
    const nums = parseIntList(p.value[0], { minLen: 2, maxLen: 8, min: -99, max: 99 });
    if (!nums.ok) return nums;
    const target = parseInt1(p.value[1], 'target', -198, 198);
    if (!target.ok) return target;
    return { ok: true, value: { nums: nums.value, target: target.value } };
  },
  trace({ nums, target }) {
    const map = new Map<number, number>();
    const steps: Step[] = [];
    const view = (m: Map<number, number>) => [...m].map(([k, v]) => `${k}->${v}`);
    const res = (m: Map<number, number>, ret?: string) => `map {${view(m).join(', ')}}${ret ? ` | returns ${ret}` : ''}`;
    const pic = (i: number, m: Map<number, number>, mark: Record<number, 'g' | 'y'> = {}) => [scanPic(nums, i, mark), chips('value -> index (earlier values)', view(m)), note(`target **${target}**`)];
    for (let i = 0; i < nums.length; i++) {
      const x = nums[i];
      const need = target - x;
      const before = new Map(map);
      if (map.has(need)) {
        const j = map.get(need)!;
        steps.push({
          at: `i = ${i} (value ${x})`,
          context: `Map of earlier values: {${view(before).join(', ')}}.`,
          before: pic(i, before),
          after: [...pic(i, before, { [j]: 'y', [i]: 'g' }), note(`${need} + ${x} = ${target}: **[${j}, ${i}]**`)],
          afterContext: `${need} is stored at index ${j}: answer [${j}, ${i}].`,
          options: options({ text: `Look up ${target} - ${x} = ${need}: found at index ${j}. Return [${j}, ${i}].`, result: res(before, `[${j}, ${i}]`) }, [
            { text: `Store ${x} -> ${i} first, then look up ${need}.`, result: res(new Map([...before, [x, i]]), need === x ? `[${i}, ${i}]` : `[${j}, ${i}]`) + ' (stored)' },
            { text: `Look up ${x} itself: ${before.has(x) ? 'found' : 'not found'}; store it.`, result: res(new Map([...before, [x, i]])) },
            { text: `Return [${i}, ${j}] reversed.`, result: res(before, `[${i}, ${j}]`) },
          ]),
          explain: `${need} is an earlier value and ${need} + ${x} = ${target}. Because the lookup ran before storing ${x}, it cannot be ${x} pairing with itself.`,
          key: true,
        });
        return { steps, result: `[${j}, ${i}]` };
      }
      if (!map.has(x)) map.set(x, i);
      const self = need === x;
      steps.push({
        at: `i = ${i} (value ${x})`,
        context: `Map of earlier values: {${view(before).join(', ')}}.`,
        before: pic(i, before),
        after: pic(i + 1, map),
        afterContext: `${need} was not stored, so ${x} -> ${i} is stored now.`,
        options: options({ text: `Look up ${target} - ${x} = ${need}: not there. Store ${x} -> ${i}.`, result: res(map) }, [
          { text: `Store ${x} -> ${i}, then look up ${need}: ${self ? `found, return [${i}, ${i}]` : 'not there'}.`, result: self ? res(map, `[${i}, ${i}]`) : res(map) + ' (store first)' },
          { text: `Skip ${x}: it is not half of ${target}.`, result: res(before) + ' (skipped)' },
          { text: `Look up ${x}: not there; store ${need} -> ${i}.`, result: res(new Map([...before, [need, i]])) },
        ]),
        explain: self
          ? `${x} + ${x} = ${target}, but there is only one ${x} so far. Looking up before storing keeps ${x} from pairing with itself.`
          : `No earlier value adds up with ${x}. Store it so a later value can find it.`,
        key: self || before.size > 0,
      });
    }
    steps.push({
      at: 'end of the array',
      context: `Map: {${view(map).join(', ')}}.`,
      before: pic(nums.length, map),
      after: [...pic(nums.length, map), note('No pair adds up: throw IllegalArgumentException.')],
      afterContext: 'No pair was found.',
      options: options({ text: 'No pair: throw IllegalArgumentException.', result: res(map, 'throws') }, [
        { text: 'Return [0, 0].', result: res(map, '[0, 0]') },
        { text: 'Return the last two indices.', result: res(map, `[${nums.length - 2}, ${nums.length - 1}]`) },
        { text: 'Start over with the map cleared.', result: res(new Map()) },
      ]),
      explain: 'Every value looked for its partner among all earlier values, so no pair exists.',
      key: false,
    });
    return { steps, result: 'none' };
  },
  solve({ nums, target }) {
    for (let i = 1; i < nums.length; i++) for (let j = 0; j < i; j++) if (nums[i] + nums[j] === target) return `[${j}, ${i}]`;
    return 'none';
  },
  hint: 'Which values can the current one pair with: earlier ones, or itself too?',
  java: `int[] twoSum(int[] nums, int target) {
    Map<Integer, Integer> seen = new HashMap<>();   // value -> index
    for (int i = 0; i < nums.length; i++) {
        Integer j = seen.get(target - nums[i]);     // look up first
        if (j != null) return new int[]{j, i};
        seen.put(nums[i], i);                        // then store
    }
    throw new IllegalArgumentException("no pair");
}`,
  bug: {
    code: `for (int i = 0; i < nums.length; i++) {
    seen.put(nums[i], i);
    Integer j = seen.get(target - nums[i]);
    if (j != null) return new int[]{j, i};
}`,
    question: 'On [5, 1, 7, 3] with target 10, what does this return?',
    correct: '[0, 0]: 5 is stored first, then 10 - 5 = 5 finds itself.',
    wrong: ['[2, 3], which is right.', 'It throws: no pair exists.', '[1, 2].'],
    explain: 'Look up target - value before storing the value, so only earlier values can match.',
  },
  why: {
    question: 'Why store the value only after the lookup?',
    correct: 'So the lookup sees only earlier values; otherwise a value can pair with itself.',
    wrong: ['It is faster to look up first.', 'HashMap.put fails on duplicate keys.', 'To keep the smaller index first.'],
    explain: 'With target 10 and value 5, storing first makes 10 - 5 = 5 match the same index.',
  },
  pseudo: {
    decisions: [
      { label: 'keep a map from value to index', any: [/(map|dictionary|hash|table).{0,60}(index|position)|value.{0,20}(->|to|maps to).{0,20}index/] },
      { label: 'look up target - value first', any: [/(target ?- ?(value|x|num|nums\[i\]|current)|complement|partner|difference|needed|what is missing)/] },
      { label: 'found means return the two indices', any: [/(found|exists|present|contains|in the map).{0,60}(return|answer)/] },
      { label: 'store the value only after the lookup', any: [/(then|after|afterwards|otherwise|else|only after|if not).{0,60}(store|put|add|insert|save|record)/] },
    ],
    reject: [{ re: /(store|put|add|insert)[^.]{0,30}(first|before)[^.]{0,30}(look|check|search)/, msg: 'Storing before looking up lets a value pair with itself. Look up first.' }],
  },
  javaCheck: {
    must: [must(/Map\s*<|HashMap/, 'Use a map from value to index.'), must(/target\s*-\s*\w+/, 'Look up target - value.')],
    custom(c) {
      const v = /(\w+)\s*=\s*target\s*-\s*[\w[\]]+\s*;/.exec(c)?.[1];
      const look = v ? new RegExp(`\\.\\s*(containsKey|get|getOrDefault)\\s*\\(\\s*(target\\s*-|${v}\\b)`) : /\.\s*(containsKey|get|getOrDefault)\s*\(\s*target\s*-/;
      const iLook = c.search(look);
      const iPut = c.search(/\.\s*(put|putIfAbsent)\s*\(/);
      if (iLook < 0) return 'Look up target - value in the map (containsKey or get).';
      if (iPut < 0) return 'Store value -> index in the map.';
      if (iPut < iLook) return 'Store comes before the lookup, so a value can pair with itself (target 10, value 5). Look up first, then store.';
      return null;
    },
  },
};

// ---------------------------------------------------------------- Group anagrams

const keyOf = (w: string) => [...w].sort().join('');

export const groupAnagrams: Problem<string[], string[][]> = {
  id: 'group-anagrams',
  pattern: 'hashing',
  title: 'Group anagrams',
  level: 'Medium',
  summary: 'Same letters, same key, same bucket.',
  takeaway: 'Turn each word into a key that ignores letter order (its sorted letters or a 26-count). Words with equal keys share a bucket.',
  defaultInput: 'rats star arc tars car',
  secondInput: 'dog god cat',
  custom: true,
  inputHint: '2 to 6 lowercase words separated by spaces. Example: lemon melon peach',
  parse(t) {
    const ws = t.trim().split(/[\s,]+/).filter(Boolean);
    if (ws.length < 2 || ws.length > 6) return { ok: false, error: 'Use 2 to 6 words.' };
    if (!ws.every((w) => /^[a-z]{1,8}$/.test(w))) return { ok: false, error: 'Words are 1 to 8 lowercase letters.' };
    return { ok: true, value: ws };
  },
  trace(words) {
    const groups = new Map<string, string[]>();
    const steps: Step[] = [];
    const clone = (g: Map<string, string[]>) => new Map([...g].map(([a, b]) => [a, [...b]]));
    const res = (g: Map<string, string[]>) => `buckets ${[...g].map(([k, v]) => `${k}:[${v.join(',')}]`).join(' ') || '(none)'}`;
    const pic = (i: number, g: Map<string, string[]>) => [scanPic(words, i), table(['key', 'words'], [...g].map(([k, v]) => [k, v.join(', ')]), 'buckets')];
    const put = (g: Map<string, string[]>, k: string, w: string) => {
      const m = clone(g);
      m.set(k, [...(m.get(k) ?? []), w]);
      return m;
    };
    words.forEach((w, i) => {
      const k = keyOf(w);
      const before = clone(groups);
      const after = put(before, k, w);
      steps.push({
        at: `i = ${i} ("${w}")`,
        context: `${before.size} bucket${before.size === 1 ? '' : 's'} so far.`,
        before: pic(i, before),
        after: pic(i + 1, after),
        afterContext: `"${w}" went into bucket ${k}.`,
        options: options({ text: `Key "${k}" (sorted letters): ${before.has(k) ? 'add to that bucket' : 'start a new bucket'}.`, result: res(after) }, [
          { text: `Key "${w}" (the word itself).`, result: res(put(before, w, w)) },
          { text: `Key "${w[0]}" (first letter).`, result: res(put(before, w[0], w)) },
          { text: `Key "${w.length}" (length).`, result: res(put(before, String(w.length), w)) },
        ]),
        explain: `Sorting "${w}" gives "${k}". Every anagram of "${w}" sorts to the same key.`,
        key: true,
      });
      groups.set(k, [...(groups.get(k) ?? []), w]);
    });
    return { steps, result: [...groups.values()] };
  },
  solve(words) {
    const out: string[][] = [];
    const same = (a: string, b: string) => {
      if (a.length !== b.length) return false;
      const c: Record<string, number> = {};
      for (const ch of a) c[ch] = (c[ch] ?? 0) + 1;
      for (const ch of b) {
        if (!c[ch]) return false;
        c[ch]--;
      }
      return true;
    };
    for (const w of words) {
      const g = out.find((grp) => same(grp[0], w));
      if (g) g.push(w);
      else out.push([w]);
    }
    return out;
  },
  hint: 'What stays the same when you rearrange the letters?',
  java: `List<List<String>> groupAnagrams(String[] words) {
    Map<String, List<String>> buckets = new HashMap<>();
    for (String w : words) {
        char[] letters = w.toCharArray();
        Arrays.sort(letters);
        String key = new String(letters);
        buckets.computeIfAbsent(key, k -> new ArrayList<>()).add(w);
    }
    return new ArrayList<>(buckets.values());
}`,
  bug: {
    code: `for (String w : words) {
    char[] letters = w.toCharArray();
    Arrays.sort(letters);
    String key = letters.toString();
    buckets.computeIfAbsent(key, k -> new ArrayList<>()).add(w);
}`,
    question: 'Why does every word land in its own bucket?',
    correct: 'char[].toString() gives the array identity like "[C@1b6d", not its letters, so no two keys match.',
    wrong: ['Arrays.sort does not sort chars.', 'computeIfAbsent always makes a new list.', 'The words have different lengths.'],
    explain: 'Build the key with new String(letters) (or String.valueOf(letters)).',
  },
  why: {
    question: 'Why sort the letters to make the key?',
    correct: 'Anagrams differ only in letter order; sorting removes the order, so they get the same key.',
    wrong: ['Sorted keys make the map sorted.', 'It is required by HashMap.', 'To find the longest word.'],
    explain: '"rats", "star" and "tars" all sort to "arst".',
  },
  pseudo: {
    decisions: [
      { label: 'build a key that ignores letter order', any: [/(sort|sorted|count|frequency|signature|canonical).{0,40}(letter|char|key)|(key).{0,40}(sort|count|frequency)/] },
      { label: 'put each word in the bucket for its key', any: [/(map|bucket|group|dictionary).{0,60}(key|add|append|put)|(add|append|put).{0,40}(bucket|group|list|map)/] },
      { label: 'return the buckets', any: [/(return|output|answer|result).{0,40}(bucket|group|values|lists)/] },
    ],
  },
  javaCheck: {
    must: [must(/Map\s*<|HashMap/, 'Group words in a map from key to list.')],
    mustNot: [must(/\w+\s*\.\s*toString\s*\(\s*\)/, 'A char[] has no useful toString: build the key with new String(chars) or String.valueOf(chars).')],
    custom(c) {
      const sorted = /Arrays\s*\.\s*sort/.test(c) && /new\s+String\s*\(|String\s*\.\s*valueOf\s*\(/.test(c);
      const counts = /new\s+int\s*\[\s*26\s*\]/.test(c);
      if (!sorted && !counts) return 'Make an order-free key: sorted letters (Arrays.sort + new String) or a 26-letter count.';
      return null;
    },
  },
};

// ---------------------------------------------------------------- Product except self (no division)

export const productExceptSelf: Problem<number[], number[]> = {
  id: 'product-except-self',
  pattern: 'hashing',
  title: 'Product except self',
  level: 'Medium',
  summary: 'Prefix times suffix; no division.',
  takeaway: 'Pass 1 writes the product of everything left of i. Pass 2 multiplies in everything right of i. Division breaks on a zero and is not allowed.',
  defaultInput: '[3, 2, 5, 4]',
  secondInput: '[2, 0, 3]',
  custom: true,
  inputHint: '2 to 6 whole numbers from -9 to 9 (zeros are fine). Example: [1, 4, 0, 2]',
  parse: (t) => parseIntList(t, { minLen: 2, maxLen: 6, min: -9, max: 9 }),
  trace(v) {
    const n = v.length;
    const ans: (number | string)[] = Array(n).fill('?');
    const steps: Step[] = [];
    const res = (a: (number | string)[], run: number, name: string) => `ans ${a.join(' ')} | ${name} ${run}`;
    const pic = (i: number, a: (number | string)[], run: number, name: string) => [
      scanPic(v, i),
      arr(a, { label: 'ans', tones: tones(n, { [i]: 'w' }) }),
      note(`${name === 'prefix' ? 'pass 1, left to right' : 'pass 2, right to left'} · running **${name} = ${run}**`),
    ];
    const total = v.reduce((x, y) => x * y, 1);
    let pre = 1;
    for (let i = 0; i < n; i++) {
      const b = [...ans];
      const a = [...ans];
      a[i] = pre;
      const np = pre * v[i];
      const w1 = [...ans];
      w1[i] = np;
      const w2 = [...ans];
      w2[i] = v[i] !== 0 ? total / v[i] : 'div by 0';
      steps.push({
        at: `pass 1 (left to right), i = ${i} (value ${v[i]})`,
        context: `prefix = ${pre} (product of everything left of i).`,
        before: pic(i, b, pre, 'prefix'),
        after: pic(i, a, np, 'prefix'),
        afterContext: `ans[${i}] = ${pre}; prefix is now ${np}.`,
        options: options({ text: `ans[${i}] = prefix (${pre}), then prefix = ${pre} × ${v[i]} = ${np}.`, result: res(a, np, 'prefix') }, [
          { text: `prefix = ${pre} × ${v[i]} first, then ans[${i}] = ${np}.`, result: res(w1, np, 'prefix') + (np === pre ? ' (first)' : '') },
          { text: `ans[${i}] = total / ${v[i]} = ${w2[i]}.`, result: res(w2, pre, 'prefix') + ' (divide)' },
          { text: `ans[${i}] = ${v[i]}, prefix stays ${pre}.`, result: res(ans.map((x, k) => (k === i ? v[i] : x)), pre, 'prefix') + ' (copy)' },
        ]),
        explain: `ans[${i}] needs only the values left of i, which is exactly prefix. Multiply ${v[i]} in afterwards for the next index.`,
        key: i > 0,
      });
      ans[i] = pre;
      pre = np;
    }
    let suf = 1;
    for (let i = n - 1; i >= 0; i--) {
      const b = [...ans];
      const a = [...ans];
      a[i] = (ans[i] as number) * suf;
      const ns = suf * v[i];
      const w1 = [...ans];
      w1[i] = (ans[i] as number) * ns;
      const w2 = [...ans];
      w2[i] = suf;
      steps.push({
        at: `pass 2 (right to left), i = ${i} (value ${v[i]})`,
        context: `suffix = ${suf} (product of everything right of i); ans[${i}] holds ${ans[i]}.`,
        before: pic(i, b, suf, 'suffix'),
        after: pic(i, a, ns, 'suffix'),
        afterContext: `ans[${i}] = ${a[i]}; suffix is now ${ns}.`,
        options: options({ text: `ans[${i}] = ${ans[i]} × suffix ${suf} = ${a[i]}, then suffix = ${ns}.`, result: res(a, ns, 'suffix') }, [
          { text: `suffix = ${suf} × ${v[i]} first, then ans[${i}] = ${ans[i]} × ${ns} = ${w1[i]}.`, result: res(w1, ns, 'suffix') + ' (first)' },
          { text: `ans[${i}] = suffix (${suf}), dropping the prefix.`, result: res(w2, ns, 'suffix') + ' (replace)' },
          { text: `Leave ans[${i}]; suffix = ${ns}.`, result: res(b, ns, 'suffix') + ' (leave)' },
        ]),
        explain: `ans[${i}] already has the left product. Multiplying by suffix adds the right side, and ${v[i]} itself is left out.`,
        key: i < n - 1,
      });
      ans[i] = a[i];
      suf = ns;
    }
    return { steps, result: ans as number[] };
  },
  solve: (v) => v.map((_, i) => v.reduce((p, x, j) => (j === i ? p : p * x), 1)),
  hint: 'Everything left of i, times everything right of i.',
  java: `int[] productExceptSelf(int[] nums) {
    int n = nums.length;
    int[] ans = new int[n];
    int prefix = 1;
    for (int i = 0; i < n; i++) { ans[i] = prefix; prefix *= nums[i]; }
    int suffix = 1;
    for (int i = n - 1; i >= 0; i--) { ans[i] *= suffix; suffix *= nums[i]; }
    return ans;
}`,
  bug: {
    code: `int total = 1;
for (int x : nums) total *= x;
for (int i = 0; i < n; i++) ans[i] = total / nums[i];`,
    question: 'What happens on [2, 0, 3]?',
    correct: 'It divides by zero at index 1 (where the answer should be 6). Division is not allowed; use prefix and suffix products.',
    wrong: ['It returns [0, 6, 0], which is right.', 'It returns [0, 0, 0].', 'It overflows.'],
    explain: 'total is 0, and total / nums[1] divides by zero. Prefix × suffix never divides.',
  },
  why: {
    question: 'Why write ans[i] before multiplying nums[i] into prefix?',
    correct: 'ans[i] must exclude nums[i]; at that moment prefix holds only the values left of i.',
    wrong: ['To avoid overflow.', 'The order does not matter.', 'So the second pass can divide it out.'],
    explain: 'Multiplying first would include nums[i] in its own answer.',
  },
  pseudo: {
    decisions: [
      { label: 'a left pass with a running prefix product', any: [/(prefix|left).{0,60}(product|multipl|running)|(product|multipl).{0,60}(prefix|left)/] },
      { label: 'a right pass with a running suffix product', any: [/(suffix|right).{0,60}(product|multipl|running)|(product|multipl).{0,60}(suffix|right)/] },
      { label: 'write the answer before multiplying in the current value', any: [/(before|then|after).{0,60}(multiply|update|times)|(write|set|store|assign).{0,40}(ans|answer|output).{0,60}(then|before)/] },
    ],
    reject: [{ re: /(divide|division|divid|\/ ?nums|total ?\/|\/ ?x\b)/, msg: 'Division is not allowed (and breaks on a zero). Use prefix and suffix products.' }],
  },
  javaCheck: {
    must: [must(/\*=|\*\s*\w+/, 'Multiply running products.'), must(/--|-=\s*1/, 'Walk back from the right for the suffix pass.')],
    mustNot: [must(/\/(?![/*])/, 'Division is not allowed (and breaks on a zero). Use prefix and suffix products.')],
  },
};

// ---------------------------------------------------------------- Longest consecutive sequence

const runFrom = (set: Set<number>, x: number, dir = 1) => {
  let k = 0;
  while (set.has(x + dir * k)) k++;
  return k;
};

export const longestConsecutive: Problem<number[], number> = {
  id: 'longest-consecutive',
  pattern: 'hashing',
  title: 'Longest consecutive sequence',
  level: 'Medium',
  summary: 'Start a walk only where num - 1 is missing.',
  takeaway: 'Put every value in a set. Only a value whose num - 1 is missing starts a run; walk num + 1, num + 2... from there.',
  defaultInput: '[8, 2, 9, 3, 1, 15]',
  secondInput: '[5, 4, 7]',
  custom: true,
  inputHint: '1 to 8 whole numbers (repeats allowed). Example: [20, 4, 21, 3, 5]',
  parse: (t) => parseIntList(t, { minLen: 1, maxLen: 8, min: -99, max: 99 }),
  trace(v) {
    const set = new Set(v);
    const order = [...new Set(v)];
    let best = 0;
    const steps: Step[] = [];
    const res = (b: number, walk?: string) => `best ${b}${walk ? ` | walked ${walk}` : ''}`;
    const pic = (x: number, b: number, run: number[] = []) => [
      arr(v, { pointers: [{ i: v.indexOf(x), label: 'num' }], tones: tones(v.length, Object.fromEntries(v.map((y, k) => [k, run.includes(y) ? 'g' : y === x ? 'w' : '.']))) }),
      chips('set', [...set].sort((a, b) => a - b)),
      note(`best so far: **${b}**`),
    ];
    for (const x of order) {
      const b = best;
      if (set.has(x - 1)) {
        steps.push({
          at: `num = ${x}`,
          context: `best so far ${b}. The set holds every value.`,
          before: pic(x, b),
          after: [...pic(x, b), note(`${x - 1} is in the set, so ${x} is inside some run: skip.`)],
          afterContext: `${x} is skipped; best stays ${b}.`,
          options: options({ text: `${x - 1} is in the set: skip ${x}, it is not a run start.`, result: res(b) }, [
            { text: `Start a walk from ${x}.`, result: res(Math.max(b, runFrom(set, x)), `from ${x}`) },
            { text: `Walk down from ${x} to find the start.`, result: res(b, `down from ${x}`) },
            { text: `Remove ${x} from the set.`, result: res(b) + ` (removed ${x})` },
          ]),
          explain: `${x - 1} exists, so the run containing ${x} starts earlier. Walking from ${x} would repeat work.`,
          key: true,
        });
        continue;
      }
      const len = runFrom(set, x);
      const run = Array.from({ length: len }, (_, k) => x + k);
      best = Math.max(best, len);
      steps.push({
        at: `num = ${x}`,
        context: `best so far ${b}. The set holds every value.`,
        before: pic(x, b),
        after: pic(x, best, run),
        afterContext: `Run ${run.join(', ')} has length ${len}. best is ${best}.`,
        options: options({ text: `${x - 1} is missing: walk ${run.join(' -> ')}, length ${len}.`, result: res(best, run.join(',')) }, [
          { text: `Skip ${x}: a run starts at its smallest neighbour.`, result: res(b) },
          len > 1
            ? { text: `Count only ${x}: length 1.`, result: res(Math.max(b, 1), String(x)) }
            : { text: `Walk ${x} -> ${x + 1}: length 2.`, result: res(Math.max(b, 2), `${x},${x + 1}`) },
          { text: `Walk down from ${x}: length ${runFrom(set, x, -1)}.`, result: res(b, `down ${x}`) },
        ]),
        explain: `Nothing comes right before ${x}, so a run starts here. Each value is walked at most once in total.`,
        key: true,
      });
    }
    return { steps, result: best };
  },
  solve(v) {
    const s = [...new Set(v)].sort((a, b) => a - b);
    let best = 0;
    let cur = 0;
    s.forEach((x, i) => {
      cur = i > 0 && s[i - 1] === x - 1 ? cur + 1 : 1;
      best = Math.max(best, cur);
    });
    return best;
  },
  hint: 'Where can a run begin?',
  java: `int longestConsecutive(int[] nums) {
    Set<Integer> set = new HashSet<>();
    for (int x : nums) set.add(x);
    int best = 0;
    for (int x : set) {
        if (!set.contains(x - 1)) {            // x starts a run
            int len = 1;
            while (set.contains(x + len)) len++;
            best = Math.max(best, len);
        }
    }
    return best;
}`,
  bug: {
    code: `for (int x : set) {
    int len = 1;
    while (set.contains(x + len)) len++;
    best = Math.max(best, len);
}`,
    question: 'The answer is right. What is wrong?',
    correct: 'Every value walks its run, so a run of length n is walked n times: O(n²) in the worst case.',
    wrong: ['It misses runs that start at 0.', 'It counts duplicates twice.', 'It returns 0 for one value.'],
    explain: 'Walk only from a value whose num - 1 is missing; then each value is visited once.',
  },
  why: {
    question: 'Why start a walk only where num - 1 is missing?',
    correct: 'Only the smallest value of a run has no left neighbour, so each run is walked exactly once.',
    wrong: ['Negative numbers break otherwise.', 'The set is sorted, so the first value starts.', 'To skip duplicates.'],
    explain: 'That keeps the whole thing O(n).',
  },
  pseudo: {
    decisions: [
      { label: 'put every value in a set', any: [/(set|hash)/] },
      { label: 'start only where num - 1 is missing', any: [/(num|x|value|n)\s*-\s*1.{0,40}(missing|not|absent|isn|doesn)|(no|without|missing).{0,30}(left|previous|smaller) neighbou?r|(not|n't).{0,30}(num|x|value|n)\s*-\s*1/] },
      { label: 'walk up while num + 1 exists', any: [/(\+ ?1|next|up|forward|consecutive).{0,60}(while|exists|in the set|count)|(while|keep).{0,60}(\+ ?1|next)/] },
      { label: 'keep the best length', any: [/(best|max|longest|largest)/] },
    ],
    reject: [{ re: /\bsort/, msg: 'Sorting is O(n log n). The set lets each run start where num - 1 is missing.' }],
  },
  javaCheck: {
    must: [must(/Set\s*<|HashSet/, 'Put the values in a set.')],
    mustNot: [must(/Arrays\s*\.\s*sort|\.sort\s*\(/, 'Sorting is O(n log n); start a walk only where num - 1 is missing.')],
    custom(c) {
      if (!/!\s*\w+\s*\.\s*contains\s*\(\s*\w+\s*-\s*1\s*\)/.test(c) && !/contains\s*\(\s*\w+\s*-\s*1\s*\)\s*\)\s*continue/.test(c)) return 'Start a walk only where num - 1 is missing: if (!set.contains(x - 1)).';
      if (!/contains\s*\(\s*\w+\s*\+\s*\w+\s*\)|contains\s*\(\s*\+\+\s*\w+/.test(c)) return 'Walk up while the next value is in the set.';
      return null;
    },
  },
};

// ---------------------------------------------------------------- Top k frequent

export const topKFrequent: Problem<{ nums: number[]; k: number }, number[]> = {
  id: 'top-k-frequent',
  pattern: 'hashing',
  title: 'Top k frequent',
  level: 'Medium',
  summary: 'Count, then bucket by count.',
  takeaway: 'Count each value, drop values into a bucket per count, then read buckets from the highest count down until k values are taken.',
  defaultInput: '[7, 3, 7, 5, 3, 7, 2] ; 2',
  secondInput: '[4, 4, 9] ; 1',
  custom: true,
  inputHint: 'numbers ; k, up to 9 numbers. The k-th and (k+1)-th counts must differ so the answer is unique. Example: [1, 6, 6, 2, 6, 1] ; 2',
  parse(t) {
    const p = splitParts(t, 2, '[numbers] ; k');
    if (!p.ok) return p;
    const nums = parseIntList(p.value[0], { minLen: 1, maxLen: 9, min: -99, max: 99 });
    if (!nums.ok) return nums;
    const distinct = new Set(nums.value).size;
    const k = parseInt1(p.value[1], 'k', 1, distinct);
    if (!k.ok) return k;
    const counts = [...new Set(nums.value)].map((x) => nums.value.filter((y) => y === x).length).sort((a, b) => b - a);
    if (k.value < counts.length && counts[k.value - 1] === counts[k.value]) return { ok: false, error: 'Two values tie for the last place, so the answer is not unique. Change k or the numbers.' };
    return { ok: true, value: { nums: nums.value, k: k.value } };
  },
  trace({ nums, k }) {
    const count = new Map<number, number>();
    for (const x of nums) count.set(x, (count.get(x) ?? 0) + 1);
    const buckets: number[][] = Array.from({ length: nums.length + 1 }, () => []);
    for (const [x, c] of count) buckets[c].push(x);
    const steps: Step[] = [];
    const out: number[] = [];
    const rows = buckets.map((b, c) => [String(c), b.join(', ')]).filter((r, c) => c > 0 && r[1] !== '');
    const res = (o: number[], at: number) => `taken [${o.join(', ')}] | next bucket ${at}`;
    const pic = (c: number, o: number[]) => [
      chips('counts', [...count].map(([x, n]) => `${x}:${n}`)),
      table(['count', 'values'], rows, 'buckets', tones(rows.length, Object.fromEntries(rows.map((r, j) => [j, Number(r[0]) === c ? 'w' : Number(r[0]) > c ? 'g' : 'm'])))),
      chips('taken', o),
    ];
    const lowest = buckets.findIndex((b, j) => j > 0 && b.length > 0);
    for (let c = nums.length; c >= 1 && out.length < k; c--) {
      if (buckets[c].length === 0) continue;
      const before = [...out];
      const take = buckets[c].slice(0, k - out.length);
      const after = [...out, ...take];
      steps.push({
        at: `bucket count = ${c}`,
        context: `Need ${k - before.length} more value${k - before.length === 1 ? '' : 's'}. Taken so far: [${before.join(', ')}].`,
        before: pic(c, before),
        after: pic(c - 1, after),
        afterContext: `Taken: [${after.join(', ')}].`,
        options: options({ text: `Take ${take.join(', ')} from bucket ${c}${after.length === k ? ', then stop: k values taken' : ''}.`, result: res(after, after.length === k ? 0 : c - 1) }, [
          ...(lowest !== c ? [{ text: `Take ${buckets[lowest].join(', ')} from bucket ${lowest} (smallest count first).`, result: res([...before, ...buckets[lowest].slice(0, k - before.length)], lowest + 1) }] : []),
          { text: `Skip bucket ${c}.`, result: res(before, c - 1) },
          { text: 'Stop: enough values taken.', result: res(before, 0) },
          { text: `Take the ${k} largest values instead.`, result: res([...new Set(nums)].sort((a, b) => b - a).slice(0, k), 0) + ' (by value)' },
        ]),
        explain: `Bucket ${c} holds the values seen ${c} times, the most frequent ones left. Reading from the top gives the most frequent first.`,
        key: true,
      });
      out.push(...take);
    }
    return { steps, result: [...out].sort((a, b) => a - b) };
  },
  solve({ nums, k }) {
    const c = new Map<number, number>();
    for (const x of nums) c.set(x, (c.get(x) ?? 0) + 1);
    return [...c]
      .sort((a, b) => b[1] - a[1])
      .slice(0, k)
      .map(([x]) => x)
      .sort((a, b) => a - b);
  },
  hint: 'A count can never be larger than the array length. Use that as an index.',
  java: `int[] topKFrequent(int[] nums, int k) {
    Map<Integer, Integer> count = new HashMap<>();
    for (int x : nums) count.merge(x, 1, Integer::sum);
    List<Integer>[] buckets = new List[nums.length + 1];
    for (var e : count.entrySet()) {
        int c = e.getValue();
        if (buckets[c] == null) buckets[c] = new ArrayList<>();
        buckets[c].add(e.getKey());
    }
    int[] out = new int[k];
    int n = 0;
    for (int c = nums.length; c >= 1 && n < k; c--) {
        if (buckets[c] == null) continue;
        for (int x : buckets[c]) if (n < k) out[n++] = x;
    }
    return out;
}`,
  bug: {
    code: `for (int c = 1; c <= nums.length && n < k; c++) {
    if (buckets[c] == null) continue;
    for (int x : buckets[c]) if (n < k) out[n++] = x;
}`,
    question: 'What does this return?',
    correct: 'The k LEAST frequent values: it reads the buckets from count 1 upward.',
    wrong: ['The k most frequent values, which is right.', 'An empty array.', 'Every value.'],
    explain: 'Read buckets from the highest count down.',
  },
  why: {
    question: 'Why a bucket per count instead of sorting by count?',
    correct: 'Counts are at most n, so buckets indexed by count give the order in O(n) without sorting.',
    wrong: ['Sorting would lose the values.', 'Buckets remove duplicates.', 'HashMap cannot be sorted.'],
    explain: 'Bucket sort works because the key (a count) is a small integer.',
  },
  pseudo: {
    decisions: [
      { label: 'count how often each value appears', any: [/(count|frequenc|tally|how often|occurrence)/] },
      { label: 'group values by count (buckets) or keep a heap', any: [/(bucket|group by (count|frequency)|index by count|heap|priority)/] },
      { label: 'take from the highest count down until k', any: [/(highest|largest|most|top|descending|from the end|down).{0,60}(k|until|stop)|until.{0,30}k/] },
    ],
  },
  javaCheck: {
    must: [must(/Map\s*<|HashMap|int\s*\[\s*\]/, 'Count each value.')],
    custom(c) {
      const heap = /PriorityQueue/.test(c);
      const bucketsDown = /for\s*\(\s*int\s+\w+\s*=\s*\w+\s*\.\s*length\s*(-\s*1\s*)?;[^)]*--/.test(c);
      if (!heap && !bucketsDown) return 'Read buckets from the highest count down (or keep a heap of size k).';
      return null;
    },
  },
};

// ---------------------------------------------------------------- Encode and decode strings

export const encodeDecode: Problem<string[], string[]> = {
  id: 'encode-decode',
  pattern: 'hashing',
  title: 'Encode and decode strings',
  level: 'Medium',
  summary: 'Length, a marker, then the word.',
  takeaway: 'Write each word as length + "#" + word. To decode, read digits up to "#", then take exactly that many characters, even if they contain "#".',
  defaultInput: '["go", "4#x", ""]',
  secondInput: '["a#", "bc"]',
  custom: true,
  inputHint: 'A list of 1 to 4 short strings in double quotes. Example: ["hi", "", "#3"]',
  parse(t) {
    let v: unknown;
    try {
      v = JSON.parse(t);
    } catch {
      return { ok: false, error: 'Write the list like ["hi", "", "#3"].' };
    }
    if (!Array.isArray(v) || v.length < 1 || v.length > 4 || !v.every((x) => typeof x === 'string' && x.length <= 6)) {
      return { ok: false, error: 'Use 1 to 4 strings of at most 6 characters each.' };
    }
    return { ok: true, value: v as string[] };
  },
  trace(words) {
    const enc = words.map((w) => `${w.length}#${w}`).join('');
    const steps: Step[] = [];
    const out: string[] = [];
    const res = (o: string[], p: number) => `decoded [${o.map((w) => `"${w}"`).join(', ')}] | p = ${p}`;
    const pic = (p: number, o: string[], span?: [number, number]) => [
      arr([...enc], {
        label: 'encoded',
        pointers: p < enc.length ? [{ i: p, label: 'p' }] : [],
        tones: tones(enc.length, Object.fromEntries([...enc].map((_, k) => [k, span && k >= span[0] && k < span[1] ? 'g' : k < p ? 'm' : '.']))),
      }),
      chips('decoded', o.map((w) => `"${w}"`)),
    ];
    let p = 0;
    while (p < enc.length) {
      const hash = enc.indexOf('#', p);
      const len = Number(enc.slice(p, hash));
      const word = enc.slice(hash + 1, hash + 1 + len);
      const before = [...out];
      const np = hash + 1 + len;
      const nextHash = enc.indexOf('#', hash + 1);
      const splitWord = nextHash < 0 ? enc.slice(hash + 1) : enc.slice(hash + 1, nextHash);
      const oneDigit = Number(enc[p]);
      steps.push({
        at: `p = ${p}`,
        context: `Decoded so far: [${before.map((w) => `"${w}"`).join(', ')}].`,
        before: pic(p, before),
        after: pic(np, [...before, word], [hash + 1, np]),
        afterContext: `Took "${word}"; p moves to ${np}.`,
        options: options({ text: `Read length ${len} up to '#', take the next ${len} characters: "${word}".`, result: res([...before, word], np) }, [
          { text: `Take characters up to the next '#': "${splitWord}".`, result: res([...before, splitWord], nextHash < 0 ? enc.length : nextHash) + ' (split)' },
          { text: `Take ${len} characters starting at the '#': "${enc.slice(hash, hash + len)}".`, result: res([...before, enc.slice(hash, hash + len)], hash + len) + ' (at #)' },
          { text: `Take everything after the '#': "${enc.slice(hash + 1)}".`, result: res([...before, enc.slice(hash + 1)], enc.length) + ' (rest)' },
          { text: `Read only the first digit as the length (${oneDigit}).`, result: res([...before, enc.slice(p + 2, p + 2 + oneDigit)], p + 2 + oneDigit) + ' (one digit)' },
        ]),
        explain: `The length says how many characters belong to the word, so a '#' inside the word is just data.`,
        key: true,
      });
      out.push(word);
      p = np;
    }
    return { steps, result: out };
  },
  solve: (words) => [...words],
  hint: 'Can a word contain the marker itself?',
  java: `String encode(List<String> words) {
    StringBuilder sb = new StringBuilder();
    for (String w : words) sb.append(w.length()).append('#').append(w);
    return sb.toString();
}
List<String> decode(String s) {
    List<String> out = new ArrayList<>();
    int p = 0;
    while (p < s.length()) {
        int hash = s.indexOf('#', p);
        int len = Integer.parseInt(s.substring(p, hash));
        out.add(s.substring(hash + 1, hash + 1 + len));
        p = hash + 1 + len;
    }
    return out;
}`,
  bug: {
    code: `List<String> decode(String s) {
    List<String> out = new ArrayList<>();
    for (String part : s.split("#")) out.add(part.replaceAll("^[0-9]+", ""));
    return out;
}`,
    question: 'Why does ["4#x"] come back wrong?',
    correct: 'split("#") also cuts at the "#" inside the word, so "4#x" breaks into pieces.',
    wrong: ['split drops empty strings, which is the only problem.', 'replaceAll removes the x.', 'Nothing; it is correct.'],
    explain: 'Decode by length, not by searching for the marker.',
  },
  why: {
    question: 'Why put the length in front of each word?',
    correct: 'It tells the decoder exactly where the word ends, whatever characters it contains.',
    wrong: ['To sort the words.', 'To compress the string.', 'Because "#" cannot appear in words.'],
    explain: 'A marker alone is ambiguous when words can contain it. A length is not.',
  },
  pseudo: {
    decisions: [
      { label: 'encode as length, a marker, then the word', any: [/(length|size|count).{0,40}(#|marker|delimiter|separator|then the word)/] },
      { label: 'decode by reading the length up to the marker', any: [/(read|parse).{0,40}(length|digits|number)/] },
      { label: 'take exactly that many characters', any: [/(take|read|copy|substring).{0,40}(exactly|that many|length|n characters|len)/] },
    ],
    reject: [{ re: /\bsplit\b/, msg: 'Splitting on the marker breaks words that contain it. Decode by length.' }],
  },
  javaCheck: {
    must: [must(/length\s*\(\s*\)/, 'Write each word length.'), must(/indexOf\s*\(|charAt\s*\(/, 'Find the marker after the length.'), must(/substring\s*\(/, 'Take the word with substring.')],
    mustNot: [must(/\.\s*split\s*\(/, 'split cuts at markers inside words. Decode by length.')],
  },
};

// ---------------------------------------------------------------- Valid sudoku

type Board = string[][];

function parseBoard(t: string): Parsed<Board> {
  const rows = t.trim().split(/\s*[\n/]\s*/).map((r) => r.replace(/[\s,]/g, ''));
  if (rows.length !== 9 || rows.some((r) => r.length !== 9)) return { ok: false, error: 'Write 9 rows of 9 characters (digits 1-9 or a dot), separated by / or new lines.' };
  if (rows.some((r) => !/^[1-9.]{9}$/.test(r))) return { ok: false, error: 'Use digits 1-9 and dots only.' };
  const filled = rows.join('').replace(/\./g, '').length;
  if (filled > 14) return { ok: false, error: 'At most 14 filled cells, so the trace stays short.' };
  if (filled === 0) return { ok: false, error: 'Fill at least one cell.' };
  return { ok: true, value: rows.map((r) => [...r]) };
}

const boxOf = (r: number, c: number) => Math.floor(r / 3) * 3 + Math.floor(c / 3);

export const validSudoku: Problem<Board, boolean> = {
  id: 'valid-sudoku',
  pattern: 'hashing',
  title: 'Valid sudoku',
  level: 'Medium',
  summary: 'One set per row, column, and box.',
  takeaway: 'For each filled cell, check its row set, column set and box set (box = (r / 3) * 3 + c / 3). A repeat in any of them means false.',
  defaultInput: '5...7..../.3....5../3.......9/....2...4/8......../...3...6./.4....2../.....9.../.........',
  secondInput: '.6......./....4..../.......1./........./........./........./........./........./.........',
  custom: true,
  inputHint: '9 rows separated by /, each 9 characters of 1-9 or a dot, at most 14 filled cells.',
  parse: parseBoard,
  trace(b) {
    const rows = Array.from({ length: 9 }, () => new Set<string>());
    const cols = Array.from({ length: 9 }, () => new Set<string>());
    const boxes = Array.from({ length: 9 }, () => new Set<string>());
    const steps: Step[] = [];
    const sets = (r: number, c: number, x: number) => `row ${r}: {${[...rows[r]].join(', ')}} · column ${c}: {${[...cols[c]].join(', ')}} · box ${x}: {${[...boxes[x]].join(', ')}}`;
    const pic = (r: number, c: number, mark: [number, number][] = []) =>
      grid(
        b.map((row) => row.map((ch) => (ch === '.' ? '' : ch))),
        b.map((row, i) => row.map((ch, j) => (i === r && j === c ? 'w' : mark.some(([a, z]) => a === i && z === j) ? 'x' : ch === '.' ? 'm' : '.')).join(''))
      );
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        const d = b[r][c];
        if (d === '.') continue;
        const x = boxOf(r, c);
        const ctx = sets(r, c, x);
        const where = rows[r].has(d) ? `row ${r}` : cols[c].has(d) ? `column ${c}` : boxes[x].has(d) ? `box ${x}` : '';
        if (where) {
          const clash: [number, number][] = [];
          for (let i = 0; i < 9; i++)
            for (let j = 0; j < 9; j++)
              if ((i < r || (i === r && j < c)) && b[i][j] === d && (i === r || j === c || boxOf(i, j) === x)) clash.push([i, j]);
          steps.push({
            at: `cell (${r}, ${c}) = ${d} · box ${x}`,
            context: ctx + '.',
            before: [pic(r, c), note(ctx)],
            after: [pic(r, c, clash), note(`${d} is already in ${where}: **false**.`)],
            afterContext: `${d} repeats in ${where}, so the board is not valid.`,
            options: options({ text: `${d} is already in ${where}: return false.`, result: `${ctx} | returns false` }, [
              { text: `Add ${d} to row ${r}, column ${c} and box ${x}; keep going.`, result: `${ctx} | +${d}` },
              { text: 'Only rows and columns matter: keep going.', result: `${ctx} | rows and columns only` },
              { text: 'Return true: the board can still be solved.', result: `${ctx} | returns true` },
            ]),
            explain: `Each digit may appear once per row, once per column and once per 3×3 box. ${d} already sits in ${where}.`,
            key: true,
          });
          return { steps, result: false };
        }
        const wrongBox = Math.floor(r / 3) + Math.floor(c / 3);
        rows[r].add(d);
        cols[c].add(d);
        boxes[x].add(d);
        const after = sets(r, c, x);
        steps.push({
          at: `cell (${r}, ${c}) = ${d} · box ${x}`,
          context: ctx + '.',
          before: [pic(r, c), note(ctx)],
          after: [pic(r, c), note(after)],
          afterContext: `${d} is recorded in row ${r}, column ${c} and box ${x}.`,
          options: options({ text: `${d} is new in row ${r}, column ${c} and box ${x}: record it in all three.`, result: after }, [
            ...(wrongBox !== x ? [{ text: `Record it in row ${r}, column ${c} and box ${wrongBox} (r / 3 + c / 3).`, result: `${ctx} | +${d} in box ${wrongBox}` }] : []),
            { text: `Record it in row ${r} and column ${c} only.`, result: `${ctx} | +${d} without the box` },
            { text: `Return false: ${d} appears elsewhere on the board.`, result: `${ctx} | returns false` },
            { text: 'Skip it: only empty cells are checked.', result: `${ctx} | skipped` },
          ]),
          explain: `${d} is not in row ${r}, column ${c} or box ${x} yet (box = (${r} / 3) × 3 + ${c} / 3 = ${x}).`,
          key: true,
        });
      }
    }
    return { steps, result: true };
  },
  solve(b) {
    const ok = (cells: string[]) => {
      const f = cells.filter((x) => x !== '.');
      return new Set(f).size === f.length;
    };
    for (let i = 0; i < 9; i++) {
      if (!ok(b[i])) return false;
      if (!ok(b.map((r) => r[i]))) return false;
      const box: string[] = [];
      for (let r = Math.floor(i / 3) * 3; r < Math.floor(i / 3) * 3 + 3; r++) for (let c = (i % 3) * 3; c < (i % 3) * 3 + 3; c++) box.push(b[r][c]);
      if (!ok(box)) return false;
    }
    return true;
  },
  hint: 'Three sets per cell: its row, its column, its box.',
  java: `boolean isValidSudoku(char[][] board) {
    boolean[][] row = new boolean[9][9], col = new boolean[9][9], box = new boolean[9][9];
    for (int r = 0; r < 9; r++) {
        for (int c = 0; c < 9; c++) {
            if (board[r][c] == '.') continue;
            int d = board[r][c] - '1';
            int b = (r / 3) * 3 + c / 3;
            if (row[r][d] || col[c][d] || box[b][d]) return false;
            row[r][d] = col[c][d] = box[b][d] = true;
        }
    }
    return true;
}`,
  bug: {
    code: `int b = r / 3 + c / 3;`,
    question: 'Which cells share a box id that should not?',
    correct: 'Box (rows 0-2, cols 3-5) and box (rows 3-5, cols 0-2) both get id 1, so different boxes are mixed.',
    wrong: ['None; this is the same formula.', 'Only the centre box is wrong.', 'It throws for r = 8.'],
    explain: 'Use (r / 3) * 3 + c / 3 so the 9 boxes get ids 0 to 8.',
  },
  why: {
    question: 'Why check row, column and box for each filled cell?',
    correct: 'A digit may appear once in each of the three; any one repeat breaks the rules.',
    wrong: ['Only boxes matter for validity.', 'To check the board can be solved.', 'Rows already cover columns.'],
    explain: 'Validity is just these three no-repeat rules on the filled cells; solvability is not checked.',
  },
  pseudo: {
    decisions: [
      { label: 'one set per row, column and box', any: [/(row|column|col|box|square).{0,60}(set|seen|hash)|(set|seen).{0,40}(row|column|box)/] },
      { label: 'skip empty cells', any: [/(skip|ignore|only).{0,30}(empty|dot|blank|filled)|(empty|dot|blank).{0,30}(skip|ignore|continue)/] },
      { label: 'a repeat in any of them means false', any: [/(already|repeat|duplicate|seen|exists).{0,60}false/] },
      { label: 'box index = (r / 3) * 3 + c / 3', any: [/r ?\/ ?3.{0,20}c ?\/ ?3|row ?\/ ?3|box (index|id|number)/] },
    ],
  },
  javaCheck: {
    must: [must(/\/\s*3/, 'Find the box with r / 3 and c / 3.')],
    mustNot: [must(/\w+\s*\/\s*3\s*\+\s*\w+\s*\/\s*3/, 'r / 3 + c / 3 mixes different boxes. Use (r / 3) * 3 + c / 3.')],
    custom(c) {
      if (!/Set\s*<|HashSet|boolean\s*\[\s*\]\s*\[\s*\]/.test(c)) return 'Keep a set (or boolean table) per row, column and box.';
      return null;
    },
  },
};
