import type { PictureBlock, ToneCode } from '../../content/types';
import type { Parsed, Problem, Step, Trace } from '../types';
import { chips, grid, note, splitParts } from '../lib';
import { must } from './common';
import { mk } from './kit';

// ---------------------------------------------------------------- trie helpers

/** A trie as a set of prefixes; the value is the word-end flag. The root is ''. */
type Trie = Map<string, boolean>;
const ROOT = '•';
const nid = (p: string) => (p === '' ? ROOT : p);
const kids = (t: Trie, p: string) => [...t.keys()].filter((k) => k.length === p.length + 1 && k.startsWith(p)).sort();
const q = (s: string) => `"${s}"`;

/** Graph picture: node ids are the prefixes; word ends are yellow unless marked otherwise. */
function triePic(t: Trie, marks: Record<string, ToneCode> = {}): PictureBlock {
  const depth = Math.max(1, ...[...t.keys()].map((k) => k.length));
  const xs = new Map<string, number>();
  let leaf = 0;
  const place = (p: string): number => {
    const ks = kids(t, p);
    const x = ks.length ? ks.map(place).reduce((a, b) => a + b, 0) / ks.length : leaf++;
    xs.set(p, x);
    return x;
  };
  place('');
  const span = Math.max(1, leaf - 1);
  const nodes = [...t.keys()].map((p) => ({ id: nid(p), x: leaf <= 1 ? 50 : 8 + (84 * (xs.get(p) ?? 0)) / span, y: 8 + (84 * p.length) / Math.max(depth, 4) }));
  const edges = [...t.keys()].filter((p) => p !== '').map((p) => [nid(p.slice(0, -1)), nid(p)] as [string, string]);
  const tones: Record<string, ToneCode> = {};
  for (const [p, end] of t) if (end) tones[nid(p)] = 'y';
  for (const [p, tone] of Object.entries(marks)) tones[nid(p)] = tone;
  return { kind: 'graph', nodes, edges, tones, directed: true };
}
const endsChips = (t: Trie) => chips('word ends', [...t].filter(([, e]) => e).map(([p]) => p).sort().map(q).concat([...t].some(([, e]) => e) ? [] : ['—']));

const WORD = /^[a-z]{1,5}$/;

// ---------------------------------------------------------------- Implement trie

type TrieOp = { op: 'insert' | 'search' | 'startsWith'; w: string };

function trieOpsTrace(ops: TrieOp[]): Trace<boolean[]> {
  const steps: Step[] = [];
  const t: Trie = new Map([['', false]]);
  const out: boolean[] = [];
  const snap = () => new Map(t);
  for (const { op, w } of ops) {
    if (op === 'insert') {
      for (let i = 0; i < w.length; i++) {
        const p = w.slice(0, i);
        const c = w[i];
        const np = p + c;
        const before = snap();
        const exists = t.has(np);
        if (!exists) t.set(np, false);
        steps.push(
          mk({
            at: `insert ${w}: ${c}`,
            context: `insert(${q(w)}): at ${p ? q(p) : 'the root'}, next letter ${q(c)}.`,
            before: [triePic(before, { [p]: 'w' }), endsChips(before)],
            after: [triePic(t, { [np]: exists ? 'w' : 'g' }), endsChips(t)],
            afterContext: exists ? `Moved down to ${q(np)}.` : `Created ${q(np)} and moved to it.`,
            right: exists ? { text: `Child ${q(c)} exists: move to ${q(np)}.`, result: `at ${q(np)}` } : { text: `No child ${q(c)}: create ${q(np)} and move to it.`, result: `created ${q(np)}` },
            wrong: exists
              ? [{ text: `Create a second ${q(c)} child.`, result: `two ${q(np)} nodes (duplicate)` }]
              : [
                  { text: `Stop: ${q(w)} is not in the trie.`, result: `insert stops at ${p ? q(p) : 'the root'}` },
                  ...(p ? [{ text: `Hang ${q(c)} off the root instead.`, result: `created ${q(c)} under the root (prefix lost)` }] : []),
                  { text: `Mark ${p ? q(p) : 'the root'} as a word end and stop.`, result: `${p ? q(p) : 'root'} marked end (wrong word)` },
                ],
            explain: 'One node per letter; shared prefixes share nodes.',
            key: !exists,
          })
        );
      }
      const before = snap();
      const already = t.get(w) === true;
      t.set(w, true);
      steps.push(
        mk({
          at: `insert ${w}: end`,
          context: `insert(${q(w)}): every letter is placed; now at ${q(w)}.`,
          before: [triePic(before, { [w]: 'w' }), endsChips(before)],
          after: [triePic(t, { [w]: 'g' }), endsChips(t)],
          afterContext: `${q(w)} is ${already ? 'still' : 'now'} marked as a word end.`,
          right: { text: `Set the end flag on ${q(w)}${already ? ' (it was already set)' : ''}.`, result: `${q(w)} marked end` },
          wrong: [
            ...(already ? [] : [{ text: 'Leave the flag off: the node exists.', result: `${q(w)} not marked (search(${q(w)}) fails)` }]),
            ...(w.length > 1 ? [{ text: 'Mark every node on the path as an end.', result: 'every prefix marked (prefixes count as words)' }] : []),
            { text: `Add a child "$" under ${q(w)}.`, result: `extra node under ${q(w)}` },
          ],
          explain: 'The flag separates a stored word from a mere prefix of a longer word.',
        })
      );
      continue;
    }
    // search / startsWith: one walk
    let p = '';
    let missing = -1;
    for (let i = 0; i < w.length; i++) {
      if (!t.has(p + w[i])) {
        missing = i;
        break;
      }
      p += w[i];
    }
    const reached = missing < 0;
    const isEnd = reached && t.get(w) === true;
    const ans = op === 'search' ? isEnd : reached;
    const label = `${op}(${q(w)})`;
    const walk = reached ? `the path ${q(w)} exists` : `no child ${q(w[missing])} under ${p ? q(p) : 'the root'}`;
    steps.push(
      mk({
        at: label,
        context: `${label}: walk down one letter at a time.`,
        before: [triePic(t), endsChips(t)],
        after: [triePic(t, reached ? { [w]: ans ? 'g' : 'x' } : { [p]: 'x' }), chips('returns', [String(ans)])],
        afterContext: `${label} returns ${ans}.`,
        right: {
          text: reached
            ? op === 'search'
              ? `${walk}; ${q(w)} is ${isEnd ? '' : 'not '}a word end: ${ans}.`
              : `${walk}: some word starts with it: true.`
            : `${walk}: false.`,
          result: `returns ${ans}`,
        },
        wrong: [
          ...(op === 'search' && reached && !isEnd ? [{ text: `${walk}: true.`, result: 'returns true (a prefix, not a word)' }] : []),
          ...(op === 'startsWith' && reached && t.get(w) !== true ? [{ text: `${q(w)} is not a word end: false.`, result: 'returns false (prefix ignored)' }] : []),
          ...(!reached ? [{ text: `${missing} of ${w.length} letters matched: true.`, result: 'returns true (partial match)' }] : []),
          ...(reached && op === 'search' && isEnd && kids(t, w).length ? [{ text: `${q(w)} has children, so it is only a prefix: false.`, result: 'returns false (end flag ignored)' }] : []),
        ],
        explain: op === 'search' ? 'search needs the whole path and the end flag.' : 'startsWith only needs the path.',
      })
    );
    out.push(ans);
  }
  return { steps, result: out };
}

function parseTrieOps(text: string): Parsed<TrieOp[]> {
  const parts = text.split(',').map((x) => x.trim()).filter(Boolean);
  if (!parts.length) return { ok: false, error: 'Write operations like: insert cat, search cat, startsWith ca' };
  if (parts.length > 7) return { ok: false, error: 'Use at most 7 operations, so the trace stays small.' };
  const ops: TrieOp[] = [];
  for (const p of parts) {
    const m = /^(insert|search|startswith)\s+(\S+)$/i.exec(p);
    if (!m) return { ok: false, error: `Could not read "${p}". Use insert W, search W or startsWith W.` };
    if (!WORD.test(m[2])) return { ok: false, error: 'Words are 1 to 5 lowercase letters.' };
    const op = m[1].toLowerCase() === 'startswith' ? 'startsWith' : (m[1].toLowerCase() as 'insert' | 'search');
    ops.push({ op, w: m[2] });
  }
  if (!ops.some((o) => o.op !== 'insert')) return { ok: false, error: 'Add at least one search or startsWith.' };
  const nodes = new Set(['']);
  for (const o of ops) if (o.op === 'insert') for (let i = 1; i <= o.w.length; i++) nodes.add(o.w.slice(0, i));
  if (nodes.size > 14) return { ok: false, error: 'Those words make more than 14 trie nodes; use fewer or shorter words.' };
  if (trieOpsTrace(ops).steps.length > 40) return { ok: false, error: 'That needs more than 40 steps; use fewer operations.' };
  return { ok: true, value: ops };
}

export const implementTrie: Problem<TrieOp[], boolean[]> = {
  id: 'implement-trie',
  pattern: 'tries',
  title: 'Implement trie',
  level: 'Medium',
  summary: 'One child per character, a flag for word end.',
  takeaway: 'Each node has up to 26 children, one per letter, and an end flag. insert walks down creating missing children and sets the flag on the last node. search walks the word and needs the flag; startsWith only needs the path to exist.',
  defaultInput: 'insert tap, insert tar, search ta, startsWith ta, insert ta, search ta',
  secondInput: 'insert go, search g',
  custom: true,
  inputHint: 'Up to 7 operations, comma separated: insert W, search W, startsWith W (words of 1 to 5 lowercase letters). Example: insert ox, search o, startsWith o',
  parse: parseTrieOps,
  trace: trieOpsTrace,
  solve(ops) {
    const words = new Set<string>();
    const out: boolean[] = [];
    for (const o of ops) {
      if (o.op === 'insert') words.add(o.w);
      else if (o.op === 'search') out.push(words.has(o.w));
      else out.push([...words].some((x) => x.startsWith(o.w)));
    }
    return out;
  },
  hint: 'How would you tell apart a stored word from a prefix of a longer stored word?',
  java: `class Trie {
    private final Trie[] next = new Trie[26];
    private boolean end;
    void insert(String w) {
        Trie node = this;
        for (char c : w.toCharArray()) {
            if (node.next[c - 'a'] == null) node.next[c - 'a'] = new Trie();
            node = node.next[c - 'a'];
        }
        node.end = true;
    }
    boolean search(String w) {
        Trie node = walk(w);
        return node != null && node.end;
    }
    boolean startsWith(String p) {
        return walk(p) != null;
    }
    private Trie walk(String s) {
        Trie node = this;
        for (char c : s.toCharArray()) {
            node = node.next[c - 'a'];
            if (node == null) return null;
        }
        return node;
    }
}`,
  bug: {
    code: `boolean search(String w) {
    Trie node = walk(w);
    return node != null;
}`,
    question: 'After insert tap and insert tar, what does search("ta") return?',
    correct: 'true: it only checks that the path exists. "ta" was never inserted, so the answer is false.',
    wrong: ['false, which is right.', 'It throws on a missing child.', 'true, because "ta" is a word.'],
    explain: 'search must also check the end flag: node != null && node.end.',
  },
  why: {
    question: 'Why can startsWith skip the end flag?',
    correct: 'Any existing path is a prefix of at least one inserted word, whether or not a word ends there.',
    wrong: ['Because prefixes are stored in a separate set.', 'Because the root is always a word.', 'Because startsWith only checks the first letter.'],
    explain: 'Nodes are only created by insert, so every node lies on some word.',
  },
  pseudo: {
    decisions: [
      { label: 'one child per letter, create when missing', any: [/(child|children|node).{0,40}(letter|char|create|new|missing)/, /(create|new|missing).{0,40}(child|node)/] },
      { label: 'mark the last node as a word end', any: [/(mark|flag|end|is ?word|terminal)/] },
      { label: 'search needs the flag, startsWith only the path', any: [/(search).{0,80}(flag|end|word)/, /(prefix|startswith|starts with).{0,60}(path|exist|null)/] },
    ],
  },
  javaCheck: {
    must: [must(/\.\s*(end|isEnd|isWord|isEndOfWord|word|terminal)\b/, 'search must check the end flag: node != null && node.end.')],
    custom(c) {
      const m = /boolean\s+search\s*\([^)]*\)\s*\{([\s\S]*?)\n\s*\}/.exec(c);
      if (m && !/(end|isWord|word|terminal|leaf)/i.test(m[1])) return 'search must check the end flag, not just that the path exists.';
      return null;
    },
  },
};

// ---------------------------------------------------------------- Design add and search words

type DictOp = { op: 'add' | 'search'; w: string };

function dictTrace(ops: DictOp[]): Trace<boolean[]> {
  const steps: Step[] = [];
  const t: Trie = new Map([['', false]]);
  const out: boolean[] = [];
  for (const { op, w } of ops) {
    if (op === 'add') {
      const before = new Map(t);
      const created: string[] = [];
      for (let i = 1; i <= w.length; i++) if (!t.has(w.slice(0, i))) {
        t.set(w.slice(0, i), false);
        created.push(w.slice(0, i));
      }
      t.set(w, true);
      steps.push(
        mk({
          at: `addWord ${w}`,
          context: `addWord(${q(w)}).`,
          before: [triePic(before), endsChips(before)],
          after: [triePic(t, Object.fromEntries([...created.map((c) => [c, 'g' as ToneCode]), [w, 'g' as ToneCode]])), endsChips(t)],
          afterContext: `${q(w)} stored${created.length ? `; new nodes ${created.map(q).join(', ')}` : ''}.`,
          right: { text: `Insert ${q(w)} like a normal trie word${created.length ? ` (creates ${created.map(q).join(', ')})` : ''} and flag its end.`, result: `${q(w)} stored` },
          wrong: [{ text: `Also store every pattern of ${q(w)} with dots.`, result: `${2 ** w.length} patterns stored (blows up)` }],
          explain: 'Dots only matter when searching; words are stored as they are.',
          key: false,
        })
      );
      continue;
    }
    // search with dots: depth-first
    const label = `search(${q(w)})`;
    const dead: string[] = [];
    const dfs = (p: string, i: number): boolean => {
      if (i === w.length) {
        const ok = t.get(p) === true;
        steps.push(
          mk({
            at: `${label}: end at ${nid(p)}`,
            context: `${label}: the pattern is used up at ${p ? q(p) : 'the root'}.`,
            before: [triePic(t, { [p]: 'w', ...Object.fromEntries(dead.map((d) => [d, 'x' as ToneCode])) })],
            after: [triePic(t, { [p]: ok ? 'g' : 'x', ...Object.fromEntries(dead.map((d) => [d, 'x' as ToneCode])) }), note(ok ? `${q(p)} is a word end: match.` : `${q(p)} is not a word end.`)],
            afterContext: ok ? `${label} found ${q(p)}.` : `${q(p)} is only a prefix; this branch fails.`,
            right: ok ? { text: `${q(p)} is a word end: return true.`, result: 'branch returns true' } : { text: `${q(p)} is not a word end: this branch fails.`, result: 'branch returns false' },
            wrong: ok
              ? [{ text: `Keep going past ${q(p)}.`, result: 'keeps going (match missed)' }]
              : [{ text: 'All letters matched: return true.', result: 'branch returns true (prefix, not a word)' }],
            explain: 'A match needs the end flag at the last node.',
          })
        );
        if (!ok) dead.push(p);
        return ok;
      }
      const c = w[i];
      const ks = kids(t, p);
      if (c === '.') {
        steps.push(
          mk({
            at: `${label}: dot at ${nid(p)}`,
            context: `${label}: letter ${i + 1} is ".", at ${p ? q(p) : 'the root'}.`,
            before: [triePic(t, { [p]: 'w', ...Object.fromEntries(dead.map((d) => [d, 'x' as ToneCode])) })],
            after: [triePic(t, { [p]: 'w', ...Object.fromEntries(ks.map((k) => [k, 'y' as ToneCode])), ...Object.fromEntries(dead.map((d) => [d, 'x' as ToneCode])) }), chips('branches to try', ks.length ? ks.map(q) : ['none'])],
            afterContext: ks.length ? `Try ${ks.map(q).join(', ')} in turn until one matches.` : 'No children: this branch fails.',
            right: { text: ks.length ? `"." matches any letter: try every child (${ks.map(q).join(', ')}) until one succeeds.` : `"." needs a child, but there is none: this branch fails.`, result: ks.length ? `tries ${ks.map(q).join(', ')}` : 'branch returns false' },
            wrong: [
              { text: 'Look for a child named ".".', result: 'no "." child: branch returns false (dot taken literally)' },
              ...(ks.length > 1 ? [{ text: `Try only the first child, ${q(ks[0])}.`, result: `tries ${q(ks[0])} only` }] : []),
              ...(ks.length && i + 1 < w.length ? [{ text: 'Skip this level and match the next letter here.', result: `matches letter ${i + 2} at ${p ? q(p) : 'the root'} (dot dropped)` }] : []),
            ],
            explain: 'A dot is a branch point: each child is a possible letter.',
          })
        );
        for (const k of ks) if (dfs(k, i + 1)) return true;
        if (ks.length) dead.push(p);
        return false;
      }
      const np = p + c;
      if (!t.has(np)) {
        steps.push(
          mk({
            at: `${label}: no ${c} at ${nid(p)}`,
            context: `${label}: need ${q(c)} under ${p ? q(p) : 'the root'}; its children are ${ks.length ? ks.map(q).join(', ') : 'none'}.`,
            before: [triePic(t, { [p]: 'w', ...Object.fromEntries(dead.map((d) => [d, 'x' as ToneCode])) })],
            after: [triePic(t, { [p]: 'x', ...Object.fromEntries(dead.map((d) => [d, 'x' as ToneCode])) }), note(`No ${q(c)} child: dead end.`)],
            afterContext: 'This branch fails.',
            right: { text: `No child ${q(c)}: this branch fails.`, result: 'branch returns false' },
            wrong: [
              ...(ks.length ? [{ text: `Take ${q(ks[0])} instead.`, result: `moves to ${q(ks[0])} (letter ignored)` }] : []),
              { text: 'Return false for the whole search.', result: 'search returns false (other branches skipped)' },
            ],
            explain: 'A letter must match exactly; only dots branch.',
          })
        );
        dead.push(p);
        return false;
      }
      steps.push(
        mk({
          at: `${label}: ${c} at ${nid(p)}`,
          context: `${label}: need ${q(c)} under ${p ? q(p) : 'the root'}.`,
          before: [triePic(t, { [p]: 'w', ...Object.fromEntries(dead.map((d) => [d, 'x' as ToneCode])) })],
          after: [triePic(t, { [np]: 'w', ...Object.fromEntries(dead.map((d) => [d, 'x' as ToneCode])) })],
          afterContext: `At ${q(np)}.`,
          right: { text: `Follow ${q(c)} to ${q(np)}.`, result: `at ${q(np)}` },
          wrong: [{ text: `Try every child of ${p ? q(p) : 'the root'}.`, result: 'branches on a plain letter' }],
          explain: 'A plain letter has exactly one place to go.',
          key: false,
        })
      );
      return dfs(np, i + 1);
    };
    out.push(dfs('', 0));
  }
  return { steps, result: out };
}

function parseDict(text: string): Parsed<DictOp[]> {
  const parts = text.split(',').map((x) => x.trim()).filter(Boolean);
  if (!parts.length) return { ok: false, error: 'Write operations like: add cot, search c.t' };
  if (parts.length > 7) return { ok: false, error: 'Use at most 7 operations, so the trace stays small.' };
  const ops: DictOp[] = [];
  for (const p of parts) {
    const m = /^(add|addword|search)\s+(\S+)$/i.exec(p);
    if (!m) return { ok: false, error: `Could not read "${p}". Use add W or search P.` };
    const isAdd = m[1].toLowerCase() !== 'search';
    if (isAdd ? !/^[a-z]{1,4}$/.test(m[2]) : !/^[a-z.]{1,4}$/.test(m[2])) return { ok: false, error: isAdd ? 'Words are 1 to 4 lowercase letters.' : 'Patterns are 1 to 4 lowercase letters or dots.' };
    ops.push({ op: isAdd ? 'add' : 'search', w: m[2] });
  }
  if (!ops.some((o) => o.op === 'search')) return { ok: false, error: 'Add at least one search.' };
  const nodes = new Set(['']);
  for (const o of ops) if (o.op === 'add') for (let i = 1; i <= o.w.length; i++) nodes.add(o.w.slice(0, i));
  if (nodes.size > 14) return { ok: false, error: 'Those words make more than 14 trie nodes; use fewer or shorter words.' };
  if (dictTrace(ops).steps.length > 40) return { ok: false, error: 'That needs more than 40 steps; use fewer dots or words.' };
  return { ok: true, value: ops };
}

export const addSearchWords: Problem<DictOp[], boolean[]> = {
  id: 'add-search-words',
  pattern: 'tries',
  title: 'Design add and search words',
  level: 'Medium',
  summary: 'A dot tries every child.',
  takeaway: 'Store words in a normal trie. To search, walk the pattern: a letter follows its one child; a dot tries every child and succeeds if any branch does. At the end of the pattern, the node must be a word end.',
  defaultInput: 'add cot, add cut, add bit, search c.t, search .o., search b.g',
  secondInput: 'add ha, search h.',
  custom: true,
  inputHint: 'Up to 7 operations, comma separated: add W (1 to 4 letters) or search P (letters and dots). Example: add ox, search .x',
  parse: parseDict,
  trace: dictTrace,
  solve(ops) {
    const words: string[] = [];
    const out: boolean[] = [];
    for (const o of ops) {
      if (o.op === 'add') words.push(o.w);
      else out.push(words.some((x) => x.length === o.w.length && [...o.w].every((ch, i) => ch === '.' || ch === x[i])));
    }
    return out;
  },
  hint: 'A letter has one place to go in the trie. How many places does a dot have?',
  java: `class WordDictionary {
    private final WordDictionary[] next = new WordDictionary[26];
    private boolean end;
    void addWord(String w) {
        WordDictionary node = this;
        for (char c : w.toCharArray()) {
            if (node.next[c - 'a'] == null) node.next[c - 'a'] = new WordDictionary();
            node = node.next[c - 'a'];
        }
        node.end = true;
    }
    boolean search(String p) {
        return match(this, p, 0);
    }
    private boolean match(WordDictionary node, String p, int i) {
        if (i == p.length()) return node.end;
        char c = p.charAt(i);
        if (c == '.') {
            for (WordDictionary child : node.next)
                if (child != null && match(child, p, i + 1)) return true;
            return false;
        }
        WordDictionary child = node.next[c - 'a'];
        return child != null && match(child, p, i + 1);
    }
}`,
  bug: {
    code: `private boolean match(WordDictionary node, String p, int i) {
    if (i == p.length()) return node.end;
    char c = p.charAt(i);
    if (c == '.') {
        for (WordDictionary child : node.next)
            if (child != null) return match(child, p, i + 1);
        return false;
    }
    WordDictionary child = node.next[c - 'a'];
    return child != null && match(child, p, i + 1);
}`,
    question: 'After add bit, add cot, what does search(".o.") return?',
    correct: 'false: at the dot it returns the result of the first child ("b") only, and "b" has no "o" child. The answer is true ("cot").',
    wrong: ['true, which is right.', 'It throws on the dot.', 'It loops forever.'],
    explain: 'Return true only if some child matches; otherwise keep trying the next child.',
  },
  why: {
    question: 'Why depth-first search for the dots?',
    correct: 'Each dot can be any child, so the pattern describes several paths; DFS tries them one at a time and stops at the first full match.',
    wrong: ['Because dots are stored as nodes.', 'Because a trie cannot be walked iteratively.', 'Because words are sorted.'],
    explain: 'Plain letters never branch, so the work only grows at dots.',
  },
  pseudo: {
    decisions: [
      { label: 'store words in a trie', any: [/trie/] },
      { label: 'a dot tries every child', any: [/(dot|\.|wildcard).{0,60}(every|each|all) (child|children|branch)/, /(every|each|all) (child|children).{0,40}(dot|wildcard)/] },
      { label: 'succeed if any branch succeeds; end flag at the end', any: [/(any|some|one) (branch|child|path).{0,40}(true|match|succeed)/, /(end|flag|word end)/] },
    ],
  },
  javaCheck: {
    must: [must(/if\s*\([^)]*&&\s*\w+\s*\([^;]*\)\s*\)\s*return\s+true/, 'At a dot, return true only when a child matches; otherwise try the next child.')],
  },
};

// ---------------------------------------------------------------- Word search II

type Board2 = { b: string[][]; words: string[] };
const D4: [number, number][] = [
  [-1, 0],
  [0, 1],
  [1, 0],
  [0, -1],
];
const cn = (r: number, c: number) => `(${r}, ${c})`;

function boardPic2(b: string[][], path: [number, number][], at?: [number, number]) {
  const t = b.map((row, r) => row.map((_, c) => (at && at[0] === r && at[1] === c ? 'w' : path.some(([pr, pc]) => pr === r && pc === c) ? 'g' : '.')).join(''));
  return grid(b.map((row) => [...row]), t, b.map((_, r) => `r${r}`), b[0].map((_, c) => `c${c}`));
}

function ws2Trace({ b, words }: Board2): Trace<string> {
  const steps: Step[] = [];
  const t: Trie = new Map([['', false]]);
  for (const w of words) {
    for (let i = 1; i <= w.length; i++) if (!t.has(w.slice(0, i))) t.set(w.slice(0, i), false);
    t.set(w, true);
  }
  const found: string[] = [];
  const fc = () => chips('found', found.length ? found.map(q) : ['—']);
  steps.push(
    mk({
      at: 'build trie',
      context: `Words ${words.map(q).join(', ')} on a ${b.length} × ${b[0].length} board.`,
      before: [boardPic2(b, []), chips('words', words.map(q))],
      after: [boardPic2(b, []), triePic(t)],
      afterContext: `One trie with ${t.size - 1} nodes holds every word.`,
      right: { text: 'Put every word into one trie, then walk the board once, following the trie.', result: `trie of ${t.size - 1} nodes` },
      wrong: [
        { text: 'Run a separate board search for each word.', result: `${words.length} full board searches` },
        { text: 'Put every board path into a set and look the words up.', result: 'every path stored (too many)' },
      ],
      explain: 'Shared prefixes are walked once for all words, and a dead prefix stops the walk early.',
    })
  );
  const R = b.length;
  const C = b[0].length;
  const path: [number, number][] = [];
  const dfs = (r: number, c: number, prev: string) => {
    const p = prev + b[r][c];
    const isWord = t.get(p) === true;
    const p0: [number, number][] = [...path];
    const nexts = D4.map(([dr, dc]) => [r + dr, c + dc] as [number, number]).filter(
      ([nr, nc]) => nr >= 0 && nc >= 0 && nr < R && nc < C && !p0.some(([pr, pc]) => pr === nr && pc === nc) && !(nr === r && nc === c) && t.has(p + b[nr][nc])
    );
    steps.push(
      mk({
        at: `${cn(r, c)} → ${q(p)}`,
        context: `Cell ${cn(r, c)} holds ${q(b[r][c])}; trie node ${prev ? q(prev) : 'root'} has a child ${q(p)}. Found so far: ${found.length ? found.map(q).join(', ') : 'none'}.`,
        before: [boardPic2(b, p0, [r, c]), triePic(t, { [prev]: 'w' }), fc()],
        after: [boardPic2(b, [...p0, [r, c]]), triePic(t, { [p]: isWord ? 'g' : 'w' }), chips('found', [...found, ...(isWord ? [p] : [])].map(q).concat(found.length || isWord ? [] : ['—']))],
        afterContext: isWord ? `${q(p)} is a word: recorded; ${nexts.length ? 'keep going for longer words' : 'no neighbour continues'}.` : `At ${q(p)}; ${nexts.length ? `neighbours that continue: ${nexts.map(([nr, nc]) => cn(nr, nc)).join(', ')}` : 'no neighbour continues'}.`,
        right: isWord
          ? { text: `${q(p)} is a word: record it, clear its flag (no repeats), keep exploring.`, result: `found + ${q(p)}` }
          : { text: `Mark ${cn(r, c)}, move to trie node ${q(p)}, and try neighbours that have a trie child.`, result: `at ${q(p)}, next ${nexts.length ? nexts.map(([nr, nc]) => cn(nr, nc)).join(', ') : 'none'}` },
        wrong: [
          ...(isWord ? [{ text: `Record ${q(p)} and stop the whole search.`, result: `found + ${q(p)} only (other words missed)` }] : []),
          ...(isWord && kids(t, p).length ? [{ text: `Record ${q(p)} but stop this path.`, result: `found + ${q(p)} (longer words through it missed)` }] : []),
          ...(!isWord ? [{ text: `${q(p)} is not a word: go back.`, result: `back up (prefix ${q(p)} dropped)` }] : []),
          { text: 'Try every neighbour, trie child or not.', result: 'explores dead prefixes' },
          ...(!isWord ? [{ text: `Record ${q(p)}.`, result: `found + ${q(p)} (only a prefix)` }] : []),
        ],
        explain: isWord ? 'Clearing the flag stops the same word being added twice from another path.' : 'The trie says at once whether this path can still become a word.',
      })
    );
    if (isWord) {
      found.push(p);
      t.set(p, false);
    }
    path.push([r, c]);
    for (const [dr, dc] of D4) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr < 0 || nc < 0 || nr >= R || nc >= C) continue;
      if (path.some(([pr, pc]) => pr === nr && pc === nc)) continue;
      if (!t.has(p + b[nr][nc])) continue;
      dfs(nr, nc, p);
    }
    path.pop();
  };
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (t.has(b[r][c])) dfs(r, c, '');
  return { steps, result: `[${[...found].sort().join(', ')}]` };
}

function existsOnBoard(b: string[][], w: string): boolean {
  const R = b.length;
  const C = b[0].length;
  const go = (r: number, c: number, i: number, used: Set<number>): boolean => {
    if (r < 0 || c < 0 || r >= R || c >= C || used.has(r * C + c) || b[r][c] !== w[i]) return false;
    if (i === w.length - 1) return true;
    const u = new Set(used).add(r * C + c);
    return go(r + 1, c, i + 1, u) || go(r - 1, c, i + 1, u) || go(r, c + 1, i + 1, u) || go(r, c - 1, i + 1, u);
  };
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (go(r, c, 0, new Set())) return true;
  return false;
}

export const wordSearchII: Problem<Board2, string> = {
  id: 'word-search-ii',
  pattern: 'tries',
  title: 'Word search II',
  level: 'Hard',
  summary: 'Walk the board and the trie together.',
  takeaway: 'Build one trie of all the words. DFS from every cell, moving in the trie at the same time: a neighbour is worth visiting only if the trie has a child for its letter. When the trie node is a word end, record it and clear the flag so it is not found twice.',
  defaultInput: 'cat, ore ; cat, core, ate, rot',
  secondInput: 'ab, cd ; abd, ca',
  custom: true,
  inputHint: 'rows of lowercase letters separated by commas ; words separated by commas. Up to 3 × 3 cells and 4 distinct words of 2 to 4 letters. Example: ab, cd ; abd, ca',
  parse(text) {
    const parts = splitParts(text, 2, 'row, row ; word, word   e.g. ab, cd ; abd, ca');
    if (!parts.ok) return parts;
    const rows = parts.value[0].split(',').map((x) => x.trim()).filter(Boolean);
    if (!rows.length || rows.length > 3 || rows.some((x) => !/^[a-z]{1,3}$/.test(x))) return { ok: false, error: 'Use 1 to 3 rows of 1 to 3 lowercase letters.' };
    if (new Set(rows.map((x) => x.length)).size !== 1) return { ok: false, error: 'All rows must have the same length.' };
    const words = parts.value[1].split(',').map((x) => x.trim()).filter(Boolean);
    if (!words.length || words.length > 4 || words.some((w) => !/^[a-z]{2,4}$/.test(w))) return { ok: false, error: 'Give 1 to 4 words of 2 to 4 lowercase letters.' };
    if (new Set(words).size !== words.length) return { ok: false, error: 'Words must be distinct.' };
    const v = { b: rows.map((x) => x.split('')), words };
    const n = ws2Trace(v).steps.length;
    if (n > 40) return { ok: false, error: `That needs ${n} steps; use a smaller board or fewer words (at most 40 steps).` };
    return { ok: true, value: v };
  },
  trace: ws2Trace,
  solve: ({ b, words }) => `[${words.filter((w) => existsOnBoard(b, w)).sort().join(', ')}]`,
  hint: 'Searching for each word separately repeats the same prefixes. What structure shares them?',
  java: `List<String> findWords(char[][] board, String[] words) {
    Node root = new Node();
    for (String w : words) {
        Node n = root;
        for (char c : w.toCharArray()) {
            if (n.next[c - 'a'] == null) n.next[c - 'a'] = new Node();
            n = n.next[c - 'a'];
        }
        n.word = w;
    }
    List<String> out = new ArrayList<>();
    for (int r = 0; r < board.length; r++)
        for (int c = 0; c < board[0].length; c++) dfs(board, r, c, root, out);
    return out;
}
void dfs(char[][] b, int r, int c, Node parent, List<String> out) {
    if (r < 0 || c < 0 || r >= b.length || c >= b[0].length) return;
    char ch = b[r][c];
    if (ch == '#' || parent.next[ch - 'a'] == null) return;
    Node node = parent.next[ch - 'a'];
    if (node.word != null) {
        out.add(node.word);
        node.word = null;
    }
    b[r][c] = '#';
    dfs(b, r + 1, c, node, out);
    dfs(b, r - 1, c, node, out);
    dfs(b, r, c + 1, node, out);
    dfs(b, r, c - 1, node, out);
    b[r][c] = ch;
}`,
  bug: {
    code: `Node node = parent.next[ch - 'a'];
if (node.word != null) {
    out.add(node.word);
}
b[r][c] = '#';
dfs(b, r + 1, c, node, out);
dfs(b, r - 1, c, node, out);
dfs(b, r, c + 1, node, out);
dfs(b, r, c - 1, node, out);
b[r][c] = ch;`,
    question: 'On the board "ab, ba" with the word "ab", what does this return?',
    correct: '["ab", "ab", "ab", "ab"]: the word is reached from several paths and recorded each time.',
    wrong: ['["ab"], which is right.', '[] (nothing found).', 'It throws.'],
    explain: 'Clear the word (node.word = null) after recording it.',
  },
  why: {
    question: 'Why walk the trie while walking the board?',
    correct: 'The trie tells at each step whether the current path is still a prefix of some word, so dead paths are cut at once for all words together.',
    wrong: ['Because the board is sorted.', 'Because tries store board positions.', 'Because DFS needs a trie to terminate.'],
    explain: 'One walk serves every word.',
  },
  pseudo: {
    decisions: [
      { label: 'build one trie of all words', any: [/(trie|prefix tree)/] },
      { label: 'DFS from each cell, following trie children', any: [/(dfs|depth|explore|neighbo).{0,80}(trie|child|node)/, /(trie|child|node).{0,80}(dfs|neighbo|cell)/] },
      { label: 'record at a word end and clear it', any: [/(clear|remove|null|unset|delete).{0,40}(word|flag|end)/, /(word|flag|end).{0,40}(clear|remove|null|unset)/] },
    ],
  },
  javaCheck: {
    must: [must(/\w+\s*\.\s*\w*word\w*\s*=\s*null|\w+\s*\.\s*\w*end\w*\s*=\s*false/i, 'After recording a word, clear it so it is not found twice.')],
  },
};
