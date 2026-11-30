import { describe, expect, it } from 'vitest';
import { PROBLEMS, PLANNED, PATTERNS, problemById } from './catalog';
import { buildRound, keySteps } from './state';
import { MODES } from './types';
import questions from '../data/questions.json';
import answers from '../data/answers.json';
import { levelOrder, randomTreeText } from './problems/kit';

/** Small deterministic RNG so fuzz inputs are the same every run. */
function rng(seed: number) {
  let x = seed || 1;
  return () => {
    x ^= x << 13;
    x ^= x >>> 17;
    x ^= x << 5;
    return (x >>> 0) / 4294967296;
  };
}
const ri = (r: () => number, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
const list = (r: () => number, n: number, lo: number, hi: number) => Array.from({ length: n }, () => ri(r, lo, hi));

/** Random inputs in each problem's own format. Inputs the parser rejects are skipped. */
const FUZZ: Record<string, (r: () => number) => string> = {
  lifo: (r) => {
    const ops: string[] = [];
    let size = 0;
    for (let k = ri(r, 2, 8); k > 0; k--) {
      if (size && r() < 0.45) {
        ops.push('pop');
        size--;
      } else {
        ops.push(`push ${ri(r, 0, 20)}`);
        size++;
      }
    }
    return ops.join(', ');
  },
  'valid-parentheses': (r) => Array.from({ length: ri(r, 1, 10) }, () => '()[]{}'[ri(r, 0, 5)]).join(''),
  'reverse-polish': (r) => {
    const toks: string[] = [String(ri(r, 1, 9))];
    let depth = 1;
    for (let k = ri(r, 2, 8); k > 0; k--) {
      if (depth >= 2 && r() < 0.5) {
        toks.push('+-*/'[ri(r, 0, 3)]);
        depth--;
      } else {
        toks.push(String(ri(r, 1, 9)));
        depth++;
      }
    }
    while (depth > 1) {
      toks.push('+-*'[ri(r, 0, 2)]);
      depth--;
    }
    return toks.join(' ');
  },
  'remove-k-digits': (r) => {
    const d = Array.from({ length: ri(r, 1, 8) }, () => ri(r, 0, 9)).join('');
    return `${d} ; ${ri(r, 0, d.length)}`;
  },
  'car-fleet': (r) => {
    const n = ri(r, 1, 5);
    const pos = new Set<number>();
    while (pos.size < n) pos.add(ri(r, 0, 14));
    return `15 ; [${[...pos].join(', ')}] ; [${list(r, n, 1, 5).join(', ')}]`;
  },
  'generate-parentheses': (r) => String(ri(r, 1, 3)),
  'asteroid-collision': (r) => `[${list(r, ri(r, 2, 7), 1, 9).map((v) => (r() < 0.5 ? -v : v)).join(', ')}]`,
  'score-of-parentheses': (r) => {
    let s = '';
    let open = 0;
    const n = ri(r, 1, 5);
    let used = 0;
    while (used < n || open > 0) {
      if (used < n && (open === 0 || r() < 0.5)) {
        s += '(';
        open++;
        used++;
      } else {
        s += ')';
        open--;
      }
    }
    return s;
  },
  'remove-k-adjacent': (r) => `${Array.from({ length: ri(r, 1, 10) }, () => 'ab'[ri(r, 0, 1)]).join('')} ; ${ri(r, 2, 3)}`,
  'decode-string': (r) => (r() < 0.5 ? `${ri(r, 1, 3)}[${'ab'[ri(r, 0, 1)]}${ri(r, 1, 3)}[c]]d` : `a${ri(r, 1, 4)}[bc]`),
};
FUZZ['array-stack'] = FUZZ.lifo;
FUZZ['min-stack'] = (r) => {
  const ops: string[] = [];
  let size = 0;
  for (let k = ri(r, 2, 9); k > 0; k--) {
    const x = r();
    if (size && x < 0.3) {
      ops.push('pop');
      size--;
    } else if (size && x < 0.5) ops.push('getMin');
    else {
      ops.push(`push ${ri(r, 1, 6)}`);
      size++;
    }
  }
  return ops.join(', ');
};
FUZZ['contains-duplicate'] = (r) => (r() < 0.05 ? '[]' : `[${list(r, ri(r, 1, 8), 1, 9).join(', ')}]`);
FUZZ['valid-anagram'] = (r) => {
  const a = Array.from({ length: ri(r, 1, 6) }, () => 'abcd'[ri(r, 0, 3)]).join('');
  const b = r() < 0.5 ? [...a].sort(() => r() - 0.5).join('') : Array.from({ length: ri(r, 1, 6) }, () => 'abcd'[ri(r, 0, 3)]).join('');
  return `${a} ; ${b}`;
};
FUZZ['two-sum'] = (r) => `[${list(r, ri(r, 2, 7), -5, 9).join(', ')}] ; ${ri(r, -4, 14)}`;
FUZZ['group-anagrams'] = (r) => Array.from({ length: ri(r, 2, 6) }, () => Array.from({ length: ri(r, 1, 3) }, () => 'abc'[ri(r, 0, 2)]).join('')).join(' ');
FUZZ['product-except-self'] = (r) => `[${list(r, ri(r, 2, 6), -3, 5).join(', ')}]`;
FUZZ['longest-consecutive'] = (r) => `[${list(r, ri(r, 1, 8), 0, 12).join(', ')}]`;
FUZZ['top-k-frequent'] = (r) => `[${list(r, ri(r, 1, 9), 1, 4).join(', ')}] ; ${ri(r, 1, 3)}`;
FUZZ['encode-decode'] = (r) => JSON.stringify(Array.from({ length: ri(r, 1, 4) }, () => Array.from({ length: ri(r, 0, 5) }, () => 'a#1 b2'[ri(r, 0, 5)]).join('')));
FUZZ['valid-palindrome'] = (r) => Array.from({ length: ri(r, 1, 14) }, () => 'aAbB ,!1'[ri(r, 0, 7)]).join('');
FUZZ['two-sum-ii'] = (r) => `[${list(r, ri(r, 2, 8), -9, 12).sort((a, b) => a - b).join(', ')}] ; ${ri(r, -10, 20)}`;
FUZZ['three-sum'] = (r) => `[${list(r, ri(r, 3, 7), -5, 5).join(', ')}]`;
FUZZ['container-water'] = (r) => `[${list(r, ri(r, 2, 8), 0, 9).join(', ')}]`;
FUZZ['trapping-rain'] = (r) => `[${list(r, ri(r, 1, 8), 0, 6).join(', ')}]`;
const strict = (r: () => number, n: number) => [...new Set(list(r, n, -20, 40))].sort((a, b) => a - b);
const rotate = (a: number[], k: number) => [...a.slice(k), ...a.slice(0, k)];
FUZZ['binary-search'] = (r) => { const a = strict(r, ri(r, 1, 9)); return `[${a.join(', ')}] ; ${r() < 0.6 ? a[ri(r, 0, a.length - 1)] : ri(r, -20, 40)}`; };
FUZZ['search-matrix'] = (r) => {
  const rows = ri(r, 1, 4), cols = ri(r, 1, 4);
  let v = ri(r, -20, 5);
  const m = Array.from({ length: rows }, () => Array.from({ length: cols }, () => (v += ri(r, 1, 4))));
  return `[${m.map((x) => `[${x.join(', ')}]`).join(', ')}] ; ${r() < 0.5 ? m[ri(r, 0, rows - 1)][ri(r, 0, cols - 1)] : ri(r, -20, 60)}`;
};
FUZZ['koko-bananas'] = (r) => { const p = list(r, ri(r, 1, 5), 1, 30); return `[${p.join(', ')}] ; ${ri(r, p.length, 30)}`; };
FUZZ['find-min-rotated'] = (r) => { const a = strict(r, ri(r, 1, 8)); return `[${rotate(a, ri(r, 0, a.length - 1)).join(', ')}]`; };
FUZZ['search-rotated'] = (r) => { const a = rotate(strict(r, ri(r, 1, 8)), 0); const b = rotate(a, ri(r, 0, a.length - 1)); return `[${b.join(', ')}] ; ${r() < 0.6 ? b[ri(r, 0, b.length - 1)] : ri(r, -20, 40)}`; };
FUZZ['time-map'] = (r) => {
  const ops: string[] = []; let t = 0;
  for (let k = ri(r, 1, 7); k > 0; k--) {
    if (r() < 0.5) { t += ri(r, 1, 4); ops.push(`set ${'ab'[ri(r, 0, 1)]} v${ri(r, 1, 9)} ${t}`); }
    else ops.push(`get ${'ab'[ri(r, 0, 1)]} ${ri(r, 0, 30)}`);
  }
  if (!ops.some((o) => o.startsWith('get'))) ops.push('get a 5');
  return ops.slice(-7).join(', ');
};
FUZZ['median-two-sorted'] = (r) => {
  const n1 = ri(r, 0, 5), n2 = ri(r, n1 === 0 ? 1 : 0, 5);
  const s = (n: number) => (n ? `[${list(r, n, -9, 9).sort((a, b) => a - b).join(', ')}]` : '[]');
  return `${s(n1)} ; ${s(n2)}`;
};
FUZZ['find-duplicate'] = (r) => {
  const n = ri(r, 1, 7);
  const d = ri(r, 1, n);
  const a = [d, d, ...Array.from({ length: n }, (_, i) => i + 1).filter((x) => x !== d && r() < 0.8)];
  while (a.length < n + 1) a.push(d);
  return `[${a.slice(0, n + 1).sort(() => r() - 0.5).join(', ')}]`;
};
FUZZ['valid-sudoku'] = (r) => {
  const b = Array.from({ length: 9 }, () => Array(9).fill('.'));
  for (let k = ri(r, 1, 12); k > 0; k--) b[ri(r, 0, 8)][ri(r, 0, 8)] = String(ri(r, 1, 9));
  return b.map((row) => row.join('')).join('/');
};
for (const id of ['next-greater', 'daily-temperatures', 'next-smaller', 'what-the-pop-is-for', 'stock-span', 'largest-rectangle']) {
  FUZZ[id] = (r) => `[${list(r, ri(r, 2, 7), 1, 9).join(', ')}]`;
}

// ---------- Sliding Window
const word = (r: () => number, n: number, abc: string) => Array.from({ length: n }, () => abc[ri(r, 0, abc.length - 1)]).join('');
FUZZ['max-sum-k'] = (r) => { const a = list(r, ri(r, 1, 8), -9, 15); return `[${a.join(', ')}] ; ${ri(r, 1, a.length)}`; };
FUZZ['buy-sell-stock'] = (r) => `[${list(r, ri(r, 1, 8), 0, 30).join(', ')}]`;
FUZZ['longest-unique'] = (r) => word(r, ri(r, 1, 10), 'abcde');
FUZZ['min-subarray-sum'] = (r) => `[${list(r, ri(r, 1, 8), 1, 9).join(', ')}] ; ${ri(r, 1, 25)}`;
FUZZ['permutation-in-string'] = (r) => { const s = word(r, ri(r, 2, 9), 'abcd'); const m = ri(r, 1, Math.min(4, s.length)); const i = ri(r, 0, s.length - m); const p = r() < 0.5 ? [...s.slice(i, i + m)].sort(() => r() - 0.5).join('') : word(r, m, 'abcd'); return `${p} ; ${s}`; };
FUZZ['char-replacement'] = (r) => `${word(r, ri(r, 1, 9), 'ABC')} ; ${ri(r, 0, 3)}`;
FUZZ['when-to-record'] = (r) => `[${list(r, ri(r, 1, 8), 1, 9).join(', ')}] ; ${ri(r, 1, 20)}`;
FUZZ['min-window'] = (r) => `${word(r, ri(r, 1, 9), 'abcd')} ; ${word(r, ri(r, 1, 3), 'abcd')}`;
FUZZ['window-max'] = FUZZ['max-sum-k'];

// ---------- Linked List
const sortedL = (r: () => number, n: number) => list(r, n, -5, 15).sort((a, b) => a - b);
const lst = (a: number[]) => `[${a.join(', ')}]`;
FUZZ['reverse-list'] = (r) => lst(list(r, ri(r, 1, 7), -9, 20));
FUZZ['merge-two'] = (r) => `${lst(sortedL(r, ri(r, 0, 5)))} ; ${lst(sortedL(r, ri(r, 0, 5)))}`;
FUZZ['list-cycle'] = (r) => { const n = ri(r, 1, 8); return `${lst(list(r, n, 0, 20))} ; ${r() < 0.4 ? -1 : ri(r, 0, n - 1)}`; };
FUZZ['reorder-list'] = (r) => lst(list(r, ri(r, 2, 8), -9, 20));
FUZZ['remove-nth'] = (r) => { const n = ri(r, 1, 7); return `${lst(list(r, n, 0, 20))} ; ${ri(r, 1, n)}`; };
FUZZ['copy-random'] = (r) => { const n = ri(r, 1, 5); return `[${Array.from({ length: n }, () => `[${ri(r, -9, 20)}, ${r() < 0.3 ? 'null' : ri(r, 0, n - 1)}]`).join(', ')}]`; };
FUZZ['add-two'] = (r) => { const d = () => { const a = list(r, ri(r, 1, 5), 0, 9); if (a.length > 1 && a[a.length - 1] === 0) a[a.length - 1] = ri(r, 1, 9); return lst(a); }; return `${d()} ; ${d()}`; };
FUZZ['lru-cache'] = (r) => { const ops = Array.from({ length: ri(r, 1, 8) }, () => (r() < 0.55 ? `put ${ri(r, 0, 4)} ${ri(r, 0, 99)}` : `get ${ri(r, 0, 4)}`)); if (!ops.some((o) => o.startsWith('get'))) ops[ops.length - 1] = `get ${ri(r, 0, 4)}`; return `${ri(r, 1, 3)} ; ${ops.join(', ')}`; };
FUZZ['merge-k'] = (r) => Array.from({ length: ri(r, 2, 4) }, () => lst(sortedL(r, ri(r, 0, 3)))).join(' ; ');
FUZZ['reverse-k-group'] = (r) => { const n = ri(r, 1, 8); return `${lst(list(r, n, 0, 20))} ; ${ri(r, 1, n)}`; };

// ---------- Trees
const tr = (r: () => number, lo = 1, hi = 30) => randomTreeText(r, { levels: r() < 0.7 ? 3 : 4, lo, hi, fill: r() < 0.7 ? 0.6 : 0.4 });
const bstHeap = (r: () => number, n: number) => {
  const h: (number | null)[] = Array(15).fill(null);
  const used = new Set<number>();
  for (let k = 0; k < n; k++) {
    const v = ri(r, 1, 30);
    if (used.has(v)) continue;
    let i = 0;
    while (i < 15 && h[i] !== null) i = v < (h[i] as number) ? 2 * i + 1 : 2 * i + 2;
    if (i < 15) {
      h[i] = v;
      used.add(v);
    }
  }
  return h;
};
const bst = (r: () => number) => levelOrder(bstHeap(r, ri(r, 1, 8)));
const bstVals = (s: string) => s.replace(/[[\]]/g, '').split(',').map((x) => x.trim()).filter((x) => x && x !== 'null');
FUZZ['invert-tree'] = (r) => tr(r);
FUZZ['max-depth'] = (r) => tr(r);
FUZZ['diameter'] = (r) => tr(r);
FUZZ['balanced-tree'] = (r) => tr(r);
FUZZ['same-tree'] = (r) => { const a = tr(r, 1, 4); return `${a} ; ${r() < 0.4 ? a : tr(r, 1, 4)}`; };
FUZZ['subtree-of'] = (r) => { const a = tr(r, 1, 5); const b = randomTreeText(r, { levels: ri(r, 1, 2), lo: 1, hi: 5 }); return `${a} ; ${b}`; };
FUZZ['lca-bst'] = (r) => { const t = bst(r); const v = bstVals(t); const p = v[ri(r, 0, v.length - 1)]; const q = v[ri(r, 0, v.length - 1)]; return `${t} ; ${p} ; ${q}`; };
FUZZ['level-order'] = (r) => tr(r);
FUZZ['right-side'] = (r) => tr(r);
FUZZ['good-nodes'] = (r) => tr(r, 1, 9);
FUZZ['validate-bst'] = (r) => (r() < 0.5 ? bst(r) : tr(r));
FUZZ['kth-smallest'] = (r) => { const t = bst(r); return `${t} ; ${ri(r, 1, bstVals(t).length)}`; };
FUZZ['build-tree'] = (r) => {
  const vals = [...new Set(list(r, 9, 1, 30))];
  const h = randomTreeText(r, { levels: r() < 0.6 ? 3 : 4, lo: 1, hi: 1, fill: 0.5 });
  const heap = h.replace(/[[\]]/g, '').split(',').map((x) => x.trim());
  let k = 0;
  const lab = heap.map((x) => (x === 'null' ? 'null' : String(vals[k++] ?? 99 + k)));
  // rebuild as nodes from level order to get pre/in
  type N = { v: string; l: N | null; r: N | null };
  const root: N = { v: lab[0], l: null, r: null };
  const q: N[] = [root];
  let i = 1;
  while (q.length && i < lab.length) {
    const n = q.shift()!;
    for (const side of ['l', 'r'] as const) {
      if (i < lab.length && lab[i] !== 'null') { n[side] = { v: lab[i], l: null, r: null }; q.push(n[side]!); }
      i++;
    }
  }
  const pre = (n: N | null): string[] => (n ? [n.v, ...pre(n.l), ...pre(n.r)] : []);
  const ino = (n: N | null): string[] => (n ? [...ino(n.l), n.v, ...ino(n.r)] : []);
  const p = pre(root);
  const o = ino(root);
  if (r() < 0.1) o.reverse();
  return `[${p.join(', ')}] ; [${o.join(', ')}]`;
};
FUZZ['max-path-sum'] = (r) => tr(r, -9, 9);
FUZZ['serialize-tree'] = (r) => tr(r);

// ---------- Heap
FUZZ['kth-stream'] = (r) => { const k = ri(r, 1, 4); const n = ri(r, k - 1, 5); return `${k} ; ${lst(list(r, n, -20, 30))} ; ${lst(list(r, ri(r, 1, 9 - n), -20, 30))}`; };
FUZZ['last-stone'] = (r) => lst(list(r, ri(r, 1, 8), 1, 20));
FUZZ['k-closest'] = (r) => {
  const pts: [number, number][] = [];
  const seen = new Set<number>();
  for (let t = 0; t < 40 && pts.length < ri(r, 1, 6); t++) { const p: [number, number] = [ri(r, -6, 6), ri(r, -6, 6)]; const d = p[0] * p[0] + p[1] * p[1]; if (!seen.has(d)) { seen.add(d); pts.push(p); } }
  return `[${pts.map((p) => `[${p[0]}, ${p[1]}]`).join(', ')}] ; ${ri(r, 1, pts.length)}`;
};
FUZZ['kth-largest'] = (r) => { const n = ri(r, 1, 8); return `${lst(list(r, n, -20, 30))} ; ${ri(r, 1, n)}`; };
FUZZ['task-scheduler'] = (r) => `${Array.from({ length: ri(r, 1, 12) }, () => 'ABCDE'[ri(r, 0, ri(r, 0, 4))]).join('')} ; ${ri(r, 0, 4)}`;
FUZZ['design-twitter'] = (r) => {
  const ops: string[] = [];
  let id = 1;
  for (let k = ri(r, 1, 7); k > 0; k--) {
    const x = r();
    if (x < 0.45) ops.push(`post ${ri(r, 1, 3)} ${(id += ri(r, 1, 9))}`);
    else if (x < 0.65) { const a = ri(r, 1, 3); ops.push(`follow ${a} ${(a % 3) + 1}`); }
    else if (x < 0.75) { const a = ri(r, 1, 3); ops.push(`unfollow ${a} ${(a % 3) + 1}`); }
    else ops.push(`feed ${ri(r, 1, 3)}`);
  }
  ops.push(`feed ${ri(r, 1, 3)}`);
  return ops.join(', ');
};
FUZZ['find-median'] = (r) => lst(list(r, ri(r, 1, 8), -20, 30));

// ---------- Backtracking
const distinct = (r: () => number, n: number, lo: number, hi: number) => { const s = new Set<number>(); for (let t = 0; t < 30 && s.size < n; t++) s.add(ri(r, lo, hi)); return [...s]; };
FUZZ['subsets'] = (r) => lst(distinct(r, ri(r, 1, 3), -20, 20));
FUZZ['combination-sum'] = (r) => `${lst(distinct(r, ri(r, 1, 3), 2, 9))} ; ${ri(r, 1, 10)}`;
FUZZ['permutations'] = (r) => lst(distinct(r, ri(r, 1, 3), -20, 20));
FUZZ['subsets-ii'] = (r) => lst(list(r, ri(r, 1, 4), 1, 3));
FUZZ['combination-sum-ii'] = (r) => `${lst(list(r, ri(r, 1, 5), 1, 5))} ; ${ri(r, 1, 9)}`;
FUZZ['word-search'] = (r) => {
  const R = ri(r, 1, 3);
  const C = ri(r, 1, 4);
  const rows = Array.from({ length: R }, () => Array.from({ length: C }, () => 'abc'[ri(r, 0, 2)]).join(''));
  return `${rows.join(', ')} ; ${Array.from({ length: ri(r, 2, 4) }, () => 'abc'[ri(r, 0, 2)]).join('')}`;
};
FUZZ['palindrome-partition'] = (r) => Array.from({ length: ri(r, 1, 4) }, () => 'ab'[ri(r, 0, 1)]).join('');
FUZZ['phone-letters'] = (r) => Array.from({ length: ri(r, 1, 2) }, () => String(ri(r, 2, 9))).join('');
FUZZ['n-queens'] = (r) => String(ri(r, 1, 4));

// ---------- Tries
const tw = (r: () => number, lo: number, hi: number) => Array.from({ length: ri(r, lo, hi) }, () => 'abc'[ri(r, 0, 2)]).join('');
FUZZ['implement-trie'] = (r) => {
  const ops = Array.from({ length: ri(r, 1, 6) }, () => { const x = r(); return `${x < 0.5 ? 'insert' : x < 0.8 ? 'search' : 'startsWith'} ${tw(r, 1, 3)}`; });
  ops.push(`search ${tw(r, 1, 3)}`);
  return ops.join(', ');
};
FUZZ['add-search-words'] = (r) => {
  const ops = Array.from({ length: ri(r, 1, 4) }, () => `add ${tw(r, 1, 3)}`);
  for (let k = ri(r, 1, 2); k > 0; k--) ops.push(`search ${Array.from({ length: ri(r, 1, 3) }, () => 'abc.'[ri(r, 0, 3)]).join('')}`);
  return ops.join(', ');
};
FUZZ['word-search-ii'] = (r) => {
  const R = ri(r, 1, 2);
  const C = ri(r, 1, 3);
  const rows = Array.from({ length: R }, () => Array.from({ length: C }, () => 'abcd'[ri(r, 0, 3)]).join(''));
  const words = [...new Set(Array.from({ length: ri(r, 1, 3) }, () => Array.from({ length: ri(r, 2, 3) }, () => 'abcd'[ri(r, 0, 3)]).join('')))];
  return `${rows.join(', ')} ; ${words.join(', ')}`;
};

describe('arcade catalog', () => {
  it('has ten patterns in the agreed order', () => {
    expect(PATTERNS.map((p) => p.label)).toEqual([
      'Stack', 'Arrays & Hashing', 'Sliding Window', 'Two Pointers', 'Binary Search', 'Linked List', 'Trees', 'Heap', 'Backtracking', 'Tries',
    ]);
  });
  it('ships every listed Stack problem as playable', () => {
    const stack = PROBLEMS.filter((p) => p.pattern === 'stack').map((p) => p.title);
    expect(stack.sort()).toEqual(
      [
        'LIFO', 'Array stack', 'Valid parentheses', 'Min stack', 'Reverse Polish notation', 'Next greater index', 'Daily temperatures',
        'Next smaller index', 'Stock span', 'Remove k digits', 'Car fleet', 'Generate parentheses', 'Asteroid collision',
        'Score of parentheses', 'Remove k adjacent duplicates', 'Decode string', 'What the pop is for', 'Largest rectangle in histogram',
      ].sort()
    );
  });
  it('lists Generate parentheses on the Stack tab only', () => {
    const all = [...PROBLEMS, ...PLANNED].filter((p) => p.title.toLowerCase() === 'generate parentheses');
    expect(all.map((p) => p.pattern)).toEqual(['stack']);
  });
  it('never lists a problem twice', () => {
    const ids = [...PROBLEMS, ...PLANNED].map((p) => `${p.pattern}|${p.title.toLowerCase()}`);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(PROBLEMS.map((p) => p.id)).size).toBe(PROBLEMS.length);
  });
});

describe.each(PROBLEMS.map((p) => [p.id, p] as const))('trace %s', (_id, p) => {
  const inputs = [p.defaultInput, p.secondInput];
  it('parses its own inputs', () => {
    for (const t of inputs) expect(p.parse(t).ok, t).toBe(true);
  });
  it('replays to the same answer as an independent solver (default, second and fuzzed inputs)', () => {
    const fuzz = FUZZ[p.id] as ((r: () => number) => string) | undefined;
    const all = [...inputs];
    if (fuzz) {
      const r = rng(p.id.length * 7919 + 13);
      for (let k = 0; k < 120; k++) all.push(fuzz(r));
    }
    let checked = 0;
    for (const t of all) {
      const parsed = p.parse(t);
      if (!parsed.ok) continue;
      checked++;
      const tr = p.trace(parsed.value);
      expect(tr.result, t).toEqual(p.solve(parsed.value));
      // My example inputs are playable too, so every fuzzed trace must keep one right move per step.
      for (const s of tr.steps) {
        expect(new Set(s.options.map((o) => o.text)).size, `${t} ${s.at}`).toBe(s.options.length);
        expect(new Set(s.options.map((o) => o.result)).size, `${t} ${s.at}`).toBe(s.options.length);
        expect(s.options.length, `${t} ${s.at}`).toBeGreaterThanOrEqual(2);
      }
    }
    expect(checked).toBeGreaterThanOrEqual(2);
    // Fuzzers must mostly produce valid inputs, or the replay check means little.
    if (fuzz) expect(checked, 'valid fuzzed inputs').toBeGreaterThanOrEqual(60);
  });
  it('gives every step one right move and distinct wrong ones (text and picture)', () => {
    for (const t of inputs) {
      const parsed = p.parse(t);
      if (!parsed.ok) throw new Error(parsed.error);
      const steps = p.trace(parsed.value).steps;
      expect(keySteps(steps).length, t).toBeGreaterThan(0);
      for (const s of steps) {
        expect(new Set(s.options.map((o) => o.text)).size).toBe(s.options.length);
        expect(new Set(s.options.map((o) => o.result)).size).toBe(s.options.length);
        expect(s.options.length).toBeGreaterThanOrEqual(2);
        if (s.key) expect(s.options.length, `${t} ${s.at}`).toBeGreaterThanOrEqual(3);
        expect(s.explain.length).toBeGreaterThan(10);
      }
    }
  });
  it('never puts the after picture in the before picture or the question context', () => {
    for (const s of keySteps(p.trace((p.parse(p.defaultInput) as { ok: true; value: unknown }).value).steps)) {
      expect(JSON.stringify(s.before)).not.toEqual(JSON.stringify(s.after));
      expect(s.context).not.toContain(s.options[0].text);
      expect(s.context).not.toEqual(s.afterContext);
    }
  });
  it('builds all four modes', () => {
    for (const mode of MODES) {
      const r = buildRound({ problemId: p.id, mode });
      expect('error' in r, mode).toBe(false);
      if (!('error' in r)) {
        expect(r.choices.length).toBeGreaterThanOrEqual(3);
        expect(r.choices.filter((c) => c.orig === 0)).toHaveLength(1);
      }
    }
  });
  it('has a bug round with one real mistake and an explain round', () => {
    expect(p.bug.code.length).toBeGreaterThan(20);
    expect(p.bug.wrong.length).toBeGreaterThanOrEqual(2);
    expect(p.why.wrong.length).toBeGreaterThanOrEqual(2);
    expect(p.java.length).toBeGreaterThan(40);
  });
});

describe('hand-checked frames', () => {
  it('Next greater on [2, 5, 1, 6], i = 1: before holds index 0 (value 2), after pops it and pushes 1', () => {
    const p = problemById('next-greater')!;
    const steps = p.trace([2, 5, 1, 6]).steps;
    const s = steps[1];
    expect(s.at).toBe('i = 1 (value 5)');
    const stackOf = (blocks: unknown[]) => (blocks.find((b) => (b as { kind: string }).kind === 'stack') as { items: string[] }).items;
    const ansOf = (blocks: unknown[]) => (blocks.filter((b) => (b as { kind: string }).kind === 'array')[1] as { cells: string[] }).cells;
    expect(stackOf(s.before)).toEqual(['0 · 2']);
    expect(ansOf(s.before)).toEqual(['?', '?', '?', '?']);
    expect(stackOf(s.after)).toEqual(['1 · 5']);
    expect(ansOf(s.after)).toEqual(['5@1', '?', '?', '?']);
    expect(s.options[0].text).toBe('Pop index 0: the next greater of 2 is 5 (at index 1). Then push index 1.');
    // the round asks exactly this step first
    const r = buildRound({ problemId: 'next-greater', mode: 'next' });
    expect('error' in r ? '' : r.step.at).toBe('i = 1 (value 5)');
    expect(p.trace([2, 5, 1, 6]).result).toEqual(['5@1', '6@3', '6@3', '-1']);
  });
  it('Daily temperatures [21, 19, 24, 22, 20, 25]: day 24 pops 19 then 21', () => {
    const p = problemById('daily-temperatures')!;
    const s = p.trace([21, 19, 24, 22, 20, 25]).steps[2];
    expect(s.options[0].text).toContain('Pop index 1, then 0');
    expect(p.trace([21, 19, 24, 22, 20, 25]).result).toEqual(['2', '1', '3', '2', '1', '0']);
  });
  it('Min stack keeps an equal min and pops it only when it matches', () => {
    const p = problemById('min-stack')!;
    const parsed = p.parse('push 6, push 2, push 4, push 2, getMin, pop, getMin, pop, pop, getMin');
    if (!parsed.ok) throw new Error();
    const steps = p.trace(parsed.value).steps;
    expect(steps[3].options[0].text).toBe('Push 2 on main and on min: 2 <= current min 2.');
    expect(steps[5].options[0].text).toContain('pop min too');
    expect(steps[7].options[0].text).toBe('Pop 4 from main only: 4 is not the current min 2.');
    expect(p.trace(parsed.value).result).toEqual([2, 2, 6]);
  });
  it('Largest rectangle [3, 1, 4, 4, 2] finds 8 and uses width i - top - 1', () => {
    const p = problemById('largest-rectangle')!;
    const t = p.trace([3, 1, 4, 4, 2]);
    expect(t.result).toBe(8);
    expect(t.steps[4].options[0].text).toBe('Pop index 3: 4 × width 1 = 4; index 2: 4 × width 2 = 8. Push index 4.');
  });
  it('Reverse Polish "8 3 - 4 2 / *" pops b then a', () => {
    const p = problemById('reverse-polish')!;
    const t = p.trace(['8', '3', '-', '4', '2', '/', '*']);
    expect(t.steps[2].options[0].text).toBe('Pop b = 3, pop a = 8, push a - b = 5.');
    expect(t.result).toBe(10);
  });
  it('Car fleet: an equal arrival time joins the fleet ahead', () => {
    const p = problemById('car-fleet')!;
    const parsed = p.parse(p.defaultInput);
    if (!parsed.ok) throw new Error();
    const t = p.trace(parsed.value);
    expect(t.result).toBe(2);
    expect(t.steps[3].options[0].text).toContain('4 <= 4');
  });
  it('Asteroids [4, -2, 6, -6, -9] leave [-9]', () => {
    expect(problemById('asteroid-collision')!.trace([4, -2, 6, -6, -9]).result).toEqual([-9]);
  });
  it('Decode "2[r3[p]]q" is rppprpppq', () => {
    expect(problemById('decode-string')!.trace('2[r3[p]]q').result).toBe('rppprpppq');
  });
});

describe('arcade content does not reuse the question bank', () => {
  const bank = (JSON.stringify(questions) + JSON.stringify(answers)).toLowerCase();
  it('never uses "abcabcbb"', () => {
    expect(JSON.stringify(PROBLEMS.map((p) => [p.defaultInput, p.secondInput, p.bug, p.why, p.java]))).not.toContain('abcabcbb');
  });
  it('uses inputs that do not appear in bank questions or answers', () => {
    const leaks: string[] = [];
    for (const p of PROBLEMS) {
      for (const t of [p.defaultInput, p.secondInput]) {
        const forms = [t, t.replace(/\s+/g, ''), t.replace(/^\[|\]$/g, '')].map((x) => x.toLowerCase()).filter((x) => x.length >= 5);
        if (forms.some((f) => bank.includes(f))) leaks.push(`${p.id}: ${t}`);
      }
    }
    expect(leaks).toEqual([]);
  });
});
