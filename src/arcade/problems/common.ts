import type { Rule } from '../types';
import { conditions, topComparisons } from '../checker';

/** Pseudocode vocabulary: synonyms count, spelling of the reference does not matter. */
export const W = {
  push: /\b(push|pushes|pushed|add|adds|put|puts|append|appends|insert|inserts|stack it|keep it|place)\b/,
  pop: /\b(pop|pops|popped|remove|removes|take off|takes off|drop|drops|discard|discards)\b/,
  loop: /\b(while|until|as long as|keep|repeat|loop|each time)\b/,
  each: /\b(for each|for every|each|every|scan|walk|go through|loop over|iterate|for i|for)\b/,
  ret: /\b(return|returns|answer|result|output|give back|report)\b/,
  bigger: /(greater|bigger|larger|higher|more than|exceeds|beats|warmer|>)/,
  smaller: /(smaller|less|lower|below|cheaper|<)/,
  empty: /\b(empty|nothing left|no more|is clear)\b/,
  top: /\b(top|peek|last pushed|most recent)\b/,
};

export const must = (re: RegExp, msg: string): Rule => ({ re, msg });

export const USES_STACK = must(
  /(Deque|ArrayDeque|Stack|LinkedList)\s*<|\bint\s*\[\s*\]\s*\w*st\w*|\b(push|offerLast|addLast|addFirst)\s*\(/,
  'Use a stack (ArrayDeque, Stack, or an array with a top index).'
);
export const HAS_WHILE_POP = must(/\bwhile\s*\([^)]*(isEmpty|size|top|peek)/, 'Pop in a while loop that checks the stack is not empty.');

/** Every comparison against the stack top inside while conditions, as "TOP op OTHER". */
export function whileTopOps(code: string): string[] {
  return conditions(code, 'while').flatMap(topComparisons);
}

/** Body of `name(...) { ... }` in stripped code, or '' when it is missing. */
export function methodBody(code: string, name: string): string {
  const re = new RegExp(`\\b${name}\\s*\\([^)]*\\)\\s*(throws [\\w, ]+)?\\{`);
  const m = re.exec(code);
  if (!m) return '';
  let depth = 1;
  let j = m.index + m[0].length;
  const start = j;
  while (j < code.length && depth > 0) {
    if (code[j] === '{') depth++;
    else if (code[j] === '}') depth--;
    j++;
  }
  return code.slice(start, j - 1);
}

/** Checks a monotonic-stack while condition: pops must use exactly `want` (seen as TOP op CURRENT). */
export function monoCheck(code: string, want: string, words: string): string | null {
  const ops = whileTopOps(code);
  if (ops.length === 0) return `Pop while the top is ${words} the current value (compare the top inside the while condition).`;
  if (!ops.includes(want)) {
    return `The pop condition uses ${ops.map((o) => `top ${o} current`).join(', ')}; this problem pops while top ${want} current (${words}).`;
  }
  return null;
}
