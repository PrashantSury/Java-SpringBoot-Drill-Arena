import type { JavaSpec, PseudoSpec } from './types';

export interface CheckResult {
  ok: boolean;
  messages: string[];
}

/**
 * Removes // and block comments, and empties string and char literals, so a comment or a string can
 * never satisfy a rule or hide a wrong operator. Whitespace is collapsed to single spaces.
 */
export function stripJava(code: string): string {
  let out = '';
  let i = 0;
  while (i < code.length) {
    const c = code[i];
    const n = code[i + 1];
    if (c === '/' && n === '/') {
      while (i < code.length && code[i] !== '\n') i++;
      continue;
    }
    if (c === '/' && n === '*') {
      i += 2;
      while (i < code.length && !(code[i] === '*' && code[i + 1] === '/')) i++;
      i += 2;
      out += ' ';
      continue;
    }
    if (c === '"' || c === "'") {
      const quote = c;
      i++;
      while (i < code.length && code[i] !== quote && code[i] !== '\n') {
        if (code[i] === '\\') i++;
        i++;
      }
      i++;
      out += quote === '"' ? '""' : "'c'";
      continue;
    }
    out += c;
    i++;
  }
  return out.replace(/\s+/g, ' ').trim();
}

/** Raw char literals are needed by a few checks ('(' vs ')'), so this keeps them but still drops comments. */
export function stripComments(code: string): string {
  return code
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/\/\/[^\n]*/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Conditions of every `keyword ( ... )` in stripped code, with balanced parentheses. */
export function conditions(code: string, keyword: 'while' | 'if' | 'for'): string[] {
  const out: string[] = [];
  const re = new RegExp(`\\b${keyword}\\s*\\(`, 'g');
  let m: RegExpExecArray | null;
  while ((m = re.exec(code))) {
    let depth = 1;
    let j = m.index + m[0].length;
    const start = j;
    while (j < code.length && depth > 0) {
      if (code[j] === '(') depth++;
      else if (code[j] === ')') depth--;
      j++;
    }
    out.push(code.slice(start, j - 1).trim());
  }
  return out;
}

const FLIP: Record<string, string> = { '<': '>', '>': '<', '<=': '>=', '>=': '<=' };

/**
 * Comparison operators between the stack top and something else, written as "TOP op OTHER".
 * `stack.peek()`, `peekLast()`, `arr[stack.peek()]`, `st[top]` and `stack.get(stack.size() - 1)` all count as the top.
 */
export function topComparisons(cond: string): string[] {
  const norm = cond
    .replace(/\w+\s*\[\s*\w+\s*\.\s*peek(?:First|Last)?\s*\(\s*\)\s*\]/g, 'TOP')
    .replace(/\w+\s*\.\s*peek(?:First|Last)?\s*\(\s*\)(?:\s*\.\s*\w+\s*\(\s*\))?/g, 'TOP')
    .replace(/\w+\s*\[\s*\w+\s*\[\s*top\s*\]\s*\]/g, 'TOP')
    .replace(/\w+\s*\[\s*top\s*(?:-\s*1\s*)?\]/g, 'TOP')
    .replace(/\w+\s*\.\s*get\s*\(\s*\w+\s*\.\s*size\s*\(\s*\)\s*-\s*1\s*\)/g, 'TOP');
  const ops: string[] = [];
  const left = /TOP\s*(<=|>=|<|>)\s*(?!TOP)[\w(]/g;
  const right = /[\w\])]\s*(<=|>=|<|>)\s*TOP/g;
  let m: RegExpExecArray | null;
  while ((m = left.exec(norm))) ops.push(m[1]);
  while ((m = right.exec(norm))) if (!/TOP\s*$/.test(norm.slice(0, m.index + 1))) ops.push(FLIP[m[1]]);
  return ops;
}

export function balanced(code: string): boolean {
  const pairs: Record<string, string> = { ')': '(', ']': '[', '}': '{' };
  const st: string[] = [];
  for (const ch of code) {
    if (ch === '(' || ch === '[' || ch === '{') st.push(ch);
    else if (ch in pairs) {
      if (st.pop() !== pairs[ch]) return false;
    }
  }
  return st.length === 0;
}

export function checkJava(code: string, spec: JavaSpec): CheckResult {
  const s = stripJava(code);
  if (s.length < 20) return { ok: false, messages: ['Write the method in Java. Comments do not count.'] };
  if (!balanced(s)) return { ok: false, messages: ['Brackets or braces do not balance.'] };
  const messages: string[] = [];
  for (const r of spec.mustNot ?? []) if (r.re.test(s)) messages.push(r.msg);
  for (const r of spec.must) if (!r.re.test(s)) messages.push(r.msg);
  if (messages.length === 0 && spec.custom) {
    const err = spec.custom(s);
    if (err) messages.push(err);
  }
  return { ok: messages.length === 0, messages };
}

export function checkPseudo(text: string, spec: PseudoSpec): CheckResult {
  const t = ' ' + text.toLowerCase().replace(/\s+/g, ' ').trim() + ' ';
  const words = t.trim().split(' ').filter(Boolean);
  if (words.length < 6) {
    return { ok: false, messages: ['Too short. Write the decisions: what you keep, when you change it, and what you return.'] };
  }
  const messages: string[] = [];
  for (const r of spec.reject ?? []) if (r.re.test(t)) messages.push(r.msg);
  const missing = spec.decisions.filter((d) => !d.any.some((re) => re.test(t)));
  for (const d of missing) messages.push(`Missing a decision: ${d.label}.`);
  return { ok: messages.length === 0, messages };
}
