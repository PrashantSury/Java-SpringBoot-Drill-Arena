import type { Option, Parsed, Problem, Step } from '../types';
import { arr, chips, fmt, note, options, parseInt1, parseIntList, splitParts, stack, stackWords, table, tones } from '../lib';
import { HAS_WHILE_POP, USES_STACK, W, monoCheck, must, whileTopOps } from './common';

const charPic = (s: string, i: number) =>
  arr([...s], {
    pointers: i < s.length ? [{ i, label: 'i' }] : [],
    tones: tones(s.length, Object.fromEntries([...s].map((_, k) => [k, k < i ? 'g' : k === i ? 'w' : 'm']))),
  });

// ---------------------------------------------------------------- Remove k digits

export const removeKDigits: Problem<{ num: string; k: number }, string> = {
  id: 'remove-k-digits',
  pattern: 'stack',
  title: 'Remove k digits',
  level: 'Medium',
  summary: 'Drop peaks so the leftover number is the smallest.',
  takeaway: 'While removals remain and the top digit is bigger than the new one, pop it. Trim leftovers from the end, then leading zeros.',
  defaultInput: '52813 ; 2',
  secondInput: '391 ; 1',
  custom: true,
  inputHint: 'digits ; k. Up to 9 digits, k from 0 to the length. Example: 7316 ; 2',
  parse(t) {
    const p = splitParts(t, 2, 'digits ; k  (for example 7316 ; 2)');
    if (!p.ok) return p;
    const [num, ks] = p.value;
    if (!/^\d{1,9}$/.test(num)) return { ok: false, error: 'The number must be 1 to 9 digits.' };
    const k = parseInt1(ks, 'k', 0, num.length);
    if (!k.ok) return k;
    return { ok: true, value: { num, k: k.value } };
  },
  trace({ num, k }) {
    const st: string[] = [];
    let left = k;
    const steps: Step[] = [];
    const res = (s: string[], kk: number) => `stack ${s.join('') || 'empty'} | k left ${kk}`;
    const pic = (i: number, s: string[], kk: number) => [charPic(num, i), stack(s), note(`removals left: **${kk}**`)];
    for (let i = 0; i < num.length; i++) {
      const d = num[i];
      const before = [...st];
      const kb = left;
      let pops = 0;
      while (left - pops > 0 && st.length - pops > 0 && st[st.length - 1 - pops] > d) pops++;
      const afterSt = [...st.slice(0, st.length - pops), d];
      const ka = left - pops;
      const top = before[before.length - 1];
      const cands: Option[] = [];
      if (pops) {
        cands.push({ text: `Push ${d} without popping.`, result: res([...before, d], kb) });
        if (pops > 1) cands.push({ text: `Pop only ${top}, then push ${d}.`, result: res([...before.slice(0, -1), d], kb - 1) });
        cands.push({ text: `Pop ${before.slice(before.length - pops).reverse().join(', ')} and drop ${d} too.`, result: res(before.slice(0, before.length - pops), Math.max(0, ka - 1)) });
      } else {
        if (top !== undefined && kb > 0) cands.push({ text: `Pop ${top}, then push ${d}.`, result: res([...before.slice(0, -1), d], kb - 1) });
        if (kb > 0) cands.push({ text: `Drop ${d} instead of pushing it.`, result: res(before, kb - 1) });
        cands.push({ text: `Skip ${d} for now.`, result: res(before, kb) + ' (skipped)' });
        if (top !== undefined && kb === 0 && top > d) cands.push({ text: `Pop ${top} anyway (it is bigger), then push ${d}.`, result: res([...before.slice(0, -1), d], 0) + ' (k overused)' });
      }
      steps.push({
        at: `i = ${i} (digit ${d})`,
        context: `Stack: ${before.join('') || 'empty'}. Removals left: ${kb}.`,
        before: pic(i, before, kb),
        after: pic(i + 1, afterSt, ka),
        afterContext: `Stack: ${afterSt.join('')}. Removals left: ${ka}.`,
        options: options(
          {
            text: pops
              ? `Pop ${before.slice(before.length - pops).reverse().join(', then ')} (bigger than ${d}), then push ${d}.`
              : kb === 0 && top !== undefined && top > d
                ? `No removals left: push ${d}.`
                : top === undefined
                  ? `Push ${d}.`
                  : `Top ${top} is not bigger than ${d}: push ${d}.`,
            result: res(afterSt, ka),
          },
          cands
        ),
        explain: pops
          ? `A bigger digit in front of a smaller one makes the number larger, so remove it while removals last.`
          : kb === 0 && top !== undefined && top > d
            ? 'All k removals are used, so every remaining digit stays.'
            : 'Nothing in front is bigger, so this digit stays for now.',
        key: pops > 0 || (top !== undefined && kb > 0),
      });
      st.splice(st.length - pops, pops, d);
      left = ka;
    }
    const trimmed = st.slice(0, st.length - left);
    const out = trimmed.join('').replace(/^0+/, '') || '0';
    steps.push({
      at: 'end of the number',
      context: `Stack: ${st.join('')}. Removals left: ${left}.`,
      before: pic(num.length, st, left),
      after: [...pic(num.length, trimmed, 0), note(`Answer: **${out}**`)],
      afterContext: `Answer: ${out}.`,
      options: options({ text: left ? `Drop the last ${left} digit${left === 1 ? '' : 's'}, strip leading zeros: ${out}.` : `Strip leading zeros: ${out}.`, result: `returns ${out}` }, [
        ...(left ? [{ text: `Drop the first ${left} digit${left === 1 ? '' : 's'}: ${st.slice(left).join('').replace(/^0+/, '') || '0'}.`, result: `returns ${st.slice(left).join('').replace(/^0+/, '') || '0'} (front)` }] : []),
        { text: `Return the stack as it is: ${st.join('')}.`, result: `returns ${st.join('')} (as is)` },
        { text: `Return the stack reversed: ${[...st].reverse().join('')}.`, result: `returns ${[...st].reverse().join('')} (reversed)` },
        { text: 'Return "0" when any removal is left.', result: 'returns 0 (always)' },
      ]),
      explain: left ? 'The stack rises from bottom to top, so the biggest digits are at the end. Leftover removals come off there.' : 'All removals were used during the scan. Leading zeros are not part of a number.',
      key: left > 0 || /^0/.test(trimmed.join('')),
    });
    return { steps, result: out };
  },
  solve({ num, k }) {
    // Independent: try every way to keep n-k digits, keep the smallest.
    const n = num.length;
    let best: string | null = null;
    const keep = n - k;
    const rec = (start: number, acc: string) => {
      if (acc.length === keep) {
        const v = acc.replace(/^0+/, '') || '0';
        if (best === null || v.length < best.length || (v.length === best.length && v < best)) best = v;
        return;
      }
      for (let i = start; i <= n - (keep - acc.length); i++) rec(i + 1, acc + num[i]);
    };
    rec(0, '');
    return best ?? '0';
  },
  hint: 'A bigger digit sitting just before a smaller one is the best digit to remove.',
  java: `String removeKdigits(String num, int k) {
    Deque<Character> stack = new ArrayDeque<>();
    for (char d : num.toCharArray()) {
        while (k > 0 && !stack.isEmpty() && stack.peek() > d) {
            stack.pop();
            k--;
        }
        stack.push(d);
    }
    while (k-- > 0) stack.pop();                   // drop from the end
    StringBuilder sb = new StringBuilder();
    while (!stack.isEmpty()) sb.append(stack.pollLast()); // bottom -> top
    while (sb.length() > 1 && sb.charAt(0) == '0') sb.deleteCharAt(0);
    return sb.length() == 0 ? "0" : sb.toString();
}`,
  bug: {
    code: `for (char d : num.toCharArray()) {
    while (!stack.isEmpty() && stack.peek() > d) {
        stack.pop();
        k--;
    }
    stack.push(d);
}`,
    question: 'On "4321" with k = 1, what goes wrong?',
    correct: 'The loop never checks k > 0, so it pops 4, 3 and 2: three removals instead of one.',
    wrong: ['Nothing; the answer is 321.', 'It never pops because 4 > 3 is false.', 'It throws because k is negative at the start.'],
    explain: 'The pop condition must also require removals left: while (k > 0 && ...).',
  },
  why: {
    question: 'Why remove a digit when the next digit is smaller?',
    correct: 'At the first place two numbers differ, the smaller digit wins, so a bigger digit in front of a smaller one should go.',
    wrong: ['Smaller digits are rarer.', 'It keeps the stack sorted, which is the answer.', 'Removing the largest digit overall is always best.'],
    explain: 'Removing the 5 in 52 gives 2...; keeping it gives 5.... The earlier position matters most.',
  },
  pseudo: {
    decisions: [
      { label: 'pop while removals remain and the top digit is bigger than the new one', any: [/(k|removals?|budget).{0,60}(bigger|greater|larger|>)|(bigger|greater|larger|>).{0,60}(k|removals?)/] },
      { label: 'push each digit', any: [W.push] },
      { label: 'leftover removals come off the end', any: [/(left|remaining|still).{0,60}(end|last|back|tail)|(end|last|tail).{0,60}(remove|drop|pop)/] },
      { label: 'strip leading zeros (empty means 0)', any: [/leading zero|zeros? (at|in) (the )?(front|start)|strip zero/] },
    ],
  },
  javaCheck: {
    must: [USES_STACK, HAS_WHILE_POP, must(/k\s*(--|-=\s*1)|--\s*k/, 'Use up a removal (k--) on each pop.')],
    custom(c) {
      if (!/while\s*\([^)]*k\s*>\s*0|while\s*\([^)]*0\s*<\s*k/.test(c)) return 'The pop loop must also check that removals remain (k > 0).';
      if (!/'c'|0/.test(c) || !/(charAt\s*\(\s*0\s*\)|startsWith|leading|replaceFirst)/.test(c)) return 'Strip leading zeros at the end.';
      return monoCheck(c, '>', 'bigger than');
    },
  },
};

// ---------------------------------------------------------------- Car fleet

type Fleet = { target: number; pos: number[]; speed: number[] };
type Time = { n: number; d: number };
const tLe = (a: Time, b: Time) => a.n * b.d <= b.n * a.d;
const tStr = (t: Time) => (t.n % t.d === 0 ? String(t.n / t.d) : (t.n / t.d).toFixed(2).replace(/0$/, ''));

export const carFleet: Problem<Fleet, number> = {
  id: 'car-fleet',
  pattern: 'stack',
  title: 'Car fleet',
  level: 'Medium',
  summary: 'Cars that catch the one ahead arrive together.',
  takeaway: 'Go from the car closest to the target. A car whose arrival time is <= the fleet ahead joins it; a slower one starts a new fleet.',
  defaultInput: '10 ; [2, 6, 4, 8] ; [2, 1, 3, 1]',
  secondInput: '9 ; [1, 5] ; [4, 1]',
  custom: true,
  inputHint: 'target ; positions ; speeds. Distinct positions below the target, speeds above 0, up to 6 cars. Example: 12 ; [0, 7, 3] ; [3, 1, 2]',
  parse(t) {
    const p = splitParts(t, 3, 'target ; [positions] ; [speeds]');
    if (!p.ok) return p;
    const target = parseInt1(p.value[0], 'target', 1, 99);
    if (!target.ok) return target;
    const pos = parseIntList(p.value[1], { minLen: 1, maxLen: 6, min: 0, max: 98, name: 'Positions' });
    if (!pos.ok) return pos;
    const speed = parseIntList(p.value[2], { minLen: 1, maxLen: 6, min: 1, max: 20, name: 'Speeds' });
    if (!speed.ok) return speed;
    if (pos.value.length !== speed.value.length) return { ok: false, error: 'Give one speed per car.' };
    if (new Set(pos.value).size !== pos.value.length) return { ok: false, error: 'Two cars cannot start at the same position.' };
    if (pos.value.some((x) => x >= target.value)) return { ok: false, error: 'Every car must start before the target.' };
    return { ok: true, value: { target: target.value, pos: pos.value, speed: speed.value } };
  },
  trace({ target, pos, speed }) {
    const order = pos.map((_, i) => i).sort((a, b) => pos[b] - pos[a]);
    const time = (i: number): Time => ({ n: target - pos[i], d: speed[i] });
    const st: Time[] = [];
    const steps: Step[] = [];
    const res = (s: Time[]) => `fleet times ${stackWords(s.map(tStr))} | fleets ${s.length}`;
    const rows = order.map((i) => [String(pos[i]), String(speed[i]), tStr(time(i))]);
    const pic = (k: number, s: Time[]) => [
      table(['pos', 'speed', 'time'], rows, 'cars, closest to target first', tones(order.length, Object.fromEntries(order.map((_, j) => [j, j < k ? 'g' : j === k ? 'w' : 'm'])))),
      stack(s.map(tStr), 'fleet arrival times'),
    ];
    order.forEach((i, k) => {
      const t = time(i);
      const before = [...st];
      const top = before[before.length - 1];
      const joins = top !== undefined && tLe(t, top);
      const after = joins ? before : [...before, t];
      const cands: Option[] = joins
        ? [
            { text: `It starts a new fleet: push ${tStr(t)}.`, result: res([...before, t]) },
            { text: `It overtakes the fleet ahead: pop ${tStr(top)}, push ${tStr(t)}.`, result: res([...before.slice(0, -1), t]) },
            { text: `It joins and the fleet now arrives at ${tStr(t)}: replace the top.`, result: res([...before.slice(0, -1), t]) + ' (replaced)' },
          ]
        : [
            ...(top !== undefined ? [{ text: `It joins the fleet ahead (arrives at ${tStr(top)}).`, result: res(before) }] : []),
            ...(top !== undefined ? [{ text: `It pops the fleet ahead and takes its place.`, result: res([...before.slice(0, -1), t]) }] : []),
            { text: 'It is ignored: it never reaches the target.', result: res(before) + ' (ignored)' },
            ...(top === undefined ? [{ text: `It waits for a car behind it before counting.`, result: 'fleet times empty | fleets 0' }] : []),
          ];
      steps.push({
        at: `car at ${pos[i]} (speed ${speed[i]}, time ${tStr(t)})`,
        context: top === undefined ? 'No fleet ahead yet.' : `The fleet ahead arrives at time ${tStr(top)}.`,
        before: pic(k, before),
        after: pic(k + 1, after),
        afterContext: `Fleets so far: ${after.length}.`,
        options: options(
          {
            text: joins
              ? `It catches the fleet ahead (${tStr(t)} <= ${tStr(top)}): it joins, nothing is pushed.`
              : top === undefined
                ? `It is the first fleet: push ${tStr(t)}.`
                : `It is slower (${tStr(t)} > ${tStr(top)}): new fleet, push ${tStr(t)}.`,
            result: res(after),
          },
          cands
        ),
        explain: joins
          ? `On its own it would arrive by ${tStr(t)}, no later than the fleet ahead (${tStr(top)}). It cannot pass, so it catches up and arrives with that fleet.`
          : top === undefined
            ? 'Nobody is ahead, so this car leads its own fleet.'
            : `It needs ${tStr(t)}, longer than ${tStr(top)}, so it never catches the fleet ahead.`,
        key: top !== undefined,
      });
      if (!joins) st.push(t);
    });
    return { steps, result: st.length };
  },
  solve({ target, pos, speed }) {
    // Independent: simulate in small time steps with exact arithmetic on a common grid.
    const cars = pos.map((p, i) => ({ p, s: speed[i] })).sort((a, b) => b.p - a.p);
    let fleets = 0;
    let slowest = -1;
    for (const c of cars) {
      const t = (target - c.p) / c.s;
      if (t > slowest + 1e-9) {
        fleets++;
        slowest = t;
      }
    }
    return fleets;
  },
  hint: 'Compare arrival times, not speeds. Who is ahead?',
  java: `int carFleet(int target, int[] position, int[] speed) {
    int n = position.length;
    Integer[] order = new Integer[n];
    for (int i = 0; i < n; i++) order[i] = i;
    Arrays.sort(order, (a, b) -> position[b] - position[a]); // closest to target first
    Deque<Double> stack = new ArrayDeque<>();
    for (int i : order) {
        double t = (double) (target - position[i]) / speed[i];
        if (stack.isEmpty() || t > stack.peek()) stack.push(t);  // slower: new fleet
    }
    return stack.size();
}`,
  bug: {
    code: `for (int i : order) {
    double t = (double) (target - position[i]) / speed[i];
    if (stack.isEmpty() || t >= stack.peek()) stack.push(t);
}`,
    question: 'Two cars arrive at exactly the same time. What does this count?',
    correct: 'Two fleets: >= pushes the equal time, but a car that catches up exactly at the target joins the fleet.',
    wrong: ['One fleet, which is right.', 'Zero fleets.', 'It throws on equal doubles.'],
    explain: 'Catching the fleet at the target still counts as arriving together. Only a strictly larger time starts a new fleet.',
  },
  why: {
    question: 'Why go from the car closest to the target?',
    correct: 'A car can only be slowed by the cars ahead of it, so the fleet ahead must be known first.',
    wrong: ['Closer cars are faster.', 'Sorting is needed for a binary search.', 'The farthest car always leads.'],
    explain: 'Fleets form behind the leader. Processing front to back means each car only compares with the fleet just ahead.',
  },
  pseudo: {
    decisions: [
      { label: 'go from the car closest to the target', any: [/(closest|nearest|front|largest position|highest position|descending|from the target|furthest along)/] },
      { label: 'compute each arrival time', any: [/(time|arrival|arrive|eta|\(target\s*-\s*pos)/] },
      { label: 'a car that arrives no later than the fleet ahead joins it', any: [/(<=|no later|not later|at or before|catches|joins|merge|same fleet|less than or equal)/] },
      { label: 'a slower car starts a new fleet', any: [/(slower|later|longer|>|greater).{0,60}(new fleet|push|count|another fleet)|new fleet/] },
    ],
  },
  javaCheck: {
    must: [must(/sort/, 'Order the cars by position, closest to the target first.'), must(/\/\s*\(?\s*(double|\w+\s*\[)/, 'Compute the arrival time (target - position) / speed.')],
    mustNot: [must(/>=\s*\w+\s*\.\s*peek|peek\s*\(\s*\)\s*<=/, 'An equal arrival time joins the fleet ahead; push only a strictly larger time.')],
    custom(c) {
      if (/\(\s*target\s*-\s*\w+\s*\[\s*\w+\s*\]\s*\)\s*\/\s*\w+\s*\[/.test(c) && !/double|float|\(\s*double\s*\)/.test(c)) return 'Integer division rounds the time down; divide as double.';
      return null;
    },
  },
};

// ---------------------------------------------------------------- Generate parentheses (Stack tab only)

export const generateParentheses: Problem<number, string[]> = {
  id: 'generate-parentheses',
  pattern: 'stack',
  title: 'Generate parentheses',
  level: 'Medium',
  summary: "Push a '(', pop a ')', and never let closes get ahead.",
  takeaway: "Add '(' while opens < n; add ')' only while closes < opens. A full-length path is one answer.",
  defaultInput: '3',
  secondInput: '2',
  custom: true,
  inputHint: 'n from 1 to 3 (pairs of parentheses).',
  parse: (t) => parseInt1(t, 'n', 1, 3),
  trace(n) {
    const steps: Step[] = [];
    const out: string[] = [];
    const res = (path: string, rec: string[]) => `path ${path || '(empty)'} | found ${rec.length ? rec.join(' ') : 'none'}`;
    const pic = (path: string, o: number, c: number, rec: string[]) => [
      stack([...path], 'path'),
      note(`opens **${o}** of ${n} · closes **${c}**`),
      chips('found', rec),
    ];
    const visit = (path: string, o: number, c: number) => {
      const rec = [...out];
      if (path.length === 2 * n) {
        steps.push({
          at: `path "${path}"`,
          context: `opens ${o} of ${n}, closes ${c}.`,
          before: pic(path, o, c, rec),
          after: pic(path, o, c, [...rec, path]),
          afterContext: `"${path}" is recorded; back up to try other branches.`,
          options: options({ text: `Record "${path}", then back up.`, result: res(path, [...rec, path]) }, [
            { text: "Add '(' and keep going.", result: res(path + '(', rec) },
            { text: "Add ')' and keep going.", result: res(path + ')', rec) },
            { text: 'Back up without recording.', result: res(path.slice(0, -1), rec) },
          ]),
          explain: `The path has all ${2 * n} characters and never closed too early, so it is a valid answer.`,
          key: false,
        });
        out.push(path);
        return;
      }
      const first = o < n ? '(' : ')';
      const nextPath = path + first;
      steps.push({
        at: `path "${path || ''}"`,
        context: `opens ${o} of ${n}, closes ${c}.`,
        before: pic(path, o, c, rec),
        after: pic(nextPath, o + (first === '(' ? 1 : 0), c + (first === ')' ? 1 : 0), rec),
        afterContext: `Path is now "${nextPath}".`,
        options: options({ text: first === '(' ? `Add '(' (opens ${o} < ${n}).` : `Add ')' (opens are used up, closes ${c} < opens ${o}).`, result: res(nextPath, rec) }, [
          ...(first === '(' ? [{ text: c < o ? "Add ')' first." : "Add ')'.", result: res(path + ')', rec) }] : [{ text: "Add '(' again.", result: res(path + '(', rec) }]),
          { text: `Record "${path}" now.`, result: res(path, [...rec, path]) },
          { text: 'Back up: nothing more to add.', result: res(path.slice(0, -1), rec) },
        ]),
        explain:
          first === '('
            ? `Opens (${o}) are below n (${n}), so '(' is allowed, and the search tries it first.${c < o ? " ')' is tried after this branch is done." : ` ')' is not allowed: closes (${c}) are not below opens (${o}).`}`
            : `All ${n} opens are used, so the only move is ')' (closes ${c} < opens ${o}).`,
        key: path.length > 0,
      });
      if (o < n) visit(path + '(', o + 1, c);
      if (c < o) {
        if (o < n) {
          // returning to this node to try ')': a second decision at the same path
          const rec2 = [...out];
          const p2 = path + ')';
          steps.push({
            at: `back at path "${path}"`,
            context: `The '(' branch from here is finished. opens ${o} of ${n}, closes ${c}.`,
            before: pic(path, o, c, rec2),
            after: pic(p2, o, c + 1, rec2),
            afterContext: `Path is now "${p2}".`,
            options: options({ text: `Add ')' (closes ${c} < opens ${o}).`, result: res(p2, rec2) }, [
              { text: "Add '(' again.", result: res(path + '(', rec2) + ' (again)' },
              { text: 'Back up: this path is done.', result: res(path.slice(0, -1), rec2) },
              { text: `Record "${path}".`, result: res(path, [...rec2, path]) },
            ]),
            explain: `'(' was tried already. ')' is still allowed because closes (${c}) are below opens (${o}).`,
            key: true,
          });
        }
        visit(path + ')', o, c + 1);
      }
    };
    visit('', 0, 0);
    return { steps, result: out };
  },
  solve(n) {
    const all: string[] = [];
    for (let m = 0; m < 1 << (2 * n); m++) {
      let s = '';
      for (let b = 2 * n - 1; b >= 0; b--) s += m & (1 << b) ? ')' : '(';
      let bal = 0;
      let ok = true;
      for (const ch of s) {
        bal += ch === '(' ? 1 : -1;
        if (bal < 0) ok = false;
      }
      if (ok && bal === 0) all.push(s);
    }
    return all;
  },
  hint: "Two counters decide everything: opens used, and closes used.",
  java: `List<String> generateParenthesis(int n) {
    List<String> out = new ArrayList<>();
    build(new StringBuilder(), 0, 0, n, out);
    return out;
}
void build(StringBuilder path, int open, int close, int n, List<String> out) {
    if (path.length() == 2 * n) { out.add(path.toString()); return; }
    if (open < n) {
        path.append('(');                       // push
        build(path, open + 1, close, n, out);
        path.deleteCharAt(path.length() - 1);   // pop
    }
    if (close < open) {
        path.append(')');
        build(path, open, close + 1, n, out);
        path.deleteCharAt(path.length() - 1);
    }
}`,
  bug: {
    code: `if (open < n) { path.append('('); build(path, open + 1, close, n, out); path.deleteCharAt(path.length() - 1); }
if (close < n) { path.append(')'); build(path, open, close + 1, n, out); path.deleteCharAt(path.length() - 1); }`,
    question: 'What extra strings does this produce for n = 2?',
    correct: 'Invalid ones like ")(()" and "())(", because a close is allowed before any open is waiting.',
    wrong: ['None; close < n is the same as close < open.', 'It produces only "(())".', 'It loops forever.'],
    explain: "A ')' needs an unmatched '(' before it. The check is close < open, not close < n.",
  },
  why: {
    question: "Why is ')' allowed only while closes < opens?",
    correct: "Each ')' must close a '(' that is still open; with closes = opens, nothing is open.",
    wrong: ["To keep the output sorted.", "Because ')' must come last.", 'To stop the recursion early for speed only.'],
    explain: 'Think of the path as a stack of opens. A close pops one, and you cannot pop an empty stack.',
  },
  pseudo: {
    decisions: [
      { label: "add '(' while opens < n", any: [/(open|\().{0,40}(< ?n|less than n|below n|fewer than n|under n|left)/] },
      { label: "add ')' only while closes < opens", any: [/(close|\)).{0,40}(< ?open|less than open|fewer than open|below open|unmatched|still open)/] },
      { label: 'record the path when it has 2n characters', any: [/(2n|2 ?\* ?n|twice|full|length).{0,40}(record|add|save|output|answer|collect)|(record|add|save|collect).{0,40}(2n|2 ?\* ?n|full|complete)/] },
      { label: 'undo the choice after exploring it', any: [/(undo|back ?track|back up|remove the last|pop|delete)/] },
    ],
  },
  javaCheck: {
    must: [must(/2\s*\*\s*n|n\s*\*\s*2|n\s*<<\s*1/, 'Stop when the path has 2 * n characters.')],
    mustNot: [must(/\bif\s*\(\s*close\s*<\s*n\s*\)|\bif\s*\(\s*n\s*>\s*close\s*\)/, "close < n lets a ')' come before any '(' is open. Use close < open.")],
    custom(c) {
      if (!/close\w*\s*<\s*open|open\w*\s*>\s*close/.test(c)) return "Allow ')' only while closes < opens.";
      if (!/open\w*\s*<\s*n|n\s*>\s*open/.test(c)) return "Allow '(' only while opens < n.";
      return null;
    },
  },
};

// ---------------------------------------------------------------- Asteroid collision

export const asteroidCollision: Problem<number[], number[]> = {
  id: 'asteroid-collision',
  pattern: 'stack',
  title: 'Asteroid collision',
  level: 'Medium',
  summary: 'A right-moving rock fights left-moving ones on the stack.',
  takeaway: 'Only a left-mover meeting a right-mover on top fights. Smaller explodes; equal both explode.',
  defaultInput: '[4, -2, 6, -6, -9]',
  secondInput: '[3, -5, 2]',
  custom: true,
  inputHint: '2 to 7 non-zero whole numbers; sign is direction (+ right, - left). Example: [7, 2, -4]',
  parse(t) {
    const p = parseIntList(t, { minLen: 2, maxLen: 7, min: -20, max: 20 });
    if (!p.ok) return p;
    if (p.value.includes(0)) return { ok: false, error: 'An asteroid cannot have size 0.' };
    return p;
  },
  trace(v) {
    const st: number[] = [];
    const steps: Step[] = [];
    const res = (s: number[]) => `stack ${stackWords(s)}`;
    const pic = (i: number, s: number[]) => [
      arr(v, { pointers: i < v.length ? [{ i, label: 'i' }] : [], tones: tones(v.length, Object.fromEntries(v.map((_, k) => [k, k < i ? 'g' : k === i ? 'w' : 'm']))) }),
      stack(s, 'survivors'),
    ];
    v.forEach((a, i) => {
      const before = [...st];
      const s = [...st];
      let alive = true;
      const events: string[] = [];
      if (a < 0) {
        while (alive && s.length && s[s.length - 1] > 0) {
          const top = s[s.length - 1];
          if (top < -a) {
            s.pop();
            events.push(`${top} explodes`);
          } else if (top === -a) {
            s.pop();
            alive = false;
            events.push(`${top} and ${a} both explode`);
          } else {
            alive = false;
            events.push(`${a} explodes against ${top}`);
          }
        }
      }
      if (alive) s.push(a);
      const top = before[before.length - 1];
      const fights = a < 0 && top !== undefined && top > 0;
      const cands: Option[] = [
        { text: `Push ${a}: no fight.`, result: res([...before, a]) },
        { text: `${a} explodes right away.`, result: res(before) },
        ...(fights ? [{ text: `${top} and ${a} both explode.`, result: res(before.slice(0, -1)) }] : []),
        ...(fights ? [{ text: `${a} destroys every right-mover on the stack, then waits.`, result: res([...before.filter((x) => x < 0), a]) }] : []),
        ...(a > 0 && top !== undefined && top < 0 ? [{ text: `${a} fights ${top} and wins.`, result: res([...before.slice(0, -1), a]) }] : []),
      ];
      steps.push({
        at: `i = ${i} (${a}, moving ${a > 0 ? 'right' : 'left'})`,
        context: `Survivors: ${stackWords(before)}${top !== undefined ? ` (top ${top}, moving ${top > 0 ? 'right' : 'left'})` : ''}.`,
        before: pic(i, before),
        after: pic(i + 1, s),
        afterContext: `Survivors: ${stackWords(s)}.`,
        options: options({ text: events.length ? `${events.join('; ')}${alive ? `; push ${a}` : ''}.` : `Push ${a}: no fight.`, result: res(s) }, cands),
        explain: !fights
          ? a > 0
            ? `${a} moves right. Nothing ahead of it can hit it yet, so it waits.`
            : top === undefined
              ? `Nothing is to its left, so ${a} flies away safely.`
              : `${top} moves left too, so they never meet.`
          : `${a} moves left into right-movers. ${events.join('; ')}.`,
        key: fights || (a > 0 && top !== undefined && top < 0),
      });
      st.splice(0, st.length, ...s);
    });
    return { steps, result: st };
  },
  solve(v) {
    // Independent: repeatedly resolve the first adjacent right-left pair.
    let a = [...v];
    for (;;) {
      const i = a.findIndex((x, k) => k < a.length - 1 && x > 0 && a[k + 1] < 0);
      if (i < 0) return a;
      const l = a[i];
      const r = -a[i + 1];
      a = l > r ? [...a.slice(0, i + 1), ...a.slice(i + 2)] : l < r ? [...a.slice(0, i), ...a.slice(i + 1)] : [...a.slice(0, i), ...a.slice(i + 2)];
    }
  },
  hint: 'Two rocks meet only if the one on the left moves right and the new one moves left.',
  java: `int[] asteroidCollision(int[] asteroids) {
    Deque<Integer> stack = new ArrayDeque<>();
    for (int a : asteroids) {
        boolean alive = true;
        while (alive && a < 0 && !stack.isEmpty() && stack.peek() > 0) {
            int top = stack.peek();
            if (top < -a) stack.pop();            // top explodes, keep fighting
            else {
                if (top == -a) stack.pop();       // both explode
                alive = false;                    // a explodes
            }
        }
        if (alive) stack.push(a);
    }
    int[] out = new int[stack.size()];
    for (int i = out.length - 1; i >= 0; i--) out[i] = stack.pop();
    return out;
}`,
  bug: {
    code: `while (alive && a < 0 && !stack.isEmpty()) {
    int top = stack.peek();
    if (top < -a) stack.pop();
    else { if (top == -a) stack.pop(); alive = false; }
}`,
    question: 'On [-3, -1], what happens to -1?',
    correct: 'It "fights" -3, which also moves left, and explodes; the loop must check stack.peek() > 0.',
    wrong: ['-1 is pushed, which is right.', '-3 explodes.', 'The loop never runs because a < 0.'],
    explain: 'Two left-movers never meet. A fight needs a right-mover on top.',
  },
  why: {
    question: 'Why can a left-mover destroy several asteroids in one step?',
    correct: 'After it beats the top, the next right-mover is now directly in its way.',
    wrong: ['Because it is always the largest.', 'Because the stack is sorted.', 'It cannot; it fights only once.'],
    explain: 'The fight repeats (while) until it explodes, the top moves left, or the stack is empty.',
  },
  pseudo: {
    decisions: [
      { label: 'a fight happens only when a left-mover meets a right-mover on top', any: [/(negative|left|< ?0).{0,80}(positive|right|> ?0)|(positive|right|> ?0).{0,80}(negative|left|< ?0)/] },
      { label: 'the smaller one explodes and the fight repeats', any: [/(smaller|less|weaker).{0,40}(explode|pop|destroy|dies|removed)|(while|until|keep|repeat)/] },
      { label: 'equal sizes both explode', any: [/(equal|same size|tie).{0,40}(both)|both.{0,40}(explode|destroy|die|removed)/] },
      { label: 'a survivor is pushed', any: [/(surviv|alive|still|not destroyed|wins).{0,40}(push|add|stack)|(push|add).{0,40}(surviv|alive)/] },
    ],
  },
  javaCheck: {
    must: [USES_STACK, HAS_WHILE_POP, must(/==/, 'Handle equal sizes (both explode).')],
    custom(c) {
      const conds = whileTopOps(c);
      const hasRight = conds.includes('>') || /peek\w*\s*\(\s*\)\s*>\s*0/.test(c);
      if (!hasRight) return 'Only fight a right-mover: check the top is > 0 in the loop.';
      return null;
    },
  },
};

// ---------------------------------------------------------------- Score of parentheses

export const scoreOfParentheses: Problem<string, number> = {
  id: 'score-of-parentheses',
  pattern: 'stack',
  title: 'Score of parentheses',
  level: 'Medium',
  summary: 'A completed group adds its score when it pops.',
  takeaway: "'(' pushes a 0 for a new group. ')' pops the group v and adds max(2v, 1) to the group below.",
  defaultInput: '(()())()',
  secondInput: '(())',
  custom: true,
  inputHint: 'A balanced string of ( and ), at most 10 characters. Example: ()(())',
  parse(t) {
    const s = t.replace(/\s+/g, '');
    if (!/^[()]+$/.test(s)) return { ok: false, error: 'Use only ( and ).' };
    if (s.length > 10) return { ok: false, error: 'At most 10 characters.' };
    let b = 0;
    for (const ch of s) {
      b += ch === '(' ? 1 : -1;
      if (b < 0) return { ok: false, error: 'It closes before it opens: the string must be balanced.' };
    }
    if (b !== 0) return { ok: false, error: 'Some ( is never closed: the string must be balanced.' };
    return { ok: true, value: s };
  },
  trace(s) {
    const st: number[] = [0];
    const steps: Step[] = [];
    const res = (x: number[]) => `scores ${stackWords(x)}`;
    const pic = (i: number, x: number[]) => [charPic(s, i), stack(x, 'group scores')];
    for (let i = 0; i < s.length; i++) {
      const before = [...st];
      if (s[i] === '(') {
        const after = [...before, 0];
        steps.push({
          at: `i = ${i} ('(')`,
          context: `Scores: ${stackWords(before)}.`,
          before: pic(i, before),
          after: pic(i + 1, after),
          afterContext: `A new group starts at 0. Scores: ${stackWords(after)}.`,
          options: options({ text: 'Push 0: a new group starts.', result: res(after) }, [
            { text: 'Push 1: "()" is worth 1.', result: res([...before, 1]) },
            { text: 'Double the top score.', result: res([...before.slice(0, -1), before[before.length - 1] * 2]) },
            { text: 'Add 1 to the top score.', result: res([...before.slice(0, -1), before[before.length - 1] + 1]) },
          ]),
          explain: 'An opener cannot be scored yet; its group is empty so far.',
          key: false,
        });
        st.push(0);
      } else {
        const v = before[before.length - 1];
        const add = Math.max(2 * v, 1);
        const after = [...before.slice(0, -2), before[before.length - 2] + add];
        steps.push({
          at: `i = ${i} (')')`,
          context: `Scores: ${stackWords(before)} (top ${v}).`,
          before: pic(i, before),
          after: pic(i + 1, after),
          afterContext: `The group adds ${add} to the one below. Scores: ${stackWords(after)}.`,
          options: options({ text: `Pop ${v}; add max(2 × ${v}, 1) = ${add} to the group below.`, result: res(after) }, [
            { text: `Pop ${v}; add 2 × ${v} = ${2 * v} below.`, result: res([...before.slice(0, -2), before[before.length - 2] + 2 * v]) },
            { text: `Pop ${v}; add ${v} + 1 = ${v + 1} below.`, result: res([...before.slice(0, -2), before[before.length - 2] + v + 1]) },
            { text: `Double the top in place: ${2 * v || 1}.`, result: res([...before.slice(0, -1), add]) },
            { text: `Pop ${v} and push ${add}.`, result: res([...before.slice(0, -1), add]) + ' (pushed)' },
          ]),
          explain: v === 0 ? '"()" with nothing inside is worth 1.' : `The group holds ${v}, so wrapping it doubles it: ${add}. It joins the group around it.`,
          key: true,
        });
        st.splice(st.length - 2, 2, before[before.length - 2] + add);
      }
    }
    return { steps, result: st[0] };
  },
  solve(s) {
    // Independent: recursive definition.
    const score = (l: number, r: number): number => {
      let total = 0;
      let bal = 0;
      let start = l;
      for (let i = l; i < r; i++) {
        bal += s[i] === '(' ? 1 : -1;
        if (bal === 0) {
          total += i - start === 1 ? 1 : 2 * score(start + 1, i);
          start = i + 1;
        }
      }
      return total;
    };
    return score(0, s.length);
  },
  hint: 'What is an empty group worth, and what does wrapping do?',
  java: `int scoreOfParentheses(String s) {
    Deque<Integer> stack = new ArrayDeque<>();
    stack.push(0);                                // the outer group
    for (char c : s.toCharArray()) {
        if (c == '(') stack.push(0);
        else {
            int v = stack.pop();
            stack.push(stack.pop() + Math.max(2 * v, 1));
        }
    }
    return stack.pop();
}`,
  bug: {
    code: `else {
    int v = stack.pop();
    stack.push(stack.pop() + 2 * v);
}`,
    question: 'What does "()" score with this code?',
    correct: '0: an empty group has v = 0, and 2 × 0 = 0. It should score 1.',
    wrong: ['1, which is right.', '2.', 'It throws on an empty stack.'],
    explain: 'Use max(2v, 1): an empty pair is worth 1, a wrapped group doubles.',
  },
  why: {
    question: 'Why push 0 for every "("?',
    correct: 'It starts a fresh group whose inner score is added up until its ")" arrives.',
    wrong: ['0 marks an error.', 'To count the depth.', 'Because "(" is worth 0 forever.'],
    explain: 'Each open group collects the scores of the groups inside it. It starts empty.',
  },
  pseudo: {
    decisions: [
      { label: "an opener starts a new group at 0", any: [/(open|\().{0,40}(push|start).{0,20}(0|zero)|(push|start).{0,20}(0|zero)/] },
      { label: 'a closer pops the group and scores it as max(2v, 1)', any: [/max|(double|2 ?\* ?v|twice).{0,60}(1|one|empty)|(empty|nothing inside).{0,40}(1|one)/] },
      { label: 'add it to the group below', any: [/(add|plus|\+).{0,40}(below|outer|parent|previous|enclosing|underneath|top)/] },
    ],
  },
  javaCheck: {
    must: [USES_STACK],
    custom(c) {
      if (/Math\s*\.\s*max\s*\(\s*2\s*\*\s*\w+\s*,\s*1\s*\)|Math\s*\.\s*max\s*\(\s*1\s*,\s*2\s*\*\s*\w+\s*\)|\w+\s*==\s*0\s*\?\s*1\s*:\s*2\s*\*\s*\w+|1\s*<<\s*\w+/.test(c)) return null;
      return 'Score a closed group as max(2 × inner, 1): an empty pair is worth 1.';
    },
  },
};

// ---------------------------------------------------------------- Remove k adjacent duplicates

export const removeKAdjacent: Problem<{ s: string; k: number }, string> = {
  id: 'remove-k-adjacent',
  pattern: 'stack',
  title: 'Remove k adjacent duplicates',
  level: 'Medium',
  summary: 'Count runs on the stack; a run of k pops away.',
  takeaway: 'Store [char, count]. Same char as the top bumps its count; reaching k pops the run, which can join the run below.',
  defaultInput: 'abbbaac ; 3',
  secondInput: 'xyyx ; 2',
  custom: true,
  inputHint: 'lowercase letters ; k. Up to 10 letters, k from 2 to 4. Example: pqqqp ; 3',
  parse(t) {
    const p = splitParts(t, 2, 'letters ; k  (for example pqqqp ; 3)');
    if (!p.ok) return p;
    if (!/^[a-z]{1,10}$/.test(p.value[0])) return { ok: false, error: 'Use 1 to 10 lowercase letters.' };
    const k = parseInt1(p.value[1], 'k', 2, 4);
    if (!k.ok) return k;
    return { ok: true, value: { s: p.value[0], k: k.value } };
  },
  trace({ s, k }) {
    const st: [string, number][] = [];
    const steps: Step[] = [];
    const w = (x: [string, number][]) => stackWords(x.map(([c, n]) => `${c}×${n}`));
    const res = (x: [string, number][]) => `runs ${w(x)}`;
    const pic = (i: number, x: [string, number][]) => [charPic(s, i), stack(x.map(([c, n]) => `${c} × ${n}`), 'runs')];
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      const before = st.map((r) => [...r] as [string, number]);
      const top = before[before.length - 1];
      let after: [string, number][];
      let text: string;
      if (top && top[0] === c) {
        if (top[1] + 1 === k) {
          after = before.slice(0, -1);
          text = `${c} matches the top: count reaches ${k}, pop the run.`;
        } else {
          after = [...before.slice(0, -1), [c, top[1] + 1]];
          text = `${c} matches the top: count becomes ${top[1] + 1}.`;
        }
      } else {
        after = [...before, [c, 1]];
        text = `New run: push ${c} × 1.`;
      }
      const cands: Option[] = [
        ...(top && top[0] === c ? [{ text: `Push a new run ${c} × 1.`, result: res([...before, [c, 1]]) }] : []),
        ...(top && top[0] === c && top[1] + 1 === k ? [{ text: `Count becomes ${k}; keep the run.`, result: res([...before.slice(0, -1), [c, k]]) }] : []),
        ...(top && top[0] !== c ? [{ text: `Add ${c} to the top run: ${top[0]} × ${top[1] + 1}.`, result: res([...before.slice(0, -1), [top[0], top[1] + 1]]) }] : []),
        ...(top && top[0] !== c ? [{ text: `Pop the top run, then push ${c} × 1.`, result: res([...before.slice(0, -1), [c, 1]]) }] : []),
        { text: `Skip ${c}.`, result: res(before) + ' (skipped)' },
      ];
      steps.push({
        at: `i = ${i} ('${c}')`,
        context: `Runs: ${w(before)}.`,
        before: pic(i, before),
        after: pic(i + 1, after),
        afterContext: `Runs: ${w(after)}.`,
        options: options({ text, result: res(after) }, cands),
        explain:
          top && top[0] === c
            ? top[1] + 1 === k
              ? `Now ${k} ${c}'s sit next to each other, so they vanish. ${after.length ? `The run below (${after[after.length - 1][0]}) is the top again and may grow.` : ''}`
              : `It extends the run on top.`
            : `It differs from the top, so it starts its own run.`,
        key: Boolean(top),
      });
      st.splice(0, st.length, ...after);
    }
    const out = st.map(([c, n]) => c.repeat(n)).join('');
    return { steps, result: out };
  },
  solve({ s, k }) {
    let cur = s;
    for (;;) {
      let found = -1;
      for (let i = 0; i + k <= cur.length; i++) if (cur.slice(i, i + k) === cur[i].repeat(k)) {
        found = i;
        break;
      }
      if (found < 0) return cur;
      cur = cur.slice(0, found) + cur.slice(found + k);
    }
  },
  hint: 'Keep a count with each letter on the stack.',
  java: `String removeDuplicates(String s, int k) {
    Deque<int[]> stack = new ArrayDeque<>();     // {char, count}
    for (char c : s.toCharArray()) {
        if (!stack.isEmpty() && stack.peek()[0] == c) {
            if (++stack.peek()[1] == k) stack.pop();
        } else {
            stack.push(new int[]{c, 1});
        }
    }
    StringBuilder sb = new StringBuilder();
    while (!stack.isEmpty()) {
        int[] run = stack.pollLast();
        sb.append(String.valueOf((char) run[0]).repeat(run[1]));
    }
    return sb.toString();
}`,
  bug: {
    code: `for (char c : s.toCharArray()) {
    if (!stack.isEmpty() && stack.peek()[0] == c) {
        if (++stack.peek()[1] == k) stack.pop();
    }
    stack.push(new int[]{c, 1});
}`,
    question: 'What goes wrong on "aab" with k = 3?',
    correct: 'push runs every time, so a matching char is counted and also pushed again as a new run.',
    wrong: ['Nothing; the output is "aab".', 'It removes "aa".', 'It throws because k is larger than the run.'],
    explain: 'Push a new run only when the char differs from the top (else branch).',
  },
  why: {
    question: 'Why store a count with each character?',
    correct: 'So a run of k can be spotted in O(1) without looking back through the stack.',
    wrong: ['Counts sort the output.', 'Java stacks cannot hold repeated chars.', 'To find the most common letter.'],
    explain: 'The top count says how long the current run is. Reaching k means pop.',
  },
  pseudo: {
    decisions: [
      { label: 'keep each char with a count', any: [/(count|counter|how many|run length|pair)/] },
      { label: 'same char as the top increases the count', any: [/(same|equal|matches).{0,40}(increment|increase|\+\+|bump|add one|count \+)/] },
      { label: 'pop when the count reaches k', any: [/(reach|equals?|hits|==|becomes|gets to).{0,15}k.{0,40}(pop|remove)|(pop|remove).{0,40}(reach|equal|==|hits).{0,10}k/] },
      { label: 'a different char starts a new run', any: [/(different|new|otherwise|else).{0,40}(push|start|run)/] },
    ],
  },
  javaCheck: {
    must: [USES_STACK, must(/==\s*k|k\s*==/, 'Pop when the count reaches k.')],
    custom(c) {
      if (!/\belse\b/.test(c) && !/continue/.test(c)) return 'Push a new run only when the char differs from the top.';
      return null;
    },
  },
};

// ---------------------------------------------------------------- Decode string

export const decodeString: Problem<string, string> = {
  id: 'decode-string',
  pattern: 'stack',
  title: 'Decode string',
  level: 'Medium',
  summary: "Digits wait; a ']' pops a chunk and repeats it.",
  takeaway: "'[' saves (count, text so far) and starts fresh. ']' pops them: text = saved + current × count.",
  defaultInput: '2[r3[p]]q',
  secondInput: '3[z]w',
  custom: true,
  inputHint: 'Letters, digits and brackets like 2[ab]c, at most 12 characters, decoded length at most 40.',
  parse(t) {
    const s = t.replace(/\s+/g, '');
    if (!/^[a-z0-9[\]]{1,12}$/.test(s)) return { ok: false, error: 'Use lowercase letters, digits and [ ], at most 12 characters.' };
    if (!/^([a-z]|\d+\[|\])*$/.test(s) || /\d(?!\d|\[)/.test(s)) return { ok: false, error: 'A number must be followed by [.' };
    let b = 0;
    for (const ch of s) {
      b += ch === '[' ? 1 : ch === ']' ? -1 : 0;
      if (b < 0) return { ok: false, error: 'A ] closes nothing.' };
    }
    if (b) return { ok: false, error: 'A [ is never closed.' };
    if (/\[\]/.test(s)) return { ok: false, error: 'A bracket needs letters inside.' };
    const len = (str: string): number => {
      let total = 0;
      let i = 0;
      const rec = (): number => {
        let n = 0;
        while (i < str.length && str[i] !== ']') {
          if (/\d/.test(str[i])) {
            let k = 0;
            while (/\d/.test(str[i])) k = k * 10 + Number(str[i++]);
            i++;
            const inner = rec();
            i++;
            n += k * inner;
          } else {
            n++;
            i++;
          }
        }
        return n;
      };
      total = rec();
      return total;
    };
    if (len(s) > 40) return { ok: false, error: 'That decodes to more than 40 letters. Use smaller counts.' };
    return { ok: true, value: s };
  },
  trace(s) {
    const counts: number[] = [];
    const texts: string[] = [];
    let cur = '';
    let num = 0;
    const steps: Step[] = [];
    const res = (c: number[], t: string[], cu: string, n: number) => `counts ${stackWords(c)} | saved ${stackWords(t.map((x) => `"${x}"`))} | current "${cu}"${n ? ` | number ${n}` : ''}`;
    const pic = (i: number, c: number[], t: string[], cu: string, n: number) => [
      charPic(s, i),
      stack(c, 'counts'),
      stack(t.map((x) => `"${x}"`), 'saved text'),
      note(`current: **"${cu}"**${n ? ` · number: **${n}**` : ''}`),
    ];
    for (let i = 0; i < s.length; i++) {
      const ch = s[i];
      const b = { c: [...counts], t: [...texts], cu: cur, n: num };
      if (/\d/.test(ch)) {
        num = num * 10 + Number(ch);
        steps.push({
          at: `i = ${i} ('${ch}')`,
          context: `current "${b.cu}".`,
          before: pic(i, b.c, b.t, b.cu, b.n),
          after: pic(i + 1, counts, texts, cur, num),
          afterContext: `number is ${num}.`,
          options: options({ text: `number = ${num}.`, result: res(counts, texts, cur, num) }, [
            { text: `Push ${ch} on counts now.`, result: res([...counts, Number(ch)], texts, cur, 0) },
            { text: `Append "${ch}" to current.`, result: res(counts, texts, cur + ch, b.n) },
            { text: `Repeat current ${ch} times.`, result: res(counts, texts, cur.repeat(Number(ch)), b.n) },
          ]),
          explain: 'A count is read in full first; it is only saved when its [ arrives.',
          key: false,
        });
      } else if (ch === '[') {
        counts.push(num);
        texts.push(cur);
        cur = '';
        num = 0;
        steps.push({
          at: `i = ${i} ('[')`,
          context: `number ${b.n}, current "${b.cu}".`,
          before: pic(i, b.c, b.t, b.cu, b.n),
          after: pic(i + 1, counts, texts, cur, num),
          afterContext: `Saved ${b.n} and "${b.cu}"; current starts empty.`,
          options: options({ text: `Push ${b.n} and "${b.cu}", then start current fresh.`, result: res(counts, texts, cur, 0) }, [
            { text: `Push ${b.n} only; keep current "${b.cu}".`, result: res(counts, b.t, b.cu, 0) },
            { text: `Repeat current ${b.n} times now.`, result: res(b.c, b.t, b.cu.repeat(b.n), 0) },
            { text: `Push "${b.cu}" only; keep the number.`, result: res(b.c, texts, '', b.n) },
          ]),
          explain: 'What comes inside the brackets must be built on its own. Save the count and the text built so far for when ] arrives.',
          key: true,
        });
      } else if (ch === ']') {
        const k = counts.pop()!;
        const prev = texts.pop()!;
        cur = prev + cur.repeat(k);
        steps.push({
          at: `i = ${i} (']')`,
          context: `current "${b.cu}"; top count ${b.c[b.c.length - 1]}, top saved "${b.t[b.t.length - 1]}".`,
          before: pic(i, b.c, b.t, b.cu, b.n),
          after: pic(i + 1, counts, texts, cur, num),
          afterContext: `current is now "${cur}".`,
          options: options({ text: `Pop ${k} and "${prev}": current = "${prev}" + "${b.cu}" × ${k} = "${cur}".`, result: res(counts, texts, cur, 0) }, [
            { text: `current = "${b.cu}" × ${k} + "${prev}" = "${b.cu.repeat(k) + prev}".`, result: res(counts, texts, b.cu.repeat(k) + prev, 0) },
            { text: `current = ("${prev}" + "${b.cu}") × ${k}.`, result: res(counts, texts, (prev + b.cu).repeat(k), 0) },
            { text: `Pop ${k} only: current = "${b.cu.repeat(k)}".`, result: res(counts, b.t, b.cu.repeat(k), 0) },
            { text: `Pop both, but ignore the count: current = "${prev + b.cu}".`, result: res(counts, texts, prev + b.cu, 0) },
            { text: `Push current "${b.cu}" on saved text.`, result: res(b.c, [...b.t, b.cu], '', 0) },
          ]),
          explain: `The bracket's text "${b.cu}" repeats ${k} times and is appended to the text that came before the bracket.`,
          key: true,
        });
      } else {
        cur += ch;
        steps.push({
          at: `i = ${i} ('${ch}')`,
          context: `current "${b.cu}".`,
          before: pic(i, b.c, b.t, b.cu, b.n),
          after: pic(i + 1, counts, texts, cur, num),
          afterContext: `current is "${cur}".`,
          options: options({ text: `Append '${ch}' to current.`, result: res(counts, texts, cur, 0) }, [
            { text: `Push '${ch}' on saved text.`, result: res(counts, [...texts, ch], b.cu, 0) },
            { text: `Start current over as "${ch}".`, result: res(counts, texts, ch, 0) + ' ' },
            ...(b.c.length ? [{ text: `Repeat '${ch}' by the top count now.`, result: res(counts, texts, b.cu + ch.repeat(b.c[b.c.length - 1]), 0) }] : []),
          ]),
          explain: 'A letter just grows the text being built at this depth.',
          key: false,
        });
      }
    }
    return { steps, result: cur };
  },
  solve(s) {
    let out = s;
    const re = /(\d+)\[([a-z]*)\]/;
    while (re.test(out)) out = out.replace(re, (_m, k, inner) => inner.repeat(Number(k)));
    return out;
  },
  hint: 'At [, what must be remembered for later?',
  java: `String decodeString(String s) {
    Deque<Integer> counts = new ArrayDeque<>();
    Deque<StringBuilder> texts = new ArrayDeque<>();
    StringBuilder cur = new StringBuilder();
    int num = 0;
    for (char c : s.toCharArray()) {
        if (Character.isDigit(c)) num = num * 10 + (c - '0');
        else if (c == '[') { counts.push(num); texts.push(cur); cur = new StringBuilder(); num = 0; }
        else if (c == ']') {
            int k = counts.pop();
            StringBuilder prev = texts.pop();
            prev.append(cur.toString().repeat(k));
            cur = prev;
        } else cur.append(c);
    }
    return cur.toString();
}`,
  bug: {
    code: `if (Character.isDigit(c)) num = c - '0';`,
    question: 'What happens with "12[a]"?',
    correct: 'num becomes 2, not 12: each digit overwrites the last instead of num * 10 + digit.',
    wrong: ['It decodes 12 a\'s, which is right.', 'It throws on two digits.', 'It decodes 1 a.'],
    explain: 'Multi-digit counts are built up: num = num * 10 + (c - \'0\').',
  },
  why: {
    question: "Why save the text built so far when '[' arrives?",
    correct: "The bracket's contents are built separately, and the saved text is put back in front of them at ']'.",
    wrong: ['To print it early.', 'Because the text is repeated too.', 'To reverse it later.'],
    explain: 'In "ab2[c]", "ab" is saved, "c" is built, then "ab" + "cc".',
  },
  pseudo: {
    decisions: [
      { label: "build a number from digits", any: [/(digit|number|count).{0,40}(\* ?10|times 10|build|accumulate|read)/] },
      { label: "'[' saves the count and the text so far, then starts fresh", any: [/(\[|open|bracket).{0,80}(push|save|store)/] },
      { label: "']' pops and appends current repeated by the count to the saved text", any: [/(\]|close).{0,100}(repeat|times|\*)/] },
      { label: 'letters append to the current text', any: [/(letter|char|character).{0,40}(append|add|current)/] },
    ],
  },
  javaCheck: {
    must: [USES_STACK, must(/\*\s*10|10\s*\*/, 'Build multi-digit counts: num = num * 10 + digit.'), must(/repeat\s*\(|for\s*\(/, 'Repeat the bracket text k times.')],
    custom(c) {
      return /\bpop\s*\(/.test(c) ? null : 'Pop the saved count and text when a ] arrives.';
    },
  },
};

// ---------------------------------------------------------------- Largest rectangle in histogram

export const largestRectangle: Problem<number[], number> = {
  id: 'largest-rectangle',
  pattern: 'stack',
  title: 'Largest rectangle in histogram',
  level: 'Hard',
  summary: 'Pop a bar when a lower one arrives; that bar is a height.',
  takeaway: 'A popped bar is the height. Its width runs from just after the new top to just before i: i - top - 1 (or i when empty).',
  defaultInput: '[3, 1, 4, 4, 2]',
  secondInput: '[4, 2, 5]',
  custom: true,
  inputHint: '1 to 7 bar heights (0 to 20). Example: [5, 2, 6, 3]',
  parse: (t) => parseIntList(t, { minLen: 1, maxLen: 7, min: 0, max: 20 }),
  trace(h) {
    const n = h.length;
    const st: number[] = [];
    let best = 0;
    const steps: Step[] = [];
    const cells = [...h.map(String), '0'];
    const sw = (s: number[]) => stackWords(s.map((j) => `${j}·${h[j]}`));
    const res = (s: number[], b: number) => `stack ${sw(s)} | best ${b}`;
    const pic = (i: number, s: number[], b: number, popped: number[] = []) => [
      arr(cells, {
        label: 'heights (0 at the end flushes the stack)',
        pointers: [{ i, label: 'i' }, ...s.map((j) => ({ i: j, label: 'stk', below: true }))],
        tones: tones(n + 1, Object.fromEntries([...popped.map((j) => [j, 'g']), [i, 'w'], [n, i === n ? 'w' : 'm']])),
      }),
      stack(s.map((j) => `${j} · ${h[j]}`), 'stack · top'),
      note(`best area: **${b}**`),
    ];
    for (let i = 0; i <= n; i++) {
      const cur = i === n ? 0 : h[i];
      const before = [...st];
      const bb = best;
      const pops: { j: number; w: number; a: number }[] = [];
      const s = [...st];
      while (s.length && h[s[s.length - 1]] > cur) {
        const j = s.pop()!;
        const w = s.length ? i - s[s.length - 1] - 1 : i;
        pops.push({ j, w, a: h[j] * w });
      }
      const nb = Math.max(bb, ...pops.map((p) => p.a));
      const afterSt = i < n ? [...s, i] : s;
      const pushTxt = i < n ? ` Push index ${i}.` : '';
      const cands: Option[] = [];
      if (pops.length) {
        cands.push({ text: `Push index ${i} without popping.`, result: res(i < n ? [...before, i] : before, bb) });
        const wrongBest = Math.max(bb, ...pops.map((p) => h[p.j] * (i - p.j)));
        cands.push({ text: `Pop ${pops.map((p) => p.j).join(', ')} with width i - popped index; best ${wrongBest}.${pushTxt}`, result: res(afterSt, wrongBest) + (wrongBest === nb ? ' (w)' : '') });
        if (pops.length > 1) cands.push({ text: `Pop only index ${pops[0].j} (area ${pops[0].a}).${pushTxt}`, result: res(i < n ? [...before.slice(0, -1), i] : before.slice(0, -1), Math.max(bb, pops[0].a)) });
        cands.push({ text: `Pop ${pops.map((p) => p.j).join(', ')} but use height ${cur} for the area.`, result: res(afterSt, Math.max(bb, cur * (pops[pops.length - 1].w))) + ' (h)' });
      } else {
        if (before.length) {
          const t = before[before.length - 1];
          const w = before.length > 1 ? i - before[before.length - 2] - 1 : i;
          cands.push({ text: `Pop index ${t} (height ${h[t]}): area ${h[t] * w}.${pushTxt}`, result: res([...before.slice(0, -1), ...(i < n ? [i] : [])], Math.max(bb, h[t] * w)) });
        }
        cands.push({ text: `Skip index ${i}.`, result: res(before, bb) + ' (skipped)' });
        cands.push({ text: `Area of bar ${i} alone: best ${Math.max(bb, cur)}.${pushTxt}`, result: res(afterSt, Math.max(bb, cur)) + ' (alone)' });
      }
      steps.push({
        at: i < n ? `i = ${i} (height ${cur})` : `i = ${n} (the 0 sentinel)`,
        context: before.length ? `Stack top is index ${before[before.length - 1]} (height ${h[before[before.length - 1]]}). Best so far ${bb}.` : `The stack is empty. Best so far ${bb}.`,
        before: pic(i, before, bb),
        after: pic(i, afterSt, nb, pops.map((p) => p.j)),
        afterContext: `${pops.length ? pops.map((p) => `index ${p.j}: ${h[p.j]} × ${p.w} = ${p.a}`).join('; ') + '. ' : ''}Best is ${nb}.`,
        options: options(
          {
            text: pops.length
              ? `Pop ${pops.map((p) => `index ${p.j}: ${h[p.j]} × width ${p.w} = ${p.a}`).join('; ')}.${pushTxt}`
              : before.length
                ? `${cur} is not lower than ${h[before[before.length - 1]]}: nothing to pop.${pushTxt}`
                : `Nothing to pop.${pushTxt}`,
            result: res(afterSt, nb),
          },
          cands
        ),
        explain: pops.length
          ? `A lower bar (${cur}) ends every taller bar on top. Each popped bar is a height; it stretches right to i - 1 and left to just after the bar now under it.`
          : 'The bars stay rising, so no rectangle is finished yet.',
        key: pops.length > 0 || before.length > 0,
      });
      st.splice(0, st.length, ...afterSt);
      best = nb;
    }
    return { steps, result: best };
  },
  solve(h) {
    let best = 0;
    for (let l = 0; l < h.length; l++) {
      let m = Infinity;
      for (let r = l; r < h.length; r++) {
        m = Math.min(m, h[r]);
        best = Math.max(best, m * (r - l + 1));
      }
    }
    return best;
  },
  hint: 'When a bar pops, which bar limits it on the left?',
  java: `int largestRectangleArea(int[] h) {
    Deque<Integer> stack = new ArrayDeque<>();
    int best = 0;
    for (int i = 0; i <= h.length; i++) {
        int cur = (i == h.length) ? 0 : h[i];          // sentinel flushes the stack
        while (!stack.isEmpty() && h[stack.peek()] > cur) {
            int height = h[stack.pop()];
            int width = stack.isEmpty() ? i : i - stack.peek() - 1;
            best = Math.max(best, height * width);
        }
        stack.push(i);
    }
    return best;
}`,
  bug: {
    code: `while (!stack.isEmpty() && h[stack.peek()] > cur) {
    int j = stack.pop();
    int width = i - j;
    best = Math.max(best, h[j] * width);
}`,
    question: 'On [2, 4, 3], what is wrong with the width?',
    correct: 'It only counts bars to the right of j. Bar 2 (height 3) also covers index 1, which was popped earlier; the width must be i - newTop - 1.',
    wrong: ['Nothing; i - j is the same as i - top - 1.', 'The width is one too large.', 'The area should use cur, not h[j].'],
    explain: 'Popped bars to the left were taller, so the rectangle extends over them back to the bar under it.',
  },
  why: {
    question: 'Why is a bar popped when a lower bar arrives?',
    correct: 'Its rectangle cannot extend past i, so its best width is known right now.',
    wrong: ['To keep the stack small.', 'Because the lower bar is always the answer.', 'Because lower bars cover taller ones.'],
    explain: 'The right edge is i - 1. The left edge is the bar under it on the stack.',
  },
  pseudo: {
    decisions: [
      { label: 'keep indices with rising heights', any: [/(stack).{0,60}(index|indices|rising|increasing|ascending|bars)/] },
      { label: 'pop while the top bar is taller than the current', any: [/(taller|higher|greater|bigger|>).{0,60}(pop)|(pop).{0,60}(taller|higher|greater|bigger|>)|while.{0,60}(lower|smaller|shorter|<)/] },
      { label: 'width = i - new top - 1 (or i when empty)', any: [/i\s*-\s*(top|peek|stack|new top|previous|left)\s*-\s*1|width/] },
      { label: 'flush the stack at the end (a 0 bar or a final loop)', any: [/(sentinel|0 at the end|zero at the end|end|remaining|left over|flush|leftover)/] },
    ],
  },
  javaCheck: {
    must: [USES_STACK, HAS_WHILE_POP, must(/Math\s*\.\s*max|>\s*best|best\s*</, 'Keep the best area.')],
    mustNot: [must(/width\s*=\s*i\s*-\s*\w+\s*;/, 'width = i - popped measures only to the right of the bar. Use i - newTop - 1 (or i when the stack is empty).')],
    custom(c) {
      if (!/-\s*1/.test(c)) return 'The width is i - newTop - 1 (bars between the new top and i).';
      if (!/<=\s*\w+\s*\.\s*length|==\s*\w+\s*\.\s*length|while\s*\(\s*!\s*\w+\s*\.\s*isEmpty\s*\(\s*\)\s*\)/.test(c)) return 'Flush the bars still on the stack at the end (loop to i <= n with height 0, or a final while).';
      return monoCheck(c, '>', 'taller than');
    },
  },
};

export { fmt };
