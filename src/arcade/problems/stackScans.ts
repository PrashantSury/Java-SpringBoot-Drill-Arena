import type { PictureBlock } from '../../content/types';
import type { Option, Problem, Step } from '../types';
import { arr, fmt, note, options, parseIntList, stack, stackWords, tones } from '../lib';
import { HAS_WHILE_POP, USES_STACK, W, monoCheck, must } from './common';

/**
 * Monotonic stack scan shared by Next greater index, Daily temperatures, Next smaller index and
 * What the pop is for. One step per index: pop every index the current value beats, then push it.
 */
interface MonoCfg {
  /** Pop while this holds (top value vs current value). */
  beats: (top: number, cur: number) => boolean;
  /** What a pop writes for the popped index j when index i answers it. */
  write: (vals: number[], j: number, i: number) => string;
  /** Meaning of one pop in words. */
  meaning: (vals: number[], j: number, i: number) => string;
  ansLabel: string;
  leftover: string;
  word: string;
  /** Option texts are about what the pop records rather than the move (What the pop is for). */
  popFocus?: boolean;
}

function monoTrace(vals: number[], cfg: MonoCfg): { steps: Step[]; ans: string[] } {
  const n = vals.length;
  const st: number[] = [];
  const ans: string[] = Array(n).fill('?');
  const steps: Step[] = [];
  const sw = (s: number[]) => stackWords(s.map((j) => `${j}·${vals[j]}`));
  const res = (s: number[], a: string[]) => `stack ${sw(s)} | ${cfg.ansLabel}: ${a.join(' ')}`;
  const pic = (i: number, s: number[], a: string[], done: number[] = []): PictureBlock[] => [
    arr(vals, {
      pointers: [...(i < n ? [{ i, label: 'i' }] : []), ...s.map((j) => ({ i: j, label: 'stk', below: true }))],
      tones: tones(n, Object.fromEntries([...done.map((j) => [j, 'g']), ...(i < n ? [[i, 'w']] : [])])),
    }),
    stack(s.map((j) => `${j} · ${vals[j]}`), 'stack · top'),
    arr(a, { label: cfg.ansLabel, tones: tones(n, Object.fromEntries(done.map((j) => [j, 'g']))) }),
  ];
  for (let i = 0; i < n; i++) {
    const before = [...st];
    const pops: number[] = [];
    let k = st.length - 1;
    while (k >= 0 && cfg.beats(vals[st[k]], vals[i])) pops.push(st[k--]);
    const afterSt = [...st.slice(0, st.length - pops.length), i];
    const afterAns = [...ans];
    for (const j of pops) afterAns[j] = cfg.write(vals, j, i);
    const ctx = before.length
      ? `Input ${fmt(vals)}, i = ${i} (value ${vals[i]}). Stack top is index ${before[before.length - 1]} (value ${vals[before[before.length - 1]]}).`
      : `Input ${fmt(vals)}, i = ${i} (value ${vals[i]}). The stack is empty.`;
    const top = before[before.length - 1];
    let correct: Option;
    const cands: Option[] = [];
    if (cfg.popFocus) {
      if (pops.length) {
        correct = { text: `It answers index ${pops.join(', ')}: ${pops.map((j) => cfg.meaning(vals, j, i)).join('; ')}. Then ${i} waits.`, result: res(afterSt, afterAns) };
        const wrongAns = [...ans];
        wrongAns[i] = cfg.write(vals, pops[0], pops[0]).replace(/@\d+/, `@${pops[0]}`);
        cands.push({ text: `It answers index ${i}: ${vals[pops[0]]} becomes index ${i}'s ${cfg.word}.`, result: res(afterSt, wrongAns) });
        cands.push({ text: `Nothing: the pop only frees space on the stack.`, result: res(afterSt, ans) });
        const under = st[st.length - pops.length - 1];
        if (under !== undefined) {
          const w2 = [...ans];
          for (const j of pops) w2[j] = `${vals[under]}@${under}`;
          cands.push({ text: `It gives index ${pops[0]} the value underneath it (${vals[under]}).`, result: res(afterSt, w2) });
        }
        const w3 = [...ans];
        for (const j of pops) w3[j] = 'x';
        cands.push({ text: `It deletes index ${pops[0]}: it can never be anyone's answer.`, result: res(afterSt, w3) });
      } else {
        correct = { text: before.length ? `No pop: ${vals[i]} does not beat ${vals[top]}, so ${i} just waits on top.` : `No pop: the stack is empty, so ${i} waits.`, result: res(afterSt, afterAns) };
        if (before.length) {
          const w = [...ans];
          w[top] = cfg.write(vals, top, i);
          cands.push({ text: `Pop ${top}: ${vals[i]} is its ${cfg.word}.`, result: res([...before.slice(0, -1), i], w) });
        }
        cands.push({ text: `Skip ${i}: it is not anyone's answer.`, result: res(before, ans) + ' (skipped)' });
        cands.push({ text: `Write ${vals[i]} as index ${i}'s own answer.`, result: res(afterSt, ans.map((v, j) => (j === i ? `${vals[i]}@${i}` : v))) });
      }
    } else if (pops.length) {
      correct = {
        text: `Pop index ${pops.join(', then ')}: ${pops.map((j) => cfg.meaning(vals, j, i)).join('; ')}. Then push index ${i}.`,
        result: res(afterSt, afterAns),
      };
      cands.push({ text: `Push index ${i} first, then pop later if needed.`, result: res([...before, i], ans) });
      cands.push({ text: `Pop index ${pops.join(', ')} and stop; do not push index ${i}.`, result: res(st.slice(0, st.length - pops.length), afterAns) });
      if (pops.length > 1) {
        const a1 = [...ans];
        a1[pops[0]] = cfg.write(vals, pops[0], i);
        cands.push({ text: `Pop only index ${pops[0]}, then push index ${i}.`, result: res([...st.slice(0, -1), i], a1) });
      }
      if (pops.length < before.length) {
        const a2 = [...ans];
        for (const j of before) a2[j] = cfg.write(vals, j, i);
        cands.push({ text: `Pop every index on the stack, then push index ${i}.`, result: res([i], a2) });
      }
      cands.push({ text: `Skip ${vals[i]}, because ${vals[i]} is not ${cfg.word === 'next smaller' ? 'greater' : 'less'} than ${vals[top]}.`, result: res(before, ans) + ' (skipped)' });
    } else {
      correct = {
        text: before.length ? `Nothing to pop: ${vals[i]} does not beat ${vals[top]}. Push index ${i}.` : `The stack is empty: push index ${i}.`,
        result: res(afterSt, afterAns),
      };
      if (before.length) {
        const a3 = [...ans];
        a3[top] = cfg.write(vals, top, i);
        cands.push({ text: `Pop index ${top}: ${vals[i]} is its ${cfg.word}. Then push index ${i}.`, result: res([...before.slice(0, -1), i], a3) });
      }
      cands.push({ text: `Skip index ${i}: it cannot answer anyone.`, result: res(before, ans) + ' (skipped)' });
      if (before.length > 1) cands.push({ text: `Clear the stack, then push index ${i}.`, result: res([i], ans) });
      cands.push({ text: `Write ${vals[i]} as index ${i}'s own answer, then push it.`, result: res(afterSt, ans.map((v, j) => (j === i ? cfg.write(vals, i, i) : v))) });
    }
    steps.push({
      at: `i = ${i} (value ${vals[i]})`,
      context: ctx,
      before: pic(i, before, ans),
      after: pic(i, afterSt, afterAns, pops),
      afterContext: pops.length
        ? `Stack top is now index ${i} (value ${vals[i]}). ${pops.map((j) => cfg.meaning(vals, j, i)).map((m) => m[0].toUpperCase() + m.slice(1)).join('. ')}.`
        : `Stack top is now index ${i} (value ${vals[i]}).`,
      options: options(correct, cands),
      explain: pops.length
        ? `${pops.map((j) => `${vals[i]} beats ${vals[j]}`).join(', ')}, so ${pops.length === 1 ? `index ${pops[0]} pops` : `indexes ${pops.join(', ')} pop`} and ${pops.length === 1 ? 'its' : 'their'} ${cfg.word} is ${vals[i]} (at index ${i}). ${
            k >= 0 ? `${vals[i]} does not beat ${vals[st[k]]}, so popping stops. ` : ''
          }Then index ${i} (value ${vals[i]}) is pushed, because a later value may beat it.`
        : before.length
          ? `${vals[i]} does not beat ${vals[top]}, so nothing is answered yet. Index ${i} waits on top for its own answer.`
          : `Nothing is waiting, so index ${i} just waits for a later value.`,
      key: pops.length > 0 || (!cfg.popFocus && before.length > 0),
    });
    st.splice(st.length - pops.length, pops.length, i);
    for (const j of pops) ans[j] = cfg.write(vals, j, i);
  }
  // End: whatever is still on the stack never found an answer.
  const final = ans.map((v) => (v === '?' ? cfg.leftover : v));
  steps.push({
    at: 'end of the input',
    context: `The scan is done. Still on the stack: ${sw(st)}.`,
    before: pic(n, st, ans),
    after: pic(n, [], final, [...st]),
    afterContext: `Indices still on the stack get ${cfg.leftover}.`,
    options: options({ text: `Every index still on the stack gets ${cfg.leftover}: nothing to its right beats it.`, result: res([], final) }, [
      { text: 'They each get the last value in the input.', result: res([], ans.map((v) => (v === '?' ? `${vals[n - 1]}@${n - 1}` : v))) },
      { text: 'Run the scan again from the left for them.', result: res(st, ans) + ' (again)' },
      { text: 'They each get the value underneath them on the stack.', result: res([], ans.map((v, j) => (v === '?' ? `under${j}` : v))) },
    ]),
    explain: `An index that is still waiting at the end never met a value that beats it, so its answer is ${cfg.leftover}.`,
    key: false,
  });
  return { steps, ans: final };
}

const vals8 = (t: string) => parseIntList(t, { minLen: 2, maxLen: 8, min: -99, max: 99 });

const monoPseudo = (word: RegExp, label: string) => ({
  decisions: [
    { label: 'keep a stack of indices still waiting for an answer', any: [/(stack).{0,60}(index|indices|indexes|waiting|unanswered|positions)|(index|indices|indexes).{0,40}stack/] },
    { label: `while the current value ${label} the top, pop it and record its answer`, any: [new RegExp(`(while|until|as long as|keep).{0,80}${word.source}|${word.source}.{0,80}(pop|remove)`)] },
    { label: 'push the current index after popping', any: [/(then|after|afterwards|finally).{0,40}(push|add|put)|(push|add|put).{0,30}(current|this|i\b|index)/] },
    { label: 'what is left gets the default', any: [/(left|remain|still on|never|leftover|default|-1|0 by default|stays|no answer|initiali[sz]e)/] },
  ],
});

// ---------------------------------------------------------------- Next greater index

export const nextGreater: Problem<number[], string[]> = {
  id: 'next-greater',
  pattern: 'stack',
  title: 'Next greater index',
  level: 'Medium',
  summary: 'Pop while the new value is bigger; that value is their next greater.',
  takeaway: 'The stack holds indices still waiting. A bigger value answers every smaller index on top, then waits itself.',
  defaultInput: '[2, 5, 1, 6]',
  secondInput: '[3, 1, 4]',
  custom: true,
  inputHint: '2 to 8 whole numbers. Example: [4, 1, 7, 2]',
  parse: vals8,
  trace(v) {
    const t = monoTrace(v, {
      beats: (top, cur) => top < cur,
      write: (vals, _j, i) => `${vals[i]}@${i}`,
      meaning: (vals, j, i) => `the next greater of ${vals[j]} is ${vals[i]} (at index ${i})`,
      ansLabel: 'next greater @ index',
      leftover: '-1',
      word: 'next greater',
    });
    return { steps: t.steps, result: t.ans };
  },
  solve(v) {
    return v.map((x, j) => {
      for (let i = j + 1; i < v.length; i++) if (v[i] > x) return `${v[i]}@${i}`;
      return '-1';
    });
  },
  hint: 'Compare the new value with the top. A bigger value is the answer the top was waiting for.',
  java: `int[] nextGreaterIndex(int[] nums) {
    int[] ans = new int[nums.length];
    Arrays.fill(ans, -1);
    Deque<Integer> stack = new ArrayDeque<>();   // indices still waiting
    for (int i = 0; i < nums.length; i++) {
        while (!stack.isEmpty() && nums[stack.peek()] < nums[i]) {
            ans[stack.pop()] = i;
        }
        stack.push(i);
    }
    return ans;
}`,
  bug: {
    code: `for (int i = 0; i < nums.length; i++) {
    if (!stack.isEmpty() && nums[stack.peek()] < nums[i]) {
        ans[stack.pop()] = i;
    }
    stack.push(i);
}`,
    question: 'On [4, 2, 1, 7], which index keeps the wrong answer?',
    correct: '7 answers only index 2 (value 1); indices 1 and 0 stay -1 because if pops once.',
    wrong: ['None: if and while behave the same here.', 'Index 3 gets 7 as its own next greater.', 'Index 0 gets 2 because 2 comes right after 4.'],
    explain: 'One value can answer several waiting indices. Popping must repeat (while) until the top is not smaller.',
  },
  why: {
    question: 'Why does a popped index never need to come back?',
    correct: 'It has found its next greater; the first bigger value to its right is the only answer it needs.',
    wrong: ['Because popped values are always the largest.', 'Because the stack must stay sorted ascending from the top.', 'Because the scan runs right to left.'],
    explain: 'Once a bigger value arrives, that index is answered for good. Later values are further away.',
  },
  pseudo: monoPseudo(W.bigger, 'is bigger than'),
  javaCheck: {
    must: [USES_STACK, HAS_WHILE_POP],
    custom: (c) => monoCheck(c, '<', 'smaller than'),
  },
};

// ---------------------------------------------------------------- Daily temperatures

export const dailyTemperatures: Problem<number[], string[]> = {
  id: 'daily-temperatures',
  pattern: 'stack',
  title: 'Daily temperatures',
  level: 'Medium',
  summary: 'Days to wait for a warmer one; same pop-and-push.',
  takeaway: 'Same scan as next greater, but each pop writes a distance: i - poppedIndex days.',
  defaultInput: '[21, 19, 24, 22, 20, 25]',
  secondInput: '[17, 16, 18]',
  custom: true,
  inputHint: '2 to 8 temperatures. Example: [15, 18, 12, 14]',
  parse: vals8,
  trace(v) {
    const t = monoTrace(v, {
      beats: (top, cur) => top < cur,
      write: (_vals, j, i) => String(i - j),
      meaning: (vals, j, i) => `day ${j} (${vals[j]}) waits ${i - j} day${i - j === 1 ? '' : 's'} for ${vals[i]}`,
      ansLabel: 'days to wait',
      leftover: '0',
      word: 'warmer day',
    });
    return { steps: t.steps, result: t.ans };
  },
  solve(v) {
    return v.map((x, j) => {
      for (let i = j + 1; i < v.length; i++) if (v[i] > x) return String(i - j);
      return '0';
    });
  },
  hint: 'A warmer day answers every cooler day still waiting on top.',
  java: `int[] dailyTemperatures(int[] t) {
    int[] ans = new int[t.length];          // 0 = no warmer day
    Deque<Integer> stack = new ArrayDeque<>();
    for (int i = 0; i < t.length; i++) {
        while (!stack.isEmpty() && t[stack.peek()] < t[i]) {
            int j = stack.pop();
            ans[j] = i - j;
        }
        stack.push(i);
    }
    return ans;
}`,
  bug: {
    code: `while (!stack.isEmpty() && t[stack.peek()] <= t[i]) {
    int j = stack.pop();
    ans[j] = i - j;
}`,
    question: 'On [20, 20, 23], what does day 0 get?',
    correct: '1: the equal day pops it, but an equal day is not warmer. The answer should be 2.',
    wrong: ['2, which is right.', '0, because nothing is warmer.', 'It throws on equal values.'],
    explain: 'Warmer means strictly greater. Keep < so an equal temperature waits too.',
  },
  why: {
    question: 'Why store indices instead of temperatures on the stack?',
    correct: 'The answer is a distance (i - j), so the pop needs the day index, and the temperature can be read from it.',
    wrong: ['Indices use less memory than ints.', 'Temperatures can repeat, so they cannot go on a stack.', 'The stack must be sorted by index.'],
    explain: 'An index gives both: t[j] for the comparison and j for i - j.',
  },
  pseudo: monoPseudo(/(warmer|greater|bigger|higher|hotter|>)/, 'is warmer than'),
  javaCheck: { must: [USES_STACK, HAS_WHILE_POP, must(/-\s*\w+/, 'Write the distance i - j.')], custom: (c) => monoCheck(c, '<', 'cooler than') },
};

// ---------------------------------------------------------------- Next smaller index

export const nextSmaller: Problem<number[], string[]> = {
  id: 'next-smaller',
  pattern: 'stack',
  title: 'Next smaller index',
  level: 'Medium',
  summary: 'Same walk, but pop while the new value is smaller.',
  takeaway: 'Flip the comparison and the stack keeps rising values; a smaller arrival answers them.',
  defaultInput: '[4, 7, 5, 2, 6]',
  secondInput: '[5, 8, 3]',
  custom: true,
  inputHint: '2 to 8 whole numbers. Example: [6, 9, 4, 8]',
  parse: vals8,
  trace(v) {
    const t = monoTrace(v, {
      beats: (top, cur) => top > cur,
      write: (vals, _j, i) => `${vals[i]}@${i}`,
      meaning: (vals, j, i) => `the next smaller of ${vals[j]} is ${vals[i]} (at index ${i})`,
      ansLabel: 'next smaller @ index',
      leftover: '-1',
      word: 'next smaller',
    });
    return { steps: t.steps, result: t.ans };
  },
  solve(v) {
    return v.map((x, j) => {
      for (let i = j + 1; i < v.length; i++) if (v[i] < x) return `${v[i]}@${i}`;
      return '-1';
    });
  },
  hint: 'Which waiting values is the new one smaller than?',
  java: `int[] nextSmallerIndex(int[] nums) {
    int[] ans = new int[nums.length];
    Arrays.fill(ans, -1);
    Deque<Integer> stack = new ArrayDeque<>();
    for (int i = 0; i < nums.length; i++) {
        while (!stack.isEmpty() && nums[stack.peek()] > nums[i]) {
            ans[stack.pop()] = i;
        }
        stack.push(i);
    }
    return ans;
}`,
  bug: {
    code: `while (!stack.isEmpty() && nums[stack.peek()] < nums[i]) {
    ans[stack.pop()] = i;
}`,
    question: 'What does this compute instead?',
    correct: 'Next greater: it pops when the new value is bigger, which is the opposite comparison.',
    wrong: ['Next smaller, which is right.', 'Previous smaller.', 'It never pops anything.'],
    explain: 'For next smaller, pop while the top is greater than the current value (nums[top] > nums[i]).',
  },
  why: {
    question: 'In next smaller, what order do the values on the stack keep (bottom to top)?',
    correct: 'Rising: any value bigger than the newcomer is popped first.',
    wrong: ['Falling.', 'Input order with no pattern.', 'Sorted by index, largest on top.'],
    explain: 'Pop while top > current, then push current. So each value sits above a smaller-or-equal one.',
  },
  pseudo: monoPseudo(W.smaller, 'is smaller than'),
  javaCheck: { must: [USES_STACK, HAS_WHILE_POP], custom: (c) => monoCheck(c, '>', 'bigger than') },
};

// ---------------------------------------------------------------- What the pop is for

export const whatThePop: Problem<number[], string[]> = {
  id: 'what-the-pop-is-for',
  pattern: 'stack',
  title: 'What the pop is for',
  level: 'Medium',
  summary: 'Why we pop, in one decision.',
  takeaway: 'A pop is the moment an index gets its answer. The value that caused the pop is that answer.',
  defaultInput: '[3, 1, 2, 5]',
  secondInput: '[7, 3, 8]',
  custom: false,
  inputHint: '',
  parse: vals8,
  trace(v) {
    const t = monoTrace(v, {
      beats: (top, cur) => top < cur,
      write: (vals, _j, i) => `${vals[i]}@${i}`,
      meaning: (vals, j, i) => `${vals[i]} is the first value right of index ${j} that beats ${vals[j]}`,
      ansLabel: 'answer @ index',
      leftover: '-1',
      word: 'answer',
      popFocus: true,
    });
    return { steps: t.steps, result: t.ans };
  },
  solve(v) {
    return v.map((x, j) => {
      for (let i = j + 1; i < v.length; i++) if (v[i] > x) return `${v[i]}@${i}`;
      return '-1';
    });
  },
  hint: 'Which index has been waiting, and what was it waiting for?',
  java: `while (!stack.isEmpty() && nums[stack.peek()] < nums[i]) {
    int j = stack.pop();   // j has been waiting for a bigger value
    ans[j] = i;            // ...and i is it. The pop IS the answer.
}
stack.push(i);             // i now waits for its own answer`,
  bug: {
    code: `while (!stack.isEmpty() && nums[stack.peek()] < nums[i]) {
    int j = stack.pop();
    ans[i] = j;
}
stack.push(i);`,
    question: 'What does this write?',
    correct: 'It writes on the current index i instead of the popped index j, so answers land on the wrong cells.',
    wrong: ['The right answers; the order of i and j does not matter.', 'Nothing, because the loop never runs.', 'Only the last answer, because the loop overwrites.'],
    explain: 'The popped index is the one that was waiting. Its cell gets the answer: ans[j] = i.',
  },
  why: {
    question: 'What is a pop for, in one decision?',
    correct: 'It records an answer: the popped index has just met the value it was waiting for.',
    wrong: ['It keeps the stack small so it fits in memory.', 'It removes duplicates.', 'It sorts the input.'],
    explain: 'Popping is not cleanup. It is the moment the answer is known, so the write happens right there.',
  },
  pseudo: {
    decisions: [
      { label: 'the popped index is the one that gets the answer', any: [/(popped|pop).{0,60}(answer|record|write|gets|found|resolved|its)/] },
      { label: 'the current value is that answer', any: [/(current|new|this|incoming|arriving|i\b).{0,60}(is the|as the|answer|next greater|beats|bigger)/] },
    ],
  },
  javaCheck: {
    must: [USES_STACK, HAS_WHILE_POP],
    mustNot: [must(/\w+\s*\[\s*i\s*\]\s*=\s*\w+\s*\.\s*pop\s*\(|\w+\s*\[\s*i\s*\]\s*=\s*j\b/, 'The answer goes on the popped index, not on i.')],
    custom: (c) => monoCheck(c, '<', 'smaller than'),
  },
};

// ---------------------------------------------------------------- Stock span

export const stockSpan: Problem<number[], number[]> = {
  id: 'stock-span',
  pattern: 'stack',
  title: 'Stock span',
  level: 'Medium',
  summary: 'How far left the price stays at or below today.',
  takeaway: 'Pop every earlier day priced at or below today; the span reaches back to the day left on top.',
  defaultInput: '[30, 25, 28, 26, 31]',
  secondInput: '[12, 9, 10]',
  custom: true,
  inputHint: '2 to 8 prices. Example: [40, 35, 38, 41]',
  parse: (t) => parseIntList(t, { minLen: 2, maxLen: 8, min: 1, max: 999 }),
  trace(v) {
    const n = v.length;
    const st: number[] = [];
    const span: (number | string)[] = Array(n).fill('?');
    const steps: Step[] = [];
    const sw = (s: number[]) => stackWords(s.map((j) => `${j}·${v[j]}`));
    const res = (s: number[], sp: (number | string)[]) => `stack ${sw(s)} | span: ${sp.join(' ')}`;
    const pic = (i: number, s: number[], sp: (number | string)[], gone: number[] = []) => [
      arr(v, { pointers: [{ i, label: 'i' }, ...s.map((j) => ({ i: j, label: 'stk', below: true }))], tones: tones(n, Object.fromEntries([...gone.map((j) => [j, 'x']), [i, 'w']])) }),
      stack(s.map((j) => `${j} · ${v[j]}`), 'stack · top'),
      arr(sp, { label: 'span' }),
    ];
    for (let i = 0; i < n; i++) {
      const before = [...st];
      const pops: number[] = [];
      let k = st.length - 1;
      while (k >= 0 && v[st[k]] <= v[i]) pops.push(st[k--]);
      const left = k >= 0 ? st[k] : -1;
      const s = i - left;
      const afterSt = [...st.slice(0, k + 1), i];
      const afterSp = [...span];
      afterSp[i] = s;
      const cands: Option[] = [];
      const w1 = [...span];
      w1[i] = 1;
      if (s !== 1) cands.push({ text: `Push day ${i} without popping; span 1.`, result: res([...before, i], w1) });
      if (pops.length) {
        const w2 = [...span];
        w2[i] = i - pops[pops.length - 1];
        cands.push({ text: `Pop day ${pops.join(', ')}; span = i - last popped = ${i - pops[pops.length - 1]}.`, result: res(afterSt, w2) });
      }
      if (before.length && left >= 0) {
        const w3 = [...span];
        w3[i] = i + 1;
        cands.push({ text: `Pop every day; span = ${i + 1}.`, result: res([i], w3) });
      }
      const w4 = [...span];
      w4[i] = s;
      cands.push({ text: `Span ${s}, but leave day ${i} off the stack.`, result: res(st.slice(0, k + 1), w4) });
      if (before.length) {
        const w5 = [...span];
        w5[i] = 1;
        cands.push({ text: `Day ${before[before.length - 1]} is on top, so span 1; push day ${i}.`, result: res([...before, i], w5) + ' ' });
      }
      steps.push({
        at: `i = ${i} (price ${v[i]})`,
        context: before.length ? `Stack top is day ${before[before.length - 1]} (price ${v[before[before.length - 1]]}).` : 'The stack is empty.',
        before: pic(i, before, span),
        after: pic(i, afterSt, afterSp, pops),
        afterContext: `Span of day ${i} is ${s}. Stack top is day ${i}.`,
        options: options(
          {
            text: pops.length
              ? `Pop day ${pops.join(', ')} (price <= ${v[i]}). ${left >= 0 ? `Day ${left} (${v[left]}) stops it: span = ${i} - ${left} = ${s}.` : `Nothing left: span = ${i + 1}.`} Push day ${i}.`
              : before.length
                ? `Top ${v[before[before.length - 1]]} is higher: span = 1. Push day ${i}.`
                : `Stack empty: span = ${i + 1}. Push day ${i}.`,
            result: res(afterSt, afterSp),
          },
          cands
        ),
        explain: pops.length
          ? `Every popped day was at or below ${v[i]}, so today's run covers them. ${left >= 0 ? `Day ${left} is higher, so the span stops there.` : 'No higher day is left, so the run reaches day 0.'}`
          : before.length
            ? `Yesterday's price is already higher, so the run is just today.`
            : 'The first day spans itself.',
        key: before.length > 0,
      });
      st.splice(k + 1, st.length - k - 1, i);
      span[i] = s;
    }
    return { steps, result: span as number[] };
  },
  solve(v) {
    return v.map((x, i) => {
      let j = i;
      while (j >= 0 && v[j] <= x) j--;
      return i - j;
    });
  },
  hint: 'Days priced at or below today are covered by today. Who stops the run?',
  java: `int[] stockSpan(int[] prices) {
    int[] span = new int[prices.length];
    Deque<Integer> stack = new ArrayDeque<>();   // days with higher prices
    for (int i = 0; i < prices.length; i++) {
        while (!stack.isEmpty() && prices[stack.peek()] <= prices[i]) stack.pop();
        span[i] = stack.isEmpty() ? i + 1 : i - stack.peek();
        stack.push(i);
    }
    return span;
}`,
  bug: {
    code: `while (!stack.isEmpty() && prices[stack.peek()] < prices[i]) stack.pop();
span[i] = stack.isEmpty() ? i + 1 : i - stack.peek();
stack.push(i);`,
    question: 'On [10, 10], what span does day 1 get?',
    correct: '1: the equal day is not popped, so it stops the span. It should be 2, because "at or below" includes equal.',
    wrong: ['2, which is right.', '0, because the stack is empty.', 'It throws when prices tie.'],
    explain: 'The span counts days priced at or below today, so pop on <=.',
  },
  why: {
    question: 'Why can popped days be thrown away for good?',
    correct: 'Today is at least as high and later, so any future day that passes them passes today too, and today stops the run first.',
    wrong: ['Old prices never matter again.', 'The stack has a fixed size.', 'Popped days always have span 1.'],
    explain: 'A future run that reaches a popped day must first cover today. Today is the better stopping point to keep.',
  },
  pseudo: {
    decisions: [
      { label: 'keep a stack of earlier days with higher prices', any: [/stack/] },
      { label: 'pop days priced at or below today', any: [/(at or below|<=|less than or equal|not higher|lower or equal|smaller or equal|no higher|cheaper or equal)/] },
      { label: 'span = today - day left on top (or i + 1 when empty)', any: [/(i|today|current)\s*-\s*(top|peek|that day|previous|left|stack)|i\s*\+\s*1|distance|days back/] },
      { label: 'push today', any: [W.push] },
    ],
  },
  javaCheck: {
    must: [USES_STACK, HAS_WHILE_POP, must(/\+\s*1/, 'Handle the empty stack: span = i + 1.')],
    custom: (c) => monoCheck(c, '<=', 'at or below'),
  },
};
