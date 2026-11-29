import type { Option, Parsed, Problem, Step } from '../types';
import { arr, chips, note, options, stack, stackWords, tones } from '../lib';
import { HAS_WHILE_POP, USES_STACK, W, methodBody, must } from './common';

// ---------------------------------------------------------------- shared: "push 4, push 9, pop" ops

type Op = { op: 'push'; v: number } | { op: 'pop' } | { op: 'min' };

function parseOps(text: string, allowMin: boolean, maxOps = 9): Parsed<Op[]> {
  const parts = text.split(/[,;\n]+/).map((s) => s.trim().toLowerCase()).filter(Boolean);
  if (parts.length < 2) return { ok: false, error: 'Write at least two operations, for example: push 4, push 9, pop' };
  if (parts.length > maxOps) return { ok: false, error: `Keep it short: at most ${maxOps} operations.` };
  const ops: Op[] = [];
  let size = 0;
  for (const p of parts) {
    let m: RegExpMatchArray | null;
    if ((m = p.match(/^push\s+(-?\d{1,2})$/))) {
      ops.push({ op: 'push', v: Number(m[1]) });
      size++;
    } else if (p === 'pop') {
      if (size === 0) return { ok: false, error: 'A pop on an empty stack has nothing to take. Push first.' };
      ops.push({ op: 'pop' });
      size--;
    } else if (allowMin && (p === 'getmin' || p === 'min')) {
      if (size === 0) return { ok: false, error: 'getMin on an empty stack has no answer. Push first.' };
      ops.push({ op: 'min' });
    } else {
      return { ok: false, error: `"${p}" is not an operation. Use push N, pop${allowMin ? ', getMin' : ''}.` };
    }
  }
  return { ok: true, value: ops };
}
const opsText = (ops: Op[]) => ops.map((o) => (o.op === 'push' ? `push ${o.v}` : o.op === 'pop' ? 'pop' : 'getMin')).join(', ');

// ---------------------------------------------------------------- LIFO

const lifoResult = (st: number[], popped: number[]) => `stack ${stackWords(st)} | popped ${popped.length ? popped.join(' ') : 'none'}`;

export const lifo: Problem<Op[], number[]> = {
  id: 'lifo',
  pattern: 'stack',
  title: 'LIFO',
  level: 'Warm-up',
  summary: 'Push on, pop off the same end. The last value in is the first one out.',
  takeaway: 'A stack only touches its top: push puts a value there, pop takes the value there.',
  defaultInput: 'push 4, push 9, pop, push 2, push 7, pop, pop',
  secondInput: 'push 3, push 8, pop',
  custom: true,
  inputHint: 'Operations separated by commas: push N or pop. Example: push 1, push 6, pop',
  parse: (t) => parseOps(t, false),
  trace(ops) {
    const st: number[] = [];
    const popped: number[] = [];
    const steps: Step[] = [];
    ops.forEach((o, k) => {
      const before = [...st];
      const pic = (s: number[], p: number[]) => [stack(s), chips('popped so far', p)];
      if (o.op === 'push') {
        const after = [...st, o.v];
        const cands: Option[] = [
          { text: `Put ${o.v} at the bottom, under ${before[0]}.`, result: lifoResult([o.v, ...before], popped) },
          { text: `Replace the top (${before[before.length - 1]}) with ${o.v}.`, result: lifoResult([...before.slice(0, -1), o.v], popped) },
          { text: `Pop ${before[before.length - 1]} first, then push ${o.v}.`, result: lifoResult([...before.slice(0, -1), o.v], [...popped, before[before.length - 1]]) },
        ].filter(() => before.length > 0);
        if (before.length === 0) {
          cands.push({ text: 'Nothing: there is no top yet, so the push waits.', result: lifoResult(before, popped) });
          cands.push({ text: `Push ${o.v}, then pop it right away.`, result: lifoResult(before, [...popped, o.v]) });
        }
        steps.push({
          at: `operation ${k + 1}: push ${o.v}`,
          context: `The stack holds ${stackWords(before)}${before.length ? ` (top ${before[before.length - 1]})` : ''}.`,
          before: pic(before, popped),
          after: pic(after, popped),
          afterContext: `The stack holds ${stackWords(after)} (top ${o.v}).`,
          options: options({ text: `Put ${o.v} on top.`, result: lifoResult(after, popped) }, cands),
          explain: `Push always lands on the top, so ${o.v} sits above everything already there.`,
          key: before.length > 0,
        });
        st.push(o.v);
      } else {
        const top = before[before.length - 1];
        const after = before.slice(0, -1);
        const cands: Option[] = [];
        if (before.length >= 2) cands.push({ text: `Take ${before[0]} from the bottom.`, result: lifoResult(before.slice(1), [...popped, before[0]]) });
        cands.push({ text: `Read ${top} but leave it on the stack.`, result: lifoResult(before, popped) });
        cands.push({ text: 'Empty the whole stack.', result: lifoResult([], [...popped, ...[...before].reverse()]) });
        steps.push({
          at: `operation ${k + 1}: pop`,
          context: `The stack holds ${stackWords(before)} (top ${top}).`,
          before: pic(before, popped),
          after: pic(after, [...popped, top]),
          afterContext: `${top} came off. The stack holds ${stackWords(after)}.`,
          options: options({ text: `Take ${top} off the top.`, result: lifoResult(after, [...popped, top]) }, cands),
          explain: `${top} went in last, so it comes out first.`,
          key: before.length >= 2,
        });
        popped.push(st.pop()!);
      }
    });
    return { steps, result: popped };
  },
  solve(ops) {
    const s: number[] = [];
    const out: number[] = [];
    for (const o of ops) if (o.op === 'push') s.push(o.v);
    else out.push(s.splice(s.length - 1, 1)[0]);
    return out;
  },
  hint: 'Only the top is ever touched.',
  java: `Deque<Integer> stack = new ArrayDeque<>();
stack.push(4);            // top is 4
stack.push(9);            // top is 9
int out = stack.pop();    // 9: last in, first out
int next = stack.peek();  // 4, still on the stack`,
  bug: {
    code: `Deque<Integer> stack = new ArrayDeque<>();
stack.addLast(4);
stack.addLast(9);
int out = stack.pollFirst();  // expect 9`,
    question: 'The author expects 9 out. What goes wrong?',
    correct: 'addLast puts values at the tail but pollFirst takes from the head, so it returns 4: that is a queue, not a stack.',
    wrong: ['Nothing: pollFirst returns the newest value.', 'pollFirst throws because the deque is empty.', 'addLast(9) replaces 4, so the deque holds only 9.'],
    explain: 'A stack must push and pop at the same end. push/pop (or addLast/pollLast) keep both on one end.',
  },
  why: {
    question: 'Why does pop return the value pushed most recently?',
    correct: 'Push and pop use the same end, so the newest value is always on top.',
    wrong: ['Pop searches for the largest value.', 'The stack sorts itself on every push.', 'Pop returns the value that waited longest.'],
    explain: 'Both operations work on one end. Whatever went in last is the first thing there.',
  },
  pseudo: {
    decisions: [
      { label: 'push puts the value on the top', any: [/(push|add|put).{0,40}top|top.{0,40}(push|add|put)/] },
      { label: 'pop takes the value from the same top', any: [/(pop|remove|take).{0,40}top|top.{0,40}(pop|remove|take)|last in.{0,10}first out|newest|most recent/] },
    ],
    reject: [{ re: /\bbottom\b.{0,30}\b(pop|remove|take)|\b(pop|remove|take)\b.{0,30}\bbottom\b|first in,? first out/, msg: 'Pop takes from the top, not the bottom (that would be a queue).' }],
  },
  javaCheck: {
    must: [must(/\.\s*(push|addLast|addFirst|offerFirst|offerLast)\s*\(/, 'Push a value.'), must(/\.\s*(pop|pollLast|pollFirst|removeLast|removeFirst)\s*\(/, 'Pop a value.')],
    custom(c) {
      const pushFirst = /\.\s*(push|addFirst|offerFirst)\s*\(/.test(c);
      const pushLast = /\.\s*(addLast|offerLast)\s*\(/.test(c);
      const popFirst = /\.\s*(pop|pollFirst|removeFirst)\s*\(/.test(c);
      const popLast = /\.\s*(pollLast|removeLast)\s*\(/.test(c);
      if ((pushFirst && popLast && !popFirst) || (pushLast && popFirst && !popLast)) return 'Push and pop use different ends: that is a queue. Use the same end for both.';
      return null;
    },
  },
};

// ---------------------------------------------------------------- Array stack

type ArrState = { data: (number | null)[]; size: number };
const asResult = (s: ArrState, ret?: string) => `size ${s.size} | cells ${s.data.map((v) => (v === null ? '_' : v)).join(' ')}${ret ? ` | returned ${ret}` : ''}`;

export const arrayStack: Problem<Op[], number[]> = {
  id: 'array-stack',
  pattern: 'stack',
  title: 'Array stack',
  level: 'Easy',
  summary: 'A list with push, pop, and peek at the end.',
  takeaway: 'size is both the count and the next free slot: write at data[size] then size++; pop with size-- then read data[size].',
  defaultInput: 'push 6, push 1, push 8, pop, push 3, pop',
  secondInput: 'push 5, push 2, pop',
  custom: true,
  inputHint: 'Operations: push N or pop, at most 6 values on the stack at once. Example: push 2, push 7, pop',
  parse(t) {
    const p = parseOps(t, false);
    if (!p.ok) return p;
    let size = 0;
    let max = 0;
    for (const o of p.value) {
      size += o.op === 'push' ? 1 : -1;
      max = Math.max(max, size);
    }
    if (max > 6) return { ok: false, error: 'The array has room for 6 values. Pop before pushing a seventh.' };
    return p;
  },
  trace(ops) {
    let size = 0;
    let max = 0;
    for (const o of ops) {
      size += o.op === 'push' ? 1 : -1;
      max = Math.max(max, size);
    }
    const cap = Math.max(4, max + 1);
    const s: ArrState = { data: Array(cap).fill(null), size: 0 };
    const out: number[] = [];
    const steps: Step[] = [];
    const pic = (st: ArrState, hi?: number) => [
      arr(
        st.data.map((v) => (v === null ? '_' : v)),
        {
          label: 'data',
          tones: tones(cap, Object.fromEntries(st.data.map((_, i) => [i, i === hi ? 'g' : i < st.size ? '.' : 'm']))),
          pointers: [{ i: Math.min(st.size, cap - 1), label: st.size < cap ? 'size' : '' }],
        }
      ),
      note(`size = **${st.size}**. Cells at index size and above are free (old values may still sit there).`),
    ];
    ops.forEach((o, k) => {
      const before: ArrState = { data: [...s.data], size: s.size };
      if (o.op === 'push') {
        const after: ArrState = { data: [...s.data], size: s.size + 1 };
        after.data[s.size] = o.v;
        const w1: ArrState = { data: [...s.data], size: s.size + 1 };
        if (s.size + 1 < cap) w1.data[s.size + 1] = o.v;
        const w2: ArrState = { data: [...s.data], size: s.size };
        if (s.size > 0) w2.data[s.size - 1] = o.v;
        const w3: ArrState = { data: [...s.data], size: s.size + 1 };
        w3.data[0] = o.v;
        steps.push({
          at: `operation ${k + 1}: push ${o.v} · size = ${s.size}`,
          context: `size is ${s.size}, so ${s.size} cells are in use.`,
          before: pic(before),
          after: pic(after, s.size),
          afterContext: `${o.v} sits at index ${s.size} and size is ${s.size + 1}.`,
          options: options({ text: `Write ${o.v} at index ${s.size} (data[size]), then size = ${s.size + 1}.`, result: asResult(after) }, [
            ...(s.size + 1 < cap ? [{ text: `Write ${o.v} at index ${s.size + 1} (size + 1), then size = ${s.size + 1}.`, result: asResult(w1) }] : []),
            ...(s.size > 0 ? [{ text: `Write ${o.v} at index ${s.size - 1} (over the top); size stays ${s.size}.`, result: asResult(w2) }] : []),
            { text: `Write ${o.v} at index 0, then size = ${s.size + 1}.`, result: asResult(w3) },
          ]),
          explain: `data[size] is the first free cell. Writing there and then growing size keeps every used cell below size.`,
          key: s.size > 0,
        });
        s.data[s.size] = o.v;
        s.size++;
      } else {
        const after: ArrState = { data: [...s.data], size: s.size - 1 };
        const top = s.data[s.size - 1]!;
        const above = s.data[s.size];
        const cands: Option[] = [
          { text: `Return data[${s.size}] (data[size]), then size = ${s.size - 1}.`, result: asResult(after, above === null || above === undefined ? '_' : String(above)) },
          ...(s.size >= 2 ? [{ text: `Return data[0], then size = ${s.size - 1}.`, result: asResult(after, String(s.data[0])) }] : []),
          { text: `Return data[${s.size - 1}] but leave size at ${s.size}.`, result: asResult(before, String(top)) },
        ];
        steps.push({
          at: `operation ${k + 1}: pop · size = ${s.size}`,
          context: `size is ${s.size}; the top value is at index ${s.size - 1}.`,
          before: pic(before),
          after: pic(after),
          afterContext: `size is ${s.size - 1}. ${top} was returned; its cell is free now even though the value is still there.`,
          options: options({ text: `size = ${s.size - 1}, then return data[${s.size - 1}] (${top}).`, result: asResult(after, String(top)) }, cands),
          explain: `The top lives at size - 1. Shrink size first, then data[size] is that top value.`,
          key: true,
        });
        s.size--;
        out.push(top);
      }
    });
    return { steps, result: out };
  },
  solve(ops) {
    const s: number[] = [];
    const out: number[] = [];
    for (const o of ops) if (o.op === 'push') s.push(o.v);
    else out.push(s.pop()!);
    return out;
  },
  hint: 'size points at the first free cell, so the top is one below it.',
  java: `class IntStack {
    private final int[] data;
    private int size = 0;
    IntStack(int capacity) { data = new int[capacity]; }

    void push(int x) {
        if (size == data.length) throw new IllegalStateException("full");
        data[size++] = x;
    }
    int pop() {
        if (size == 0) throw new IllegalStateException("empty");
        return data[--size];
    }
    int peek() {
        if (size == 0) throw new IllegalStateException("empty");
        return data[size - 1];
    }
    boolean isEmpty() { return size == 0; }
}`,
  bug: {
    code: `int pop() {
    if (size == 0) throw new IllegalStateException("empty");
    return data[size--];
}`,
    question: 'After push 6, push 1, what does this pop return?',
    correct: 'It reads data[2], the free cell above the top, and only then shrinks size. It should read data[size - 1].',
    wrong: ['1, which is right.', 'It throws because size is 2.', '6, because size-- runs first.'],
    explain: 'size-- after the read uses the old size. Pre-decrement (data[--size]) reads the real top.',
  },
  why: {
    question: 'Why can pop leave the old value in the array?',
    correct: 'Cells at index size and above count as free; the next push overwrites them.',
    wrong: ['Java clears the cell automatically.', 'It is a bug: pop must write 0 there.', 'The value stays so peek can return it later.'],
    explain: 'Only size decides what is on the stack. Clearing is optional for an int array.',
  },
  pseudo: {
    decisions: [
      { label: 'push writes at the size index then grows size', any: [/(write|put|store|set|place|data\[size\]).{0,60}(size\s*(\+\+|\+ ?1|grows|increase|increment|up))|size\s*\+\+/] },
      { label: 'pop shrinks size then reads that cell', any: [/(size\s*(--|- ?1|shrinks|decrease|decrement|down)).{0,60}(read|return|take|data\[size\])|--\s*size|size - 1/] },
    ],
  },
  javaCheck: {
    must: [must(/int\s*\[\s*\]/, 'Back the stack with an int array.'), must(/\bsize\b|\btop\b/, 'Track size (or top).')],
    mustNot: [must(/return\s+\w+\s*\[\s*(size|top)\s*--\s*\]/, 'pop reads data[size--]: that reads the free cell above the top. Shrink first: data[--size].')],
    custom(c) {
      const push = methodBody(c, 'push');
      const pop = methodBody(c, 'pop');
      if (!push || !pop) return 'Write both push and pop.';
      const pushOk = /\w+\s*\[\s*size\s*\+\+\s*\]\s*=|\w+\s*\[\s*size\s*\]\s*=[^;]+;\s*size\s*(\+\+|\+=\s*1)|\w+\s*\[\s*\+\+\s*top\s*\]\s*=|top\s*\+\+\s*;\s*\w+\s*\[\s*top\s*\]\s*=/.test(push);
      if (!pushOk) return 'push should write at data[size] and then grow size (or ++top then write).';
      const popOk = /\w+\s*\[\s*--\s*size\s*\]|size\s*(--|-=\s*1)\s*;[^}]*\w+\s*\[\s*size\s*\]|\w+\s*\[\s*top\s*--\s*\]|\w+\s*\[\s*size\s*-\s*1\s*\][^}]*size\s*(--|-=\s*1)/.test(pop);
      if (!popOk) return 'pop should shrink size and read the top cell (data[--size]).';
      return null;
    },
  },
};

// ---------------------------------------------------------------- Valid parentheses

const PAIR: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
const vpRes = (st: string[], ret?: string) => (ret ? `returns ${ret}` : `stack ${stackWords(st)}`);

export const validParentheses: Problem<string, boolean> = {
  id: 'valid-parentheses',
  pattern: 'stack',
  title: 'Valid parentheses',
  level: 'Easy',
  summary: 'Push openers; a closer must match the top.',
  takeaway: 'Openers wait on the stack. A closer must match the top; anything left at the end was never closed.',
  defaultInput: '{[]()}(]',
  secondInput: '([)]',
  custom: true,
  inputHint: 'Only ( ) [ ] { }, at most 10 characters. Example: [{}](',
  parse(t) {
    const s = t.replace(/\s+/g, '');
    if (!s) return { ok: false, error: 'Type some brackets.' };
    if (!/^[()[\]{}]+$/.test(s)) return { ok: false, error: 'Use only ( ) [ ] { }.' };
    if (s.length > 10) return { ok: false, error: 'At most 10 characters, so the trace stays short.' };
    return { ok: true, value: s };
  },
  trace(s) {
    const st: string[] = [];
    const steps: Step[] = [];
    const pic = (i: number, stk: string[], done?: boolean) => [
      arr([...s], { pointers: i < s.length ? [{ i, label: 'i' }] : [], tones: tones(s.length, Object.fromEntries([...s].map((_, k) => [k, k < i || done ? 'g' : k === i ? 'w' : 'm']))) }),
      stack(stk),
    ];
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      const before = [...st];
      const top = before[before.length - 1];
      if (c in PAIR) {
        if (top === PAIR[c]) {
          const after = before.slice(0, -1);
          steps.push({
            at: `i = ${i} ('${c}')`,
            context: `Stack: ${stackWords(before)} (top '${top}').`,
            before: pic(i, before),
            after: pic(i + 1, after),
            afterContext: `'${top}' matched '${c}' and came off. Stack: ${stackWords(after)}.`,
            options: options({ text: `Top '${top}' matches '${c}': pop it and go on.`, result: vpRes(after) }, [
              { text: `Push '${c}' on the stack.`, result: vpRes([...before, c]) },
              { text: `Return false: '${c}' is a closer.`, result: vpRes(before, 'false') },
              { text: 'Pop every opener on the stack.', result: vpRes([]) },
            ]),
            explain: `'${c}' closes the most recent opener, which is the top '${top}'. They match, so both are done.`,
            key: true,
          });
          st.pop();
        } else {
          const why = top === undefined ? 'nothing is open' : `top '${top}' does not match '${c}'`;
          steps.push({
            at: `i = ${i} ('${c}')`,
            context: top === undefined ? 'The stack is empty.' : `Stack: ${stackWords(before)} (top '${top}').`,
            before: pic(i, before),
            after: [...pic(i, before), note(`Stop: ${why}. The answer is **false**.`)],
            afterContext: `Stopped at i = ${i}: ${why}.`,
            options: options({ text: `Return false: ${why}.`, result: vpRes(before, 'false') }, [
              ...(top !== undefined ? [{ text: `Pop '${top}' anyway and go on.`, result: vpRes(before.slice(0, -1)) }] : []),
              { text: `Push '${c}' and go on.`, result: vpRes([...before, c]) },
              { text: `Skip '${c}' and go on.`, result: vpRes(before) + ' (skipped)' },
            ]),
            explain: `A closer has to close the most recent opener. Here ${why}, so the string cannot be valid.`,
            key: true,
          });
          return { steps, result: false };
        }
      } else {
        const after = [...before, c];
        steps.push({
          at: `i = ${i} ('${c}')`,
          context: `Stack: ${stackWords(before)}.`,
          before: pic(i, before),
          after: pic(i + 1, after),
          afterContext: `'${c}' waits on top. Stack: ${stackWords(after)}.`,
          options: options({ text: `Push '${c}': it waits for its closer.`, result: vpRes(after) }, [
            ...(top !== undefined ? [{ text: `Pop '${top}': a new opener replaces it.`, result: vpRes([...before.slice(0, -1), c]) }] : []),
            { text: `Return false: an opener cannot follow ${top ? `'${top}'` : 'nothing'}.`, result: vpRes(before, 'false') },
            { text: `Skip '${c}'; only closers matter.`, result: vpRes(before) + ' (skipped)' },
          ]),
          explain: `An opener cannot be checked yet. It waits on the stack until a closer arrives.`,
          key: before.length > 0,
        });
        st.push(c);
      }
    }
    const ok = st.length === 0;
    steps.push({
      at: 'end of the string',
      context: `Stack: ${stackWords(st)}.`,
      before: pic(s.length, st, true),
      after: [...pic(s.length, st, true), note(ok ? 'Every opener was closed: **true**.' : `${st.length} opener${st.length === 1 ? ' was' : 's were'} never closed: **false**.`)],
      afterContext: ok ? 'The stack is empty, so the answer is true.' : 'The stack still holds openers, so the answer is false.',
      options: options({ text: ok ? 'Return true: the stack is empty.' : `Return false: ${stackWords(st)} never closed.`, result: vpRes(st, String(ok)) }, [
        { text: ok ? 'Return false: the stack is empty.' : 'Return true: no closer failed.', result: vpRes(st, String(!ok)) },
        { text: 'Return true only if the string length is even.', result: vpRes(st, String(s.length % 2 === 0)) + ' (by length)' },
        { text: 'Pop everything and return the count.', result: `returns ${st.length}` },
      ]),
      explain: 'Matching closers is not enough. An opener still on the stack was never closed.',
      key: !ok,
    });
    return { steps, result: ok };
  },
  solve(s) {
    let prev = '';
    let cur = s;
    while (cur !== prev) {
      prev = cur;
      cur = cur.replace(/\(\)|\[\]|\{\}/g, '');
    }
    return cur === '';
  },
  hint: 'A closer always belongs to the most recent opener still waiting.',
  java: `boolean isValid(String s) {
    Deque<Character> stack = new ArrayDeque<>();
    for (char c : s.toCharArray()) {
        if (c == '(' || c == '[' || c == '{') {
            stack.push(c);
        } else {
            if (stack.isEmpty()) return false;
            char open = stack.pop();
            if ((c == ')' && open != '(') || (c == ']' && open != '[') || (c == '}' && open != '{')) return false;
        }
    }
    return stack.isEmpty();
}`,
  bug: {
    code: `boolean isValid(String s) {
    Deque<Character> stack = new ArrayDeque<>();
    for (char c : s.toCharArray()) {
        if (c == '(' || c == '[' || c == '{') stack.push(c);
        else {
            if (stack.isEmpty()) return false;
            char open = stack.pop();
            if ((c == ')' && open != '(') || (c == ']' && open != '[') || (c == '}' && open != '{')) return false;
        }
    }
    return true;
}`,
    question: 'Which input does this get wrong?',
    correct: '"((" returns true, because the last line never checks that the stack is empty.',
    wrong: ['"()" returns false.', '")(" throws an exception.', '"[]{}" returns false.'],
    explain: 'Openers left on the stack were never closed. The method must end with return stack.isEmpty().',
  },
  why: {
    question: 'Why must a closer match the top and not any opener on the stack?',
    correct: 'Brackets nest: the most recent unclosed opener must close first.',
    wrong: ['The top is the oldest opener.', 'Only the top can be read from a Java stack, otherwise any opener would do.', 'Matching the top is faster but either is correct.'],
    explain: 'In "([)]" the ) arrives while [ is still open. Closing the ( underneath would cross the brackets.',
  },
  pseudo: {
    decisions: [
      { label: 'push each opener', any: [/(opener|open|opening|left).{0,40}(push|add|put|stack)|(push|add|put).{0,40}(opener|open|opening|left)/] },
      { label: 'a closer must match the top (pop it), or fail', any: [/(closer|close|closing|right).{0,80}(match|pair|same type|top)/] },
      { label: 'false when nothing is open for a closer', any: [/empty.{0,60}(false|invalid|fail)|(false|invalid|fail).{0,60}empty|nothing (to match|open)/] },
      { label: 'valid only if the stack is empty at the end', any: [/(end|finish|after|last).{0,80}(empty)|empty.{0,40}(end|finish|after)|stack is empty|isempty/] },
    ],
  },
  javaCheck: {
    must: [USES_STACK, must(/isEmpty\s*\(\s*\)|size\s*\(\s*\)\s*==\s*0|top\s*==\s*(-1|0)/, 'Check whether the stack is empty.')],
    custom(c) {
      const tail = c.slice(c.lastIndexOf('return'));
      if (!/return\s+(\w+\s*\.\s*isEmpty\s*\(\s*\)|\w+\s*\.\s*size\s*\(\s*\)\s*==\s*0|top\s*==\s*(-1|0)|size\s*==\s*0)/.test(tail)) {
        return 'The last return must check the stack is empty: openers left over were never closed.';
      }
      return null;
    },
  },
};

// ---------------------------------------------------------------- Min stack (sparse shape traced; both shapes accepted in Java)

const msRes = (main: number[], mins: number[], ret?: string) => `main ${stackWords(main)} | min ${stackWords(mins)}${ret ? ` | returns ${ret}` : ''}`;

export const minStack: Problem<Op[], number[]> = {
  id: 'min-stack',
  pattern: 'stack',
  title: 'Min stack',
  level: 'Medium',
  summary: 'The current minimum is always a pop away.',
  takeaway: 'A second stack keeps each minimum. Push a value there when it is <= the current min; pop it only when the popped value equals it.',
  defaultInput: 'push 6, push 2, push 4, push 2, getMin, pop, getMin, pop, pop, getMin',
  secondInput: 'push 3, push 3, pop, getMin',
  custom: true,
  inputHint: 'push N, pop, getMin. Example: push 5, push 1, getMin, pop, getMin',
  parse: (t) => parseOps(t, true, 10),
  trace(ops) {
    const main: number[] = [];
    const mins: number[] = [];
    const out: number[] = [];
    const steps: Step[] = [];
    const pic = (a: number[], m: number[], r?: string) => [stack(a, 'main'), stack(m, 'min'), ...(r ? [note(r)] : [])];
    ops.forEach((o, k) => {
      const a = [...main];
      const m = [...mins];
      const cur = m[m.length - 1];
      if (o.op === 'push') {
        const both = m.length === 0 || o.v <= cur;
        const afterA = [...a, o.v];
        const afterM = both ? [...m, o.v] : m;
        const correct = both
          ? { text: m.length === 0 ? `Push ${o.v} on main and on min (min is empty).` : `Push ${o.v} on main and on min: ${o.v} <= current min ${cur}.`, result: msRes(afterA, afterM) }
          : { text: `Push ${o.v} on main only: ${o.v} > current min ${cur}.`, result: msRes(afterA, afterM) };
        const cands: Option[] = both
          ? [
              { text: m.length === 0 ? `Push ${o.v} on main only.` : `Push ${o.v} on main only: ${o.v} is not smaller than ${cur}.`, result: msRes(afterA, m) },
              { text: `Push ${o.v} on min only.`, result: msRes(a, [...m, o.v]) },
              ...(m.length ? [{ text: `Push ${o.v} on main and replace min's top with ${o.v}.`, result: msRes(afterA, [...m.slice(0, -1), o.v]) }] : []),
            ]
          : [
              { text: `Push ${o.v} on main and on min.`, result: msRes(afterA, [...m, o.v]) },
              { text: `Push ${o.v} on min only.`, result: msRes(a, [...m, o.v]) },
              { text: `Push ${o.v} on main and pop min's top.`, result: msRes(afterA, m.slice(0, -1)) },
            ];
        steps.push({
          at: `operation ${k + 1}: push ${o.v}`,
          context: m.length ? `Current min (top of min) is ${cur}.` : 'Both stacks are empty.',
          before: pic(a, m),
          after: pic(afterA, afterM),
          afterContext: `main ${stackWords(afterA)}, min ${stackWords(afterM)}.`,
          options: options(correct, cands),
          explain: both
            ? `${o.v} is a new minimum or ties it. A tie must go on min too, or popping one copy would lose the min.`
            : `${o.v} is bigger than the current min ${cur}, so it can never be the min while ${cur} is below it.`,
          key: true,
        });
        main.push(o.v);
        if (both) mins.push(o.v);
      } else if (o.op === 'pop') {
        const v = a[a.length - 1];
        const both = v === cur;
        const afterA = a.slice(0, -1);
        const afterM = both ? m.slice(0, -1) : m;
        const correct = both
          ? { text: `Pop ${v} from main, and pop min too: ${v} equals the current min.`, result: msRes(afterA, afterM) }
          : { text: `Pop ${v} from main only: ${v} is not the current min ${cur}.`, result: msRes(afterA, afterM) };
        const cands: Option[] = both
          ? [
              { text: `Pop ${v} from main only.`, result: msRes(afterA, m) },
              { text: `Pop min only.`, result: msRes(a, m.slice(0, -1)) },
              { text: 'Pop main and clear min.', result: msRes(afterA, []) },
            ]
          : [
              { text: `Pop ${v} from main and pop min too (always pop both).`, result: msRes(afterA, m.slice(0, -1)) },
              { text: 'Pop min only.', result: msRes(a, m.slice(0, -1)) },
              { text: `Pop main, then push ${v} on min.`, result: msRes(afterA, [...m, v]) },
            ];
        steps.push({
          at: `operation ${k + 1}: pop`,
          context: `main top is ${v}; current min is ${cur}.`,
          before: pic(a, m),
          after: pic(afterA, afterM),
          afterContext: `main ${stackWords(afterA)}, min ${stackWords(afterM)}.`,
          options: options(correct, cands),
          explain: both
            ? `${v} was pushed on min when it arrived (it was <= the min then), so it leaves min now.`
            : `${v} never went on min (it was bigger than the min when pushed), so min stays.`,
          key: true,
        });
        main.pop();
        if (both) mins.pop();
      } else {
        out.push(cur);
        steps.push({
          at: `operation ${k + 1}: getMin`,
          context: `main ${stackWords(a)}, min ${stackWords(m)}.`,
          before: pic(a, m),
          after: pic(a, m, `getMin returns **${cur}**.`),
          afterContext: `getMin returns ${cur}; nothing moves.`,
          options: options({ text: `Return the top of min: ${cur}.`, result: msRes(a, m, String(cur)) }, [
            { text: `Return the top of main: ${a[a.length - 1]}.`, result: msRes(a, m, String(a[a.length - 1])) },
            { text: `Pop min and return ${cur}.`, result: msRes(a, m.slice(0, -1), String(cur)) },
            { text: `Return the bottom of main: ${a[0]}.`, result: msRes(a, m, String(a[0])) + ' (bottom)' },
          ]),
          explain: 'The top of min is the smallest value still on main. Reading it is O(1) and changes nothing.',
          key: a[a.length - 1] !== cur,
        });
      }
    });
    return { steps, result: out };
  },
  solve(ops) {
    const s: number[] = [];
    const out: number[] = [];
    for (const o of ops) {
      if (o.op === 'push') s.push(o.v);
      else if (o.op === 'pop') s.pop();
      else out.push(Math.min(...s));
    }
    return out;
  },
  hint: 'A value that ties the current min still has to be remembered.',
  java: `class MinStack {
    private final Deque<Integer> stack = new ArrayDeque<>();
    private final Deque<Integer> mins = new ArrayDeque<>();

    void push(int x) {
        stack.push(x);
        if (mins.isEmpty() || x <= mins.peek()) mins.push(x);
    }
    void pop() {
        int x = stack.pop();
        if (x == mins.peek()) mins.pop();
    }
    int top() { return stack.peek(); }
    int getMin() { return mins.peek(); }
}`,
  bug: {
    code: `void push(int x) {
    stack.push(x);
    if (mins.isEmpty() || x < mins.peek()) mins.push(x);
}
void pop() {
    int x = stack.pop();
    if (x == mins.peek()) mins.pop();
}`,
    question: 'push 3, push 3, pop, getMin. What happens?',
    correct: 'The second 3 is not pushed on mins (3 < 3 is false), so the pop removes the only 3 from mins and getMin breaks.',
    wrong: ['getMin returns 3, which is right.', 'pop throws because stack is empty.', 'mins holds 3, 3 and getMin returns 3.'],
    explain: 'A tie must go on mins too. Use x <= mins.peek().',
  },
  why: {
    question: 'Why does pop remove from min only when the popped value equals the min top?',
    correct: 'Only values that were <= the min when pushed went on min, so only they should leave it.',
    wrong: ['To save time; popping both is also correct here.', 'Because min is sorted largest first.', 'Because getMin pops min on every call.'],
    explain: 'In the sparse shape, min holds a subset of main. Pop it only when that exact value leaves main.',
  },
  pseudo: {
    decisions: [
      { label: 'keep a second stack of minimums', any: [/(second|another|extra|min|minimum|helper|auxiliary)\s*(stack|list)|stack of (min|minimum)s?|running min/] },
      { label: 'when pushing, update the min stack', any: [/(<=|less than or equal|smaller or equal|at most|ties?|equal|not bigger|no bigger|running min|min\(|minimum of)/] },
      { label: 'when popping, keep the min stack in step', any: [/pop.{0,80}(min|minimum)|(min|minimum).{0,80}pop/] },
      { label: 'getMin reads the min stack top', any: [/(getmin|get min|minimum|min).{0,60}(top|peek|last)/] },
    ],
  },
  javaCheck: {
    must: [must(/\bpush\s*\(/, 'Write push.'), must(/\bpop\s*\(/, 'Write pop.'), must(/getMin\s*\(/, 'Write getMin.')],
    custom(c) {
      const push = methodBody(c, 'push');
      const pop = methodBody(c, 'pop');
      if (!push || !pop) return 'Write push and pop as methods.';
      const parallel = /Math\s*\.\s*min\s*\(|\?\s*[^:]+:/.test(push);
      const pushes = (push.match(/\.\s*(push|addFirst|offerFirst|add)\s*\(/g) ?? []).length;
      const popHasIf = /\bif\s*\(/.test(pop) && /(peek|equals|==)/.test(pop);
      if (parallel) {
        if (pushes < 2) return 'With a running min, push on both stacks every time.';
        if (popHasIf) return 'With a running min, pop both stacks together every time.';
        return null;
      }
      const ifc = /\bif\s*\(([^{;]*)\)/.exec(push)?.[1] ?? '';
      if (!ifc) return 'push needs a condition for the min stack (x <= min top), or a running min that is pushed every time.';
      if (/(<=|>=)/.test(ifc) === false && /[<>]/.test(ifc)) return 'A strict < drops an equal min: after push 3, push 3, pop, the min would be lost. Use <=.';
      if (!popHasIf) return 'In the sparse shape, pop the min stack only when the popped value equals its top. Popping both every time loses a min.';
      return null;
    },
  },
};

// ---------------------------------------------------------------- Reverse Polish notation

const OPS = ['+', '-', '*', '/'];
const applyOp = (a: number, b: number, o: string) => (o === '+' ? a + b : o === '-' ? a - b : o === '*' ? a * b : Math.trunc(a / b));
const rpnRes = (st: (number | string)[]) => `stack ${stackWords(st)}`;

export const reversePolish: Problem<string[], number> = {
  id: 'reverse-polish',
  pattern: 'stack',
  title: 'Reverse Polish notation',
  level: 'Medium',
  summary: 'Numbers wait on the stack; an operator pops its operands.',
  takeaway: 'An operator pops b first, then a, and pushes a op b. Order matters for - and /.',
  defaultInput: '8 3 - 4 2 / *',
  secondInput: '9 4 -',
  custom: true,
  inputHint: 'Tokens separated by spaces: whole numbers and + - * /. Example: 6 1 - 2 *',
  parse(t) {
    const toks = t.trim().split(/\s+/).filter(Boolean);
    if (toks.length < 3) return { ok: false, error: 'Write at least two numbers and one operator.' };
    if (toks.length > 9) return { ok: false, error: 'At most 9 tokens.' };
    const st: number[] = [];
    for (const k of toks) {
      if (/^-?\d{1,3}$/.test(k)) st.push(Number(k));
      else if (OPS.includes(k)) {
        if (st.length < 2) return { ok: false, error: `"${k}" needs two numbers before it.` };
        const b = st.pop()!;
        const a = st.pop()!;
        if (k === '/' && b === 0) return { ok: false, error: 'That divides by zero.' };
        st.push(applyOp(a, b, k));
      } else return { ok: false, error: `"${k}" is not a number or + - * /.` };
    }
    if (st.length !== 1) return { ok: false, error: 'The expression leaves more than one number. Add an operator.' };
    return { ok: true, value: toks };
  },
  trace(toks) {
    const st: number[] = [];
    const steps: Step[] = [];
    const pic = (i: number, s: (number | string)[]) => [
      arr(toks, { pointers: i < toks.length ? [{ i, label: 'i' }] : [], tones: tones(toks.length, Object.fromEntries(toks.map((_, k) => [k, k < i ? 'g' : k === i ? 'w' : 'm']))), index: false }),
      stack(s),
    ];
    toks.forEach((k, i) => {
      const before = [...st];
      if (OPS.includes(k)) {
        const b = before[before.length - 1];
        const a = before[before.length - 2];
        const v = applyOp(a, b, k);
        const after = [...before.slice(0, -2), v];
        const sw = applyOp(b, a, k);
        steps.push({
          at: `i = ${i} ('${k}')`,
          context: `Stack: ${stackWords(before)} (top ${b}).`,
          before: pic(i, before),
          after: pic(i + 1, after),
          afterContext: `${a} ${k} ${b} = ${v} is on top. Stack: ${stackWords(after)}.`,
          options: options({ text: `Pop b = ${b}, pop a = ${a}, push a ${k} b = ${v}.`, result: rpnRes(after) }, [
            ...(b !== 0 ? [{ text: `Pop ${b}, pop ${a}, push ${b} ${k} ${a} = ${sw}.`, result: rpnRes([...before.slice(0, -2), sw]) }] : []),
            { text: `Push '${k}' on the stack.`, result: rpnRes([...before, k]) },
            { text: `Pop ${b} and ${a}; push nothing.`, result: rpnRes(before.slice(0, -2)) },
            ...(before.length >= 3 ? [{ text: `Apply '${k}' to the two bottom values.`, result: rpnRes([applyOp(before[0], before[1], k), ...before.slice(2)]) }] : []),
          ]),
          explain: `The top is the right operand. ${a} was pushed first, so it is the left one: ${a} ${k} ${b} = ${v}.`,
          key: true,
        });
        st.splice(st.length - 2, 2, v);
      } else {
        const n = Number(k);
        const after = [...before, n];
        steps.push({
          at: `i = ${i} (${k})`,
          context: `Stack: ${stackWords(before)}.`,
          before: pic(i, before),
          after: pic(i + 1, after),
          afterContext: `${k} waits on top. Stack: ${stackWords(after)}.`,
          options: options({ text: `Push ${k}: it waits for an operator.`, result: rpnRes(after) }, [
            ...(before.length ? [{ text: `Add ${k} to the top value.`, result: rpnRes([...before.slice(0, -1), before[before.length - 1] + n]) }] : []),
            { text: `Skip ${k} until an operator comes.`, result: rpnRes(before) + ' (skipped)' },
            ...(before.length ? [{ text: `Replace the top with ${k}.`, result: rpnRes([...before.slice(0, -1), n]) }] : []),
          ]),
          explain: 'A number cannot be used yet. It waits until an operator needs it.',
          key: false,
        });
        st.push(n);
      }
    });
    return { steps, result: st[0] };
  },
  solve(toks) {
    // Independent: recursive descent from the right end.
    let p = toks.length - 1;
    const ev = (): number => {
      const k = toks[p--];
      if (!OPS.includes(k)) return Number(k);
      const b = ev();
      const a = ev();
      return applyOp(a, b, k);
    };
    return ev();
  },
  hint: 'The value on top was pushed last. Is it the left or the right operand?',
  java: `int evalRPN(String[] tokens) {
    Deque<Integer> stack = new ArrayDeque<>();
    for (String t : tokens) {
        switch (t) {
            case "+" -> stack.push(stack.pop() + stack.pop());
            case "*" -> stack.push(stack.pop() * stack.pop());
            case "-" -> { int b = stack.pop(), a = stack.pop(); stack.push(a - b); }
            case "/" -> { int b = stack.pop(), a = stack.pop(); stack.push(a / b); }
            default -> stack.push(Integer.parseInt(t));
        }
    }
    return stack.pop();
}`,
  bug: {
    code: `case "-" -> stack.push(stack.pop() - stack.pop());`,
    question: 'For "8 3 -", what does this push?',
    correct: '-5: the first pop is 3 (the right operand), so it computes 3 - 8.',
    wrong: ['5, which is right.', '11, because - adds here.', 'It throws: two pops in one expression are not allowed.'],
    explain: 'Java evaluates left to right, so the first pop() is the top: the right operand. Pop b first, then a, and push a - b.',
  },
  why: {
    question: 'Why pop b before a?',
    correct: 'The right operand was pushed last, so it is on top.',
    wrong: ['Pop order never matters.', 'a is always the larger value.', 'The stack is read from the bottom.'],
    explain: 'In "8 3 -", 3 is pushed after 8, so 3 comes off first. That makes 3 the right operand: 8 - 3.',
  },
  pseudo: {
    decisions: [
      { label: 'push numbers', any: [/(number|operand|digit|value|integer).{0,40}(push|add|put|stack)|(push|add|put).{0,40}(number|operand|digit|integer)/] },
      { label: 'an operator pops two values', any: [/(operator|sign|symbol|\+|-).{0,80}(pop|remove|take).{0,40}(two|2|both|b.{0,10}a|a.{0,10}b)|pop (two|2|both)/] },
      { label: 'apply in the right order (a op b, b popped first) and push the result', any: [/a\s*(op|operator|[-+*/])\s*b|(first|top).{0,30}(right|second operand)|(second|left).{0,30}(left|first operand)|order/] },
      { label: 'the answer is what remains', any: [/(return|answer|result).{0,40}(top|last|remain|only|pop)|(top|remaining|last).{0,30}(is the|as the).{0,10}(answer|result)/] },
    ],
  },
  javaCheck: {
    must: [USES_STACK, must(/parseInt|valueOf/, 'Turn number tokens into ints (Integer.parseInt).')],
    mustNot: [must(/push\s*\(\s*\w+\s*\.\s*pop\s*\(\s*\)\s*[-/]\s*\w+\s*\.\s*pop\s*\(\s*\)\s*\)/, 'pop() - pop() computes b - a: the first pop is the right operand. Pop b, then a, and push a - b.')],
    custom(c) {
      if (!/[-/]/.test(c.replace(/->/g, ''))) return 'Handle - and / as well as + and *.';
      return null;
    },
  },
};

export { HAS_WHILE_POP };
