import type { Parsed, Problem, Step } from '../types';
import { arr, chips, fmt, note, parseInt1, splitParts, stack as stackPic, tones } from '../lib';
import { must } from './common';
import { type Heap, type TNode, L, R, depthOf, has, inorder, levelOrder, mk, nodeIdx, nodesLevelOrder, parentOf, parseTree, postorder, preorder, toNodes, treePic, trim } from './kit';

const TREE_HINT = 'Level order with null for a missing child, root first, up to 4 levels and 9 nodes. Example: [4, 2, 7, null, 3]';
const tree = (t: string, o: { allowEmpty?: boolean; name?: string } = {}) => parseTree(t, { maxNodes: 9, min: -99, max: 99, ...o });
const val = (h: Heap, i: number) => h[i] as number;
const kids = (h: Heap, i: number) => [L(i), R(i)].filter((c) => has(h, c));

/** Writes a node-object subtree into heap layout at index i (dropping anything that would go past 4 levels). */
function writeSub(h: Heap, i: number, n: TNode | null) {
  if (i >= 15) return;
  while (h.length <= i) h.push(null);
  if (!n) {
    h[i] = null;
    writeSub2(h, L(i));
    writeSub2(h, R(i));
    return;
  }
  h[i] = n.val;
  writeSub(h, L(i), n.left);
  writeSub(h, R(i), n.right);
}
function writeSub2(h: Heap, i: number) {
  if (i >= h.length) return;
  h[i] = null;
  writeSub2(h, L(i));
  writeSub2(h, R(i));
}
/** Swap the two child subtrees of i. */
function swapKids(h: Heap, i: number): Heap {
  const out = [...h];
  const a = toNodes(h, L(i));
  const b = toNodes(h, R(i));
  writeSub(out, L(i), b);
  writeSub(out, R(i), a);
  return trim(out);
}
/** Subtree indices of i. */
const subOf = (h: Heap, i: number): number[] => (has(h, i) ? [i, ...subOf(h, L(i)), ...subOf(h, R(i))] : []);
const mark = (idx: number[], t: 'w' | 'g' | 'x' | 'y' | 'm') => Object.fromEntries(idx.map((i) => [i, t]));

// ---------------------------------------------------------------- Invert binary tree

export const invertTree: Problem<Heap, string> = {
  id: 'invert-tree',
  pattern: 'trees',
  title: 'Invert binary tree',
  level: 'Easy',
  summary: 'Swap children at every node.',
  takeaway: 'At every node, swap the left and right subtrees (whole subtrees, not just the child values), then do the same inside each child. Order does not matter as long as every node is visited once.',
  defaultInput: '[5, 3, 8, 1, 4, null, 9]',
  secondInput: '[2, 7]',
  custom: true,
  inputHint: TREE_HINT,
  parse: (t) => tree(t),
  trace(h0) {
    const steps: Step[] = [];
    let h = [...h0];
    const visit = (i: number) => {
      if (!has(h, i)) return;
      if (kids(h, i).length) {
        const v = val(h, i);
        const lv = has(h, L(i)) ? String(val(h, L(i))) : 'null';
        const rv = has(h, R(i)) ? String(val(h, R(i))) : 'null';
        const nh = swapKids(h, i);
        const valsOnly = [...h];
        if (has(h, L(i)) && has(h, R(i))) [valsOnly[L(i)], valsOnly[R(i)]] = [valsOnly[R(i)], valsOnly[L(i)]];
        const up = i > 0 ? (() => { const x = [...h]; [x[i], x[parentOf(i)]] = [x[parentOf(i)], x[i]]; return x; })() : null;
        steps.push(
          mk({
            at: `node ${v}`,
            context: `At node ${v}: left child ${lv}, right child ${rv}.`,
            before: [treePic(h, { [i]: 'w' })],
            after: [treePic(nh, { [i]: 'g', ...mark(kids(nh, i), 'y') }), note(`Swapped the subtrees under ${v}.`)],
            afterContext: `Under ${v}: left ${rv}, right ${lv}.`,
            right: { text: `Swap ${v}'s whole left and right subtrees (${lv} ↔ ${rv}), then go into each child.`, result: `tree ${levelOrder(nh)}` },
            wrong: [
              ...(has(h, L(i)) && has(h, R(i)) && (kids(h, L(i)).length || kids(h, R(i)).length) ? [{ text: `Swap only the values ${lv} and ${rv}; keep their children in place.`, result: `tree ${levelOrder(trim(valsOnly))} (grandchildren not moved)` }] : []),
              { text: `Skip ${v}: only leaves need swapping.`, result: `tree ${levelOrder(h)} (unchanged)` },
              ...(up ? [{ text: `Swap ${v} with its parent ${val(h, parentOf(i))}.`, result: `tree ${levelOrder(trim(up))} (moved up)` }] : []),
            ],
            explain: 'Inverting mirrors the tree: every node trades its left and right subtree.',
          })
        );
        h = nh;
      }
      visit(L(i));
      visit(R(i));
    };
    visit(0);
    return { steps, result: levelOrder(h) };
  },
  solve(h) {
    const inv = (n: TNode | null): TNode | null => (n ? { val: n.val, left: inv(n.right), right: inv(n.left) } : null);
    return nodesLevelOrder(inv(toNodes(h)));
  },
  hint: 'What does a mirror image do at a single node? Then what is left to do?',
  java: `TreeNode invertTree(TreeNode root) {
    if (root == null) return null;
    TreeNode left = invertTree(root.left);
    TreeNode right = invertTree(root.right);
    root.left = right;
    root.right = left;
    return root;
}`,
  bug: {
    code: `TreeNode invertTree(TreeNode root) {
    if (root == null) return null;
    root.left = invertTree(root.right);
    root.right = invertTree(root.left);
    return root;
}`,
    question: 'What goes wrong at a node with two children?',
    correct: 'root.left is overwritten first, so the second line inverts the new left (the old right) again; the old left subtree is lost.',
    wrong: ['Nothing: it swaps correctly.', 'It loops forever.', 'It only swaps the leaves.'],
    explain: 'Keep the old left in a variable before overwriting it.',
  },
  why: {
    question: 'Why swap whole subtrees, not just the two child values?',
    correct: 'A mirror moves everything under the left child to the right side; swapping values leaves the grandchildren on the wrong side.',
    wrong: ['Because values may repeat.', 'Because the tree is a BST.', 'Because Java cannot swap ints.'],
    explain: 'Swap the child pointers; the subtrees come along.',
  },
  pseudo: {
    decisions: [
      { label: 'swap left and right at a node', any: [/(swap|exchange|flip|switch).{0,40}(left|right|child)/] },
      { label: 'do it for every node (recurse)', any: [/(recurs|every node|each node|all nodes|children too|both children|then (go|do) (left|right|each))/] },
      { label: 'null returns null', any: [/(null|empty|none|leaf).{0,40}(return|stop|base)/, /(base case)/] },
    ],
  },
  javaCheck: {
    must: [must(/TreeNode\s+\w+\s*=\s*[^;]*\.\s*(left|right)/, 'Keep one subtree in a variable before overwriting the child pointers.')],
  },
};

// ---------------------------------------------------------------- Maximum depth

export const maxDepth: Problem<Heap, number> = {
  id: 'max-depth',
  pattern: 'trees',
  title: 'Maximum depth',
  level: 'Easy',
  summary: '1 + the deeper child.',
  takeaway: 'Each node returns 1 + the larger of its two child depths; null returns 0. Children answer first (post-order), the root answers last.',
  defaultInput: '[6, 2, 8, null, 4, 7, null, 3]',
  secondInput: '[1, null, 5]',
  custom: true,
  inputHint: TREE_HINT,
  parse: (t) => tree(t),
  trace(h) {
    const steps: Step[] = [];
    const d = new Map<number, number>();
    const done = () => [...d].map(([i, x]) => `${val(h, i)}: ${x}`);
    for (const i of postorder(h)) {
      const dl = d.get(L(i)) ?? 0;
      const dr = d.get(R(i)) ?? 0;
      const x = 1 + Math.max(dl, dr);
      const v = val(h, i);
      const before = done();
      d.set(i, x);
      const res = (y: number) => `${v} returns ${y}`;
      steps.push(
        mk({
          at: `node ${v}`,
          context: `At ${v}: left depth ${dl}${has(h, L(i)) ? '' : ' (null)'}, right depth ${dr}${has(h, R(i)) ? '' : ' (null)'}.`,
          before: [treePic(h, { ...mark([...d.keys()].filter((k) => k !== i), 'g'), [i]: 'w' }), chips('returned (node: depth)', before)],
          after: [treePic(h, { ...mark([...d.keys()], 'g') }), chips('returned (node: depth)', done())],
          afterContext: `${v} returns depth ${x}.`,
          right: { text: `Return 1 + max(${dl}, ${dr}) = ${x}.`, result: res(x) },
          wrong: [
            { text: `Return max(${dl}, ${dr}) = ${Math.max(dl, dr)}.`, result: res(Math.max(dl, dr)) + ' (forgot this node)' },
            ...(dl !== dr ? [{ text: `Return 1 + min(${dl}, ${dr}) = ${1 + Math.min(dl, dr)}.`, result: res(1 + Math.min(dl, dr)) + ' (shallower side)' }] : []),
            ...(dl && dr ? [{ text: `Return 1 + ${dl} + ${dr} = ${1 + dl + dr}.`, result: res(1 + dl + dr) + ' (added both sides)' }] : []),
            ...(depthOf(i) + 1 !== x ? [{ text: `Return the level of ${v} from the top, ${depthOf(i) + 1}.`, result: res(depthOf(i) + 1) + ' (counted from the root)' }] : []),
          ],
          explain: 'The deepest path through this node goes down its deeper side, plus this node itself.',
        })
      );
    }
    return { steps, result: d.get(0) ?? 0 };
  },
  solve(h) {
    let level = 0;
    let q = [toNodes(h)].filter((n): n is TNode => !!n);
    while (q.length) {
      level++;
      q = q.flatMap((n) => [n.left, n.right]).filter((n): n is TNode => !!n);
    }
    return level;
  },
  hint: 'If you knew the depth of both children, what would this node return?',
  java: `int maxDepth(TreeNode root) {
    if (root == null) return 0;
    return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
}`,
  bug: {
    code: `int maxDepth(TreeNode root) {
    if (root == null) return 0;
    return 1 + Math.min(maxDepth(root.left), maxDepth(root.right));
}`,
    question: 'What does this return for [1, null, 5]?',
    correct: '1 instead of 2: the missing left child gives 0, and min picks it.',
    wrong: ['2, which is right.', '0.', '3.'],
    explain: 'The depth follows the deeper child: Math.max.',
  },
  why: {
    question: 'Why does null return 0?',
    correct: 'An empty subtree has no nodes, so a leaf gets 1 + max(0, 0) = 1.',
    wrong: ['Because null has depth -1 in Java.', 'Because the root is level 0.', 'Because leaves are skipped.'],
    explain: 'The base case makes leaves count as one level.',
  },
  pseudo: {
    decisions: [
      { label: 'null returns 0', any: [/(null|empty|none).{0,30}(0|zero)/] },
      { label: '1 + the larger child depth', any: [/(1 ?\+|one plus|plus one|add one).{0,40}(max|larger|deeper|bigger)/, /(max|larger|deeper|bigger).{0,40}(\+ ?1|plus one|add one)/] },
    ],
  },
  javaCheck: {
    must: [must(/Math\s*\.\s*max/, 'Take the deeper child: Math.max.'), must(/1\s*\+|\+\s*1/, 'Count this node: 1 + ...')],
    mustNot: [must(/Math\s*\.\s*min/, 'min gives the shallowest leaf, not the depth.')],
  },
};

// ---------------------------------------------------------------- Diameter

export const diameter: Problem<Heap, number> = {
  id: 'diameter',
  pattern: 'trees',
  title: 'Diameter',
  level: 'Easy',
  summary: 'Left depth + right depth through each node.',
  takeaway: 'Each node returns its height (1 + the taller child) to its parent, and records left height + right height: the longest path that bends at this node, in edges. The answer is the best record, which may not pass through the root.',
  defaultInput: '[8, 3, 9, 1, 6, null, null, null, null, 5]',
  secondInput: '[3, 7]',
  custom: true,
  inputHint: TREE_HINT,
  parse: (t) => tree(t),
  trace(h) {
    const steps: Step[] = [];
    const ht = new Map<number, number>();
    let best = 0;
    for (const i of postorder(h)) {
      const dl = ht.get(L(i)) ?? 0;
      const dr = ht.get(R(i)) ?? 0;
      const x = 1 + Math.max(dl, dr);
      const nb = Math.max(best, dl + dr);
      const v = val(h, i);
      const doneBefore = [...ht.keys()];
      ht.set(i, x);
      const res = (b: number, ret: number) => `best ${b}, ${v} returns ${ret}`;
      steps.push(
        mk({
          at: `node ${v}`,
          context: `At ${v}: left height ${dl}, right height ${dr}; best so far ${best}.`,
          before: [treePic(h, { ...mark(doneBefore, 'g'), [i]: 'w' }), chips('best (edges)', [best])],
          after: [treePic(h, { ...mark([...ht.keys()], 'g') }), chips('best (edges)', [nb]), note(`Path bending at ${v}: ${dl} + ${dr} = ${dl + dr} edges; ${v} returns height ${x}.`)],
          afterContext: `best ${nb}; ${v} returns ${x}.`,
          right: { text: `Record ${dl} + ${dr} = ${dl + dr} (best ${nb}); return 1 + max(${dl}, ${dr}) = ${x}.`, result: res(nb, x) },
          wrong: [
            ...(dl + dr !== x ? [{ text: `Return ${dl} + ${dr} = ${dl + dr} to the parent.`, result: res(nb, dl + dr) + ' (a bent path is not a height)' }] : []),
            { text: `Record 1 + ${dl} + ${dr} = ${1 + dl + dr}.`, result: res(Math.max(best, 1 + dl + dr), x) + ' (counted nodes, not edges)' },
            ...(i !== 0 && dl + dr > best ? [{ text: `Do not record: only the root's path counts.`, result: res(best, x) + ' (missed a bend below the root)' }] : []),
          ],
          explain: 'A path can bend at any node; the height you hand up must be one straight arm.',
        })
      );
      best = nb;
    }
    return { steps, result: best };
  },
  solve(h) {
    const ids = nodeIdx(h);
    const dist = (a: number, b: number) => {
      let d = 0;
      while (a !== b) {
        if (a > b) a = parentOf(a);
        else b = parentOf(b);
        d++;
      }
      return d;
    };
    let best = 0;
    for (const a of ids) for (const b of ids) best = Math.max(best, dist(a, b));
    return best;
  },
  hint: 'The longest path bends at some node. What do you need from each child to measure it there?',
  java: `int best = 0;
int diameterOfBinaryTree(TreeNode root) {
    height(root);
    return best;
}
int height(TreeNode n) {
    if (n == null) return 0;
    int l = height(n.left), r = height(n.right);
    best = Math.max(best, l + r);
    return 1 + Math.max(l, r);
}`,
  bug: {
    code: `int height(TreeNode n) {
    if (n == null) return 0;
    int l = height(n.left), r = height(n.right);
    best = Math.max(best, l + r);
    return l + r;
}`,
    question: 'What is wrong with the value returned to the parent?',
    correct: 'It hands up a bent path (l + r) as if it were a straight arm; the parent then adds paths that cannot be joined.',
    wrong: ['Nothing: l + r is the height.', 'It should return best.', 'It should return 0 for leaves only.'],
    explain: 'Return the height 1 + max(l, r); record l + r separately.',
  },
  why: {
    question: 'Why record at every node, not only at the root?',
    correct: 'The longest path may bend below the root and never touch it.',
    wrong: ['Because the root may be null.', 'Because heights change after recording.', 'Because the tree is balanced.'],
    explain: 'Keep the best over all bends.',
  },
  pseudo: {
    decisions: [
      { label: 'return height = 1 + max(left, right)', any: [/(1 ?\+|one plus|plus one).{0,40}(max|taller|deeper|larger)/, /(height|depth).{0,40}(return|hand|up)/] },
      { label: 'record left + right at each node', any: [/(left ?\+ ?right|left plus right|sum of (the )?(two|both) (heights|depths)|l ?\+ ?r)/] },
      { label: 'keep the best', any: [/(best|max|maximum|global)/] },
    ],
  },
  javaCheck: {
    must: [
      must(/return\s+1\s*\+\s*Math\s*\.\s*max|return\s+Math\s*\.\s*max\s*\([^;]*\)\s*\+\s*1/, 'Return the height: 1 + Math.max(l, r).'),
      must(/Math\s*\.\s*max\s*\(\s*\w+\s*,\s*\w+\s*\+\s*\w+\s*\)/, 'Record left + right: best = Math.max(best, l + r).'),
    ],
  },
};

// ---------------------------------------------------------------- Balanced binary tree

export const balancedTree: Problem<Heap, boolean> = {
  id: 'balanced-tree',
  pattern: 'trees',
  title: 'Balanced binary tree',
  level: 'Easy',
  summary: 'Return -1 as soon as a side is off by 2.',
  takeaway: 'One post-order pass: each node returns its height, or -1 when it (or anything below it) is unbalanced. A -1 from a child is passed straight up; heights differing by 2 or more become -1.',
  defaultInput: '[5, 2, 9, 1, null, null, null, 0]',
  secondInput: '[4, 1, 6, null, 3]',
  custom: true,
  inputHint: TREE_HINT,
  parse: (t) => tree(t),
  trace(h) {
    const steps: Step[] = [];
    const ht = new Map<number, number>();
    const done = () => [...ht].map(([i, x]) => `${val(h, i)}: ${x}`);
    const go = (i: number): number => {
      if (!has(h, i)) return 0;
      const dl = go(L(i));
      const v = val(h, i);
      const dr = dl === -1 ? NaN : go(R(i));
      const before = [treePic(h, { ...mark([...ht.keys()], 'g'), [i]: 'w' }), chips('returned (node: height)', done())];
      let ret: number;
      let text: string;
      let why: string;
      const wrong: { text: string; result: string }[] = [];
      const res = (x: number) => `${v} returns ${x}`;
      if (dl === -1) {
        ret = -1;
        text = `Left returned -1: return -1 now, without visiting the right side.`;
        why = 'Something below is already unbalanced, so the whole tree is.';
        wrong.push({ text: `Return 1 + max(-1, ...) as a height.`, result: res(1 + Math.max(-1, 0)) + ' (lost the -1)' }, { text: 'Visit the right side first, then decide.', result: `${v} visits its right subtree (extra work)` });
      } else if (dr === -1) {
        ret = -1;
        text = `Right returned -1: return -1.`;
        why = 'Something below is already unbalanced, so the whole tree is.';
        wrong.push({ text: `Return 1 + max(${dl}, -1) = ${1 + dl}.`, result: res(1 + dl) + ' (lost the -1)' });
      } else if (Math.abs(dl - dr) > 1) {
        ret = -1;
        text = `|${dl} - ${dr}| = ${Math.abs(dl - dr)} > 1: return -1.`;
        why = 'The two sides differ by 2 or more: this node is unbalanced.';
        wrong.push({ text: `Return 1 + max(${dl}, ${dr}) = ${1 + Math.max(dl, dr)}.`, result: res(1 + Math.max(dl, dr)) + ' (ignored the gap)' });
      } else {
        ret = 1 + Math.max(dl, dr);
        text = `|${dl} - ${dr}| <= 1: return 1 + max(${dl}, ${dr}) = ${ret}.`;
        why = 'Both sides are fine and within 1 of each other.';
        wrong.push({ text: 'Return -1.', result: res(-1) + ' (false alarm)' }, ...(dl !== dr ? [{ text: `Return 1 + min(${dl}, ${dr}) = ${1 + Math.min(dl, dr)}.`, result: res(1 + Math.min(dl, dr)) + ' (shorter side)' }] : []));
      }
      ht.set(i, ret);
      wrong.push({ text: 'Return true.', result: `${v} returns true (not a height)` });
      steps.push(
        mk({
          at: `node ${v}`,
          context: `At ${v}: left returned ${dl}, right ${Number.isNaN(dr) ? 'not visited' : `returned ${dr}`}.`,
          before,
          after: [treePic(h, { ...mark([...ht.keys()].filter((k) => ht.get(k)! >= 0), 'g'), ...mark([...ht.keys()].filter((k) => ht.get(k)! < 0), 'x') }), chips('returned (node: height)', done())],
          afterContext: `${v} returns ${ret}.`,
          right: { text, result: res(ret) },
          wrong,
          explain: why,
        })
      );
      return ret;
    };
    return { steps, result: go(0) !== -1 };
  },
  solve(h) {
    const height = (n: TNode | null): number => (n ? 1 + Math.max(height(n.left), height(n.right)) : 0);
    const ok = (n: TNode | null): boolean => !n || (Math.abs(height(n.left) - height(n.right)) <= 1 && ok(n.left) && ok(n.right));
    return ok(toNodes(h));
  },
  hint: 'Can one value returned from a child say both "my height" and "I am already unbalanced"?',
  java: `boolean isBalanced(TreeNode root) {
    return height(root) != -1;
}
int height(TreeNode n) {
    if (n == null) return 0;
    int l = height(n.left);
    if (l == -1) return -1;
    int r = height(n.right);
    if (r == -1 || Math.abs(l - r) > 1) return -1;
    return 1 + Math.max(l, r);
}`,
  bug: {
    code: `boolean isBalanced(TreeNode root) {
    if (root == null) return true;
    return Math.abs(height(root.left) - height(root.right)) <= 1;
}`,
    question: 'What does this return for a root whose two children are both long one-sided chains of equal length?',
    correct: 'true, though nodes inside the chains are off by 2 or more: only the root is checked.',
    wrong: ['false, which is right.', 'It throws.', 'It depends on the values.'],
    explain: 'Every node must be balanced; pass -1 up from any unbalanced node.',
  },
  why: {
    question: 'Why return -1 instead of calling isBalanced on every child?',
    correct: 'Checking each node with its own height calls is O(n²); folding "unbalanced" into the height makes it one O(n) pass.',
    wrong: ['Because -1 is the height of null.', 'Because recursion cannot return booleans.', 'Because the root is always balanced.'],
    explain: '-1 is a height no real subtree can have, so it works as a flag.',
  },
  pseudo: {
    decisions: [
      { label: 'compute heights bottom-up', any: [/(height|depth)/] },
      { label: 'differ by more than 1 means unbalanced', any: [/(differ|difference|abs|gap).{0,40}(> ?1|more than (1|one)|2)/, /(more than (1|one)|> ?1).{0,40}(differ|apart|unbalanced)/] },
      { label: 'pass the failure up (-1)', any: [/(-1|minus one|negative|sentinel|flag).{0,60}(up|return|pass|propagate)/, /(return|pass|propagate).{0,40}(-1|minus one|false)/] },
    ],
  },
  javaCheck: {
    must: [must(/return\s+-\s*1|isBalanced\s*\(\s*\w+\s*\.\s*left\s*\)\s*&&/, 'Every node must be balanced: return -1 up from any unbalanced node (or check both children recursively).')],
  },
};

// ---------------------------------------------------------------- Same tree

const twoTrees = (t: string, help: string): Parsed<{ p: Heap; q: Heap }> => {
  const parts = splitParts(t, 2, help);
  if (!parts.ok) return parts;
  const p = tree(parts.value[0], { allowEmpty: true, name: 'The first tree' });
  if (!p.ok) return p;
  const q = tree(parts.value[1], { allowEmpty: true, name: 'The second tree' });
  if (!q.ok) return q;
  return { ok: true, value: { p: p.value, q: q.value } };
};
const sv = (h: Heap, i: number) => (has(h, i) ? String(val(h, i)) : 'null');

export const sameTree: Problem<{ p: Heap; q: Heap }, boolean> = {
  id: 'same-tree',
  pattern: 'trees',
  title: 'Same tree',
  level: 'Easy',
  summary: 'Same value, same left, same right.',
  takeaway: 'Walk both trees together. Both null: same. One null, or different values: not the same, stop. Otherwise compare the left pair, then the right pair.',
  defaultInput: '[2, 5, 1] ; [2, 5, 1]',
  secondInput: '[3, 4] ; [3, null, 4]',
  custom: true,
  inputHint: 'Two trees, p ; q, each in level order ([] for empty). Example: [1, 2] ; [1, null, 2]',
  parse: (t) => twoTrees(t, 'tree p ; tree q   e.g. [1, 2] ; [1, null, 2]'),
  trace({ p, q }) {
    const steps: Step[] = [];
    const pics = (i: number, t: 'w' | 'g' | 'x', okSet: number[]) => [
      treePic(p, { ...mark(okSet, 'g'), ...(has(p, i) ? { [i]: t } : {}) }),
      treePic(q, { ...mark(okSet, 'g'), ...(has(q, i) ? { [i]: t } : {}) }),
    ];
    const ok: number[] = [];
    const go = (i: number): boolean => {
      if (!has(p, i) && !has(q, i)) return true;
      const a = sv(p, i);
      const b = sv(q, i);
      const ctx = `Comparing p's ${a} with q's ${b} (same position).`;
      if (a === b) {
        steps.push(
          mk({
            at: `pair ${a} / ${b}`,
            context: ctx,
            before: pics(i, 'w', ok),
            after: [...pics(i, 'g', [...ok, i]), note(`${a} = ${b}: now compare the left pair, then the right pair.`)],
            afterContext: `${a} matches; the children are next.`,
            right: { text: `Values match: compare the left children, then the right children.`, result: `pair ${a} ok, go to the children` },
            wrong: [
              { text: 'Return true: the values match.', result: 'returns true (children never checked)' },
              { text: 'Return false.', result: 'returns false' },
              { text: `Compare p's left with q's right next.`, result: 'compares mirror positions (that is the symmetric-tree check)' },
            ],
            explain: 'Equal values are necessary but not enough: both subtrees must match too.',
          })
        );
        ok.push(i);
        return go(L(i)) && go(R(i));
      }
      const oneNull = a === 'null' || b === 'null';
      steps.push(
        mk({
          at: `pair ${a} / ${b}`,
          context: ctx,
          before: pics(i, 'w', ok),
          after: [...pics(i, 'x', ok), note(oneNull ? 'One side is missing: **false**.' : `${a} ≠ ${b}: **false**.`)],
          afterContext: 'They differ here, so the trees are not the same.',
          right: { text: oneNull ? `One is null and the other is not: return false.` : `${a} ≠ ${b}: return false.`, result: 'returns false' },
          wrong: [
            { text: 'Skip this pair and keep comparing.', result: 'keeps going (mismatch ignored)' },
            ...(oneNull ? [{ text: 'Treat null as a match and return true for this pair.', result: 'pair ok (null matched a node)' }] : [{ text: 'Compare their children before deciding.', result: 'compares children (already different)' }]),
            { text: 'Return true.', result: 'returns true' },
          ],
          explain: 'One difference anywhere is enough.',
        })
      );
      return false;
    };
    return { steps, result: go(0) };
  },
  solve: ({ p, q }) => nodesLevelOrder(toNodes(p)) === nodesLevelOrder(toNodes(q)),
  hint: 'Compare one pair of nodes. When can you answer right away, and when must you look further?',
  java: `boolean isSameTree(TreeNode p, TreeNode q) {
    if (p == null && q == null) return true;
    if (p == null || q == null || p.val != q.val) return false;
    return isSameTree(p.left, q.left) && isSameTree(p.right, q.right);
}`,
  bug: {
    code: `boolean isSameTree(TreeNode p, TreeNode q) {
    if (p == null || q == null) return true;
    if (p.val != q.val) return false;
    return isSameTree(p.left, q.left) && isSameTree(p.right, q.right);
}`,
    question: 'What does this return for [3, 4] and [3, null, 4]?',
    correct: 'true: p.left is 4 and q.left is null, and "either is null" returns true.',
    wrong: ['false, which is right.', 'It throws.', 'It depends on the right side only.'],
    explain: 'Only both-null is a match; exactly one null is a mismatch.',
  },
  why: {
    question: 'Why compare position by position instead of comparing value lists?',
    correct: 'Two different shapes can hold the same values in the same order; only the shape plus values decides.',
    wrong: ['Because lists are slower.', 'Because values are unique.', 'Because trees are sorted.'],
    explain: '[3, 4] and [3, null, 4] have the same values, different shapes.',
  },
  pseudo: {
    decisions: [
      { label: 'both null is a match', any: [/(both).{0,30}(null|empty|none)/] },
      { label: 'one null or different values is a mismatch', any: [/(one|either).{0,30}(null|empty|none|missing)/, /(different|differ|not equal|mismatch|!=)/] },
      { label: 'compare left with left and right with right', any: [/(left).{0,40}(left).{0,40}(right).{0,40}(right)/, /(recurs|both children|children)/] },
    ],
  },
  javaCheck: {
    must: [must(/\w+\s*==\s*null\s*&&\s*\w+\s*==\s*null|return\s+\w+\s*==\s*\w+\s*;/, 'Only both-null is a match: if (p == null && q == null) return true.')],
  },
};

// ---------------------------------------------------------------- Subtree of another tree

/** Is the subtree of h at i the same tree as s? */
function sameAt(h: Heap, i: number, s: Heap, j = 0): boolean {
  if (!has(h, i) && !has(s, j)) return true;
  if (!has(h, i) || !has(s, j) || val(h, i) !== val(s, j)) return false;
  return sameAt(h, L(i), s, L(j)) && sameAt(h, R(i), s, R(j));
}

export const subtreeOf: Problem<{ p: Heap; q: Heap }, boolean> = {
  id: 'subtree-of',
  pattern: 'trees',
  title: 'Subtree of another tree',
  level: 'Easy',
  summary: 'Same tree at some node.',
  takeaway: 'At each node of the big tree, run Same tree against the small one. A match anywhere is true. Matching the root value is not enough: the whole shape below must match too, down to the leaves.',
  defaultInput: '[7, 3, 9, 1, 5] ; [3, 1, 5]',
  secondInput: '[4, 6, 2, null, 1] ; [6, 1]',
  custom: true,
  inputHint: 'root ; subRoot, both in level order and not empty. Example: [5, 2, 8, 1] ; [2, 1]',
  parse(t) {
    const r = twoTrees(t, 'root ; subRoot   e.g. [5, 2, 8, 1] ; [2, 1]');
    if (!r.ok) return r;
    if (!r.value.p.length || !r.value.q.length) return { ok: false, error: 'Both trees need at least one node.' };
    return r;
  },
  trace({ p, q }) {
    const steps: Step[] = [];
    const tried: number[] = [];
    for (const i of preorder(p)) {
      const v = val(p, i);
      const same = sameAt(p, i, q);
      const rootMatch = v === val(q, 0);
      const sub = subOf(p, i);
      const more = preorder(p).indexOf(i) < preorder(p).length - 1;
      steps.push(
        mk({
          at: `node ${v}`,
          context: `Try the subtree rooted at ${v} against subRoot ${levelOrder(q)}.`,
          before: [treePic(p, { ...mark(tried, 'm'), ...mark(sub, 'w') }), treePic(q, mark(subOf(q, 0), 'y'))],
          after: [treePic(p, { ...mark([...tried, i], 'm'), ...mark(sub, same ? 'g' : 'x') }), treePic(q, mark(subOf(q, 0), same ? 'g' : 'y')), note(same ? `Same tree at ${v}: **true**.` : `Not the same at ${v}${more ? ': try the next node.' : '.'}`)],
          afterContext: same ? `The subtree at ${v} matches.` : `The subtree at ${v} does not match.`,
          right: same
            ? { text: `Same tree at ${v}: return true.`, result: 'returns true' }
            : { text: `Not the same at ${v}${rootMatch ? ' (values match, shapes differ)' : ''}: ${more ? 'try its children' : 'nothing left to try'}.`, result: more ? `move on from ${v}` : 'returns false' },
          wrong: same
            ? [
                { text: 'Keep looking deeper for a second match.', result: `move on from ${v} (match ignored)` },
                { text: 'Return false.', result: 'returns false' },
              ]
            : [
                ...(rootMatch ? [{ text: `${v} equals subRoot's root: return true.`, result: 'returns true (only the root value matched)' }] : []),
                ...(more ? [{ text: `Return false: ${v} is not a match.`, result: 'returns false (gave up early)' }] : []),
                { text: 'Return true.', result: 'returns true (guess)' },
              ],
          explain: same ? 'Every node below matches, including the missing children.' : 'A subtree match must hold at every position below, not only at the top.',
        })
      );
      tried.push(i);
      if (same) return { steps, result: true };
    }
    return { steps, result: false };
  },
  solve({ p, q }) {
    const ser = (n: TNode | null): string => (n ? `^${n.val},${ser(n.left)},${ser(n.right)}` : '#');
    return ser(toNodes(p)).includes(ser(toNodes(q)));
  },
  hint: 'You already know how to check two trees for equality. Where would you start that check?',
  java: `boolean isSubtree(TreeNode root, TreeNode sub) {
    if (root == null) return false;
    return same(root, sub) || isSubtree(root.left, sub) || isSubtree(root.right, sub);
}
boolean same(TreeNode a, TreeNode b) {
    if (a == null && b == null) return true;
    if (a == null || b == null || a.val != b.val) return false;
    return same(a.left, b.left) && same(a.right, b.right);
}`,
  bug: {
    code: `boolean isSubtree(TreeNode root, TreeNode sub) {
    if (root == null) return false;
    if (root.val == sub.val) return true;
    return isSubtree(root.left, sub) || isSubtree(root.right, sub);
}`,
    question: 'What does this return for [4, 6, 2, null, 1] and [6, 1]?',
    correct: 'true, because a node 6 exists; but that 6 has 1 as a right child, while subRoot has it on the left. The answer is false.',
    wrong: ['false, which is right.', 'It throws on null.', 'It loops forever.'],
    explain: 'Run a full Same tree check at each node, not a value check.',
  },
  why: {
    question: 'Why can a node whose value matches still fail?',
    correct: 'The shape and values underneath must match too, including where children are missing.',
    wrong: ['Because values must be unique.', 'Because only leaves count.', 'Because subRoot must be a BST.'],
    explain: 'Same tree compares every position.',
  },
  pseudo: {
    decisions: [
      { label: 'at each node, check same tree', any: [/(same|equal|identical|match).{0,40}(tree|subtree)/, /(each|every).{0,30}node/] },
      { label: 'otherwise try the left and right subtrees', any: [/(left|right).{0,40}(subtree|child|recurs)/, /(recurs|otherwise|or try)/] },
    ],
  },
  javaCheck: {
    must: [must(/\w+\s*\(\s*\w+\s*,\s*\w+\s*\)\s*\|\|/, 'Run the full same-tree check at this node: same(root, sub) || ...')],
    mustNot: [must(/\.\s*val\s*==\s*\w+\s*\.\s*val\s*\)\s*return\s+true/, 'A matching value is not a matching tree.')],
  },
};

// ---------------------------------------------------------------- Lowest common ancestor of a BST

const isBst = (h: Heap) => {
  const v = inorder(h).map((i) => val(h, i));
  return v.every((x, i) => i === 0 || v[i - 1] < x);
};

export const lcaBst: Problem<{ h: Heap; p: number; q: number }, number> = {
  id: 'lca-bst',
  pattern: 'trees',
  title: 'Lowest common ancestor of a BST',
  level: 'Medium',
  summary: 'Split point of the two values.',
  takeaway: 'Start at the root. Both values smaller: go left. Both bigger: go right. Otherwise they split here (or one of them is this node): this node is the lowest common ancestor.',
  defaultInput: '[6, 3, 9, 1, 4, 8, 11] ; 1 ; 4',
  secondInput: '[5, 2, 8] ; 2 ; 8',
  custom: true,
  inputHint: 'BST in level order ; p ; q, with p and q two different values in the tree. Example: [5, 2, 8, 1] ; 1 ; 8',
  parse(t) {
    const parts = splitParts(t, 3, 'bst ; p ; q   e.g. [5, 2, 8, 1] ; 1 ; 8');
    if (!parts.ok) return parts;
    const h = tree(parts.value[0]);
    if (!h.ok) return h;
    if (!isBst(h.value)) return { ok: false, error: 'That is not a BST with distinct values: left must be smaller and right bigger at every node.' };
    const p = parseInt1(parts.value[1], 'p', -99, 99);
    if (!p.ok) return p;
    const q = parseInt1(parts.value[2], 'q', -99, 99);
    if (!q.ok) return q;
    const vals = h.value.filter((x) => x !== null);
    if (!vals.includes(p.value) || !vals.includes(q.value)) return { ok: false, error: 'p and q must both be values in the tree.' };
    if (p.value === q.value) return { ok: false, error: 'Pick two different values.' };
    return { ok: true, value: { h: h.value, p: p.value, q: q.value } };
  },
  trace({ h, p, q }) {
    const steps: Step[] = [];
    const targets = nodeIdx(h).filter((i) => val(h, i) === p || val(h, i) === q);
    let i = 0;
    const path: number[] = [];
    for (;;) {
      const v = val(h, i);
      const pic = (t: 'w' | 'g') => [treePic(h, { ...mark(targets, 'y'), ...mark(path, 'm'), [i]: t })];
      const ctx = `At ${v}; p = ${p}, q = ${q}.`;
      if (p < v && q < v) {
        steps.push(
          mk({
            at: `node ${v}`,
            context: ctx,
            before: pic('w'),
            after: [treePic(h, { ...mark(targets, 'y'), ...mark([...path, i], 'm'), [L(i)]: 'w' }), note(`Both are smaller than ${v}: go left.`)],
            afterContext: `Moved left of ${v}.`,
            right: { text: `${p} and ${q} are both < ${v}: go left.`, result: `at ${val(h, L(i))}` },
            wrong: [
              { text: `Return ${v}.`, result: `returns ${v} (too high)` },
              ...(has(h, R(i)) ? [{ text: 'Go right.', result: `at ${val(h, R(i))} (wrong side)` }] : []),
              { text: `Search for ${p} and ${q} separately from here.`, result: 'two searches (the split point is lost)' },
            ],
            explain: 'In a BST everything smaller sits on the left, so both values are down there.',
          })
        );
        path.push(i);
        i = L(i);
      } else if (p > v && q > v) {
        steps.push(
          mk({
            at: `node ${v}`,
            context: ctx,
            before: pic('w'),
            after: [treePic(h, { ...mark(targets, 'y'), ...mark([...path, i], 'm'), [R(i)]: 'w' }), note(`Both are bigger than ${v}: go right.`)],
            afterContext: `Moved right of ${v}.`,
            right: { text: `${p} and ${q} are both > ${v}: go right.`, result: `at ${val(h, R(i))}` },
            wrong: [
              { text: `Return ${v}.`, result: `returns ${v} (too high)` },
              ...(has(h, L(i)) ? [{ text: 'Go left.', result: `at ${val(h, L(i))} (wrong side)` }] : []),
              { text: `Search for ${p} and ${q} separately from here.`, result: 'two searches (the split point is lost)' },
            ],
            explain: 'In a BST everything bigger sits on the right, so both values are down there.',
          })
        );
        path.push(i);
        i = R(i);
      } else {
        const isOne = v === p || v === q;
        steps.push(
          mk({
            at: `node ${v}`,
            context: ctx,
            before: pic('w'),
            after: [treePic(h, { ...mark(targets, 'y'), ...mark(path, 'm'), [i]: 'g' }), note(`Answer: **${v}**.`)],
            afterContext: `${v} is the lowest common ancestor.`,
            right: { text: isOne ? `${v} is one of the two values: return ${v}.` : `${Math.min(p, q)} < ${v} < ${Math.max(p, q)}: they split here, return ${v}.`, result: `returns ${v}` },
            wrong: [
              ...(has(h, L(i)) ? [{ text: 'Go left.', result: `at ${val(h, L(i))} (past the split)` }] : []),
              ...(has(h, R(i)) ? [{ text: 'Go right.', result: `at ${val(h, R(i))} (past the split)` }] : []),
              { text: `Return the root ${val(h, 0)}.`, result: `returns ${val(h, 0)} (always the root)` },
            ],
            explain: 'Below this node the two values are on different sides (or this node is one of them), so no lower node holds both.',
          })
        );
        return { steps, result: v };
      }
    }
  },
  solve({ h, p, q }) {
    const at = (x: number) => nodeIdx(h).find((i) => val(h, i) === x)!;
    const up = (i: number) => {
      const out = [i];
      while (i > 0) out.push((i = parentOf(i)));
      return out;
    };
    const a = up(at(p));
    const b = new Set(up(at(q)));
    return val(h, a.find((i) => b.has(i))!);
  },
  hint: 'Compare both values with the current node. When do they stop going the same way?',
  java: `TreeNode lowestCommonAncestor(TreeNode root, TreeNode p, TreeNode q) {
    TreeNode cur = root;
    while (cur != null) {
        if (p.val < cur.val && q.val < cur.val) cur = cur.left;
        else if (p.val > cur.val && q.val > cur.val) cur = cur.right;
        else return cur;
    }
    return null;
}`,
  bug: {
    code: `TreeNode cur = root;
while (cur != null) {
    if (p.val < cur.val) cur = cur.left;
    else if (p.val > cur.val) cur = cur.right;
    else return cur;
}
return null;`,
    question: 'What does this return for [6, 3, 9, 1, 4, 8, 11] with p = 1, q = 9?',
    correct: '1: it only follows p, all the way down to p itself. The answer is 6, where 1 and 9 split.',
    wrong: ['6, which is right.', '3.', 'null.'],
    explain: 'Move only when both values are on the same side.',
  },
  why: {
    question: 'Why is the first split point the lowest common ancestor?',
    correct: 'Above it both values are on one side; at it they go different ways, so no deeper node can hold both.',
    wrong: ['Because it is always the root.', 'Because it has the middle value of the tree.', 'Because BSTs are balanced.'],
    explain: 'The BST order tells you which side each value is on without searching.',
  },
  pseudo: {
    decisions: [
      { label: 'both smaller: go left', any: [/(both).{0,30}(smaller|less|<).{0,30}left/] },
      { label: 'both bigger: go right', any: [/(both).{0,30}(bigger|greater|larger|>).{0,30}right/] },
      { label: 'otherwise this node is the answer', any: [/(otherwise|else|split|between|different sides).{0,60}(return|answer|this node|current)/] },
    ],
  },
  javaCheck: {
    must: [must(/\.\s*val\s*(<|>)\s*\w+\s*\.\s*val\s*&&\s*\w+\s*\.\s*val\s*(<|>)/, 'Move only when both values are on the same side (p and q, joined with &&).')],
  },
};

// ---------------------------------------------------------------- Level order traversal

function levels(h: Heap): number[][] {
  const out: number[][] = [];
  let q = has(h, 0) ? [0] : [];
  while (q.length) {
    out.push(q);
    q = q.flatMap((i) => kids(h, i));
  }
  return out;
}

export const levelOrderTraversal: Problem<Heap, string[]> = {
  id: 'level-order',
  pattern: 'trees',
  title: 'Level order traversal',
  level: 'Medium',
  summary: 'A queue, one level at a time.',
  takeaway: 'Put the root in a queue. Each round, read the queue size first: exactly that many nodes are one level. Take them out, record their values, and queue their children for the next round.',
  defaultInput: '[3, 8, 5, 1, null, 7, 2]',
  secondInput: '[9, 4]',
  custom: true,
  inputHint: TREE_HINT,
  parse: (t) => tree(t),
  trace(h) {
    const steps: Step[] = [];
    const out: string[] = [];
    const lv = levels(h);
    const done: number[] = [];
    lv.forEach((level, d) => {
      const vals = level.map((i) => val(h, i));
      const next = lv[d + 1] ?? [];
      const queueNow = level.map((i) => val(h, i));
      const nq = next.map((i) => val(h, i));
      const no = [...out, fmt(vals)];
      const res = (o: string[], qv: number[]) => `levels ${o.join(' ')} | queue [${qv.join(', ')}]`;
      steps.push(
        mk({
          at: `level ${d}`,
          context: `The queue holds ${queueNow.length} node${queueNow.length === 1 ? '' : 's'}: ${queueNow.join(', ')}.`,
          before: [treePic(h, { ...mark(done, 'g'), ...mark(level, 'w') }), chips('queue (front first)', queueNow), chips('levels', out)],
          after: [treePic(h, { ...mark([...done, ...level], 'g'), ...mark(next, 'w') }), chips('queue (front first)', nq), chips('levels', no)],
          afterContext: `Recorded ${fmt(vals)}; the queue now holds ${nq.length ? nq.join(', ') : 'nothing'}.`,
          right: { text: `Size is ${level.length}: take those ${level.length}, record ${fmt(vals)}, queue their children${nq.length ? ` (${nq.join(', ')})` : ' (none)'}.`, result: res(no, nq) },
          wrong: [
            ...(level.length > 1 ? [{ text: `Take only ${vals[0]} as this level.`, result: res([...out, fmt([vals[0]])], [...vals.slice(1), ...kids(h, level[0]).map((c) => val(h, c))]) + ' (level split up)' }] : []),
            ...(nq.length ? [{ text: `Keep taking while the queue is not empty: record ${fmt([...vals, ...nq])}.`, result: res([...out, fmt([...vals, ...nq])], lv[d + 2]?.map((i) => val(h, i)) ?? []) + ' (two levels merged)' }] : []),
            ...(next.some((c) => c % 2 === 0) ? [{ text: 'Queue only the left children.', result: res(no, next.filter((c) => c % 2 === 1).map((c) => val(h, c))) + ' (right side lost)' }] : []),
            { text: 'Push the children on a stack instead.', result: res(no, [...nq].reverse()) + ' (depth-first order)' },
          ],
          explain: 'The size read at the start of the round is exactly one level; children added during the round belong to the next one.',
        })
      );
      out.push(fmt(vals));
      done.push(...level);
    });
    return { steps, result: out };
  },
  solve(h) {
    const out: number[][] = [];
    const dfs = (n: TNode | null, d: number) => {
      if (!n) return;
      (out[d] ??= []).push(n.val);
      dfs(n.left, d + 1);
      dfs(n.right, d + 1);
    };
    dfs(toNodes(h), 0);
    return out.map(fmt);
  },
  hint: 'The queue mixes two levels while you work. How do you know where the current level ends?',
  java: `List<List<Integer>> levelOrder(TreeNode root) {
    List<List<Integer>> out = new ArrayList<>();
    if (root == null) return out;
    Queue<TreeNode> q = new ArrayDeque<>();
    q.offer(root);
    while (!q.isEmpty()) {
        int size = q.size();
        List<Integer> level = new ArrayList<>();
        for (int i = 0; i < size; i++) {
            TreeNode n = q.poll();
            level.add(n.val);
            if (n.left != null) q.offer(n.left);
            if (n.right != null) q.offer(n.right);
        }
        out.add(level);
    }
    return out;
}`,
  bug: {
    code: `while (!q.isEmpty()) {
    List<Integer> level = new ArrayList<>();
    for (int i = 0; i < q.size(); i++) {
        TreeNode n = q.poll();
        level.add(n.val);
        if (n.left != null) q.offer(n.left);
        if (n.right != null) q.offer(n.right);
    }
    out.add(level);
}`,
    question: 'What goes wrong?',
    correct: 'q.size() changes while the loop runs (polls shrink it, offers grow it), so a round can stop early or run into the next level.',
    wrong: ['Nothing: q.size() is the level size.', 'It visits right before left.', 'It never stops.'],
    explain: 'Read int size = q.size() once, before the loop.',
  },
  why: {
    question: 'Why a queue and not a stack?',
    correct: 'A queue serves nodes in the order they were found, so a whole level is served before any of its children.',
    wrong: ['Because a stack cannot hold tree nodes.', 'Because queues are faster.', 'Because the tree is complete.'],
    explain: 'A stack would dive down one branch first.',
  },
  pseudo: {
    decisions: [
      { label: 'use a queue starting with the root', any: [/(queue|bfs|breadth)/] },
      { label: 'read the size first; that many nodes is one level', any: [/(size|count|length).{0,60}(level|round|this many|that many)/, /(level).{0,40}(size|count)/] },
      { label: 'add the children for the next level', any: [/(add|push|enqueue|offer|queue).{0,40}(child|left|right)/] },
    ],
  },
  javaCheck: {
    must: [must(/int\s+\w+\s*=\s*\w+\s*\.\s*size\s*\(\s*\)/, 'Read the level size once (int size = q.size()) before the inner loop.')],
    mustNot: [must(/for\s*\([^;]*;\s*\w+\s*<\s*\w+\s*\.\s*size\s*\(\s*\)/, 'Do not loop to q.size(): it changes while you poll and offer.')],
  },
};

// ---------------------------------------------------------------- Right side view

export const rightSideView: Problem<Heap, number[]> = {
  id: 'right-side',
  pattern: 'trees',
  title: 'Right side view',
  level: 'Medium',
  summary: 'Last node of each level.',
  takeaway: 'Go level by level with a queue; the last node taken in each level is the one you see from the right. It is not always a right child: a short right side lets a left-side node show through.',
  defaultInput: '[1, 6, 3, null, 5, null, null, 2]',
  secondInput: '[7, 2, 8, 1]',
  custom: true,
  inputHint: TREE_HINT,
  parse: (t) => tree(t),
  trace(h) {
    const steps: Step[] = [];
    const out: number[] = [];
    const seen: number[] = [];
    const lv = levels(h);
    lv.forEach((level, d) => {
      const vals = level.map((i) => val(h, i));
      const last = vals[vals.length - 1];
      const first = vals[0];
      const max = Math.max(...vals);
      const parentRight = d > 0 ? R(lv[d - 1][lv[d - 1].length - 1]) : -1;
      const no = [...out, last];
      const res = (o: number[]) => `view [${o.join(', ')}]`;
      steps.push(
        mk({
          at: `level ${d}`,
          context: `Level ${d} holds ${vals.join(', ')} (left to right).`,
          before: [treePic(h, { ...mark(level, 'w'), ...mark(seen, 'g') }), chips('seen from the right', out)],
          after: [treePic(h, { ...mark(level, 'm'), ...mark([...seen, level[level.length - 1]], 'g') }), chips('seen from the right', no)],
          afterContext: `${last} is seen at level ${d}.`,
          right: { text: `Take the last node of the level: ${last}.`, result: res(no) },
          wrong: [
            ...(vals.length > 1 ? [{ text: `Take the first node of the level: ${first}.`, result: res([...out, first]) + ' (left view)' }] : []),
            ...(max !== last ? [{ text: `Take the largest value: ${max}.`, result: res([...out, max]) + ' (by value)' }] : []),
            ...(d > 0 && !has(h, parentRight) ? [{ text: 'The rightmost node above has no right child: see nothing here.', result: res(out) + ' (level skipped)' }] : []),
            ...(vals.length > 1 ? [{ text: `Take all of ${vals.join(', ')}.`, result: res([...out, ...vals]) + ' (whole level)' }] : []),
          ],
          explain: 'From the right you see exactly one node per level: the last one in left-to-right order.',
        })
      );
      out.push(last);
      seen.push(level[level.length - 1]);
    });
    return { steps, result: out };
  },
  solve(h) {
    const out: number[] = [];
    const dfs = (n: TNode | null, d: number) => {
      if (!n) return;
      if (out.length === d) out.push(n.val);
      dfs(n.right, d + 1);
      dfs(n.left, d + 1);
    };
    dfs(toNodes(h), 0);
    return out;
  },
  hint: 'Group the nodes by level. Which one in each group blocks the others from the right?',
  java: `List<Integer> rightSideView(TreeNode root) {
    List<Integer> out = new ArrayList<>();
    if (root == null) return out;
    Queue<TreeNode> q = new ArrayDeque<>();
    q.offer(root);
    while (!q.isEmpty()) {
        int size = q.size();
        for (int i = 0; i < size; i++) {
            TreeNode n = q.poll();
            if (i == size - 1) out.add(n.val);
            if (n.left != null) q.offer(n.left);
            if (n.right != null) q.offer(n.right);
        }
    }
    return out;
}`,
  bug: {
    code: `while (!q.isEmpty()) {
    int size = q.size();
    for (int i = 0; i < size; i++) {
        TreeNode n = q.poll();
        if (i == 0) out.add(n.val);
        if (n.left != null) q.offer(n.left);
        if (n.right != null) q.offer(n.right);
    }
}`,
    question: 'What does this collect?',
    correct: 'The left side view: the first node of each level, not the last.',
    wrong: ['The right side view, which is right.', 'Only the root.', 'Every node.'],
    explain: 'With children queued left then right, the last node of a level (i == size - 1) is the rightmost.',
  },
  why: {
    question: 'Why can a left-subtree node be in the right side view?',
    correct: 'If the right side is shorter, at the deeper levels the rightmost node may come from the left subtree.',
    wrong: ['It cannot: the view is always right children.', 'Because values are sorted.', 'Because the root is counted twice.'],
    explain: 'The view is per level, not per side.',
  },
  pseudo: {
    decisions: [
      { label: 'go level by level', any: [/(level|bfs|breadth|queue)/] },
      { label: 'take the last node of each level', any: [/(last|rightmost|right-most|end).{0,40}(level|node|each)/] },
    ],
  },
  javaCheck: {
    must: [must(/==\s*\w+\s*-\s*1|\.\s*size\s*\(\s*\)\s*==\s*\w+|\w+\s*==\s*\w+\s*\.\s*size\s*\(\s*\)/, 'Record the last node of each level (i == size - 1), or the first one met at each depth when going right first.')],
  },
};

// ---------------------------------------------------------------- Count good nodes

export const goodNodes: Problem<Heap, number> = {
  id: 'good-nodes',
  pattern: 'trees',
  title: 'Count good nodes',
  level: 'Medium',
  summary: 'Carry the max on the path down.',
  takeaway: 'Walk down carrying the largest value seen on the path from the root. A node is good when it is >= that max (no bigger value above it). Pass max(max, node) to the children.',
  defaultInput: '[4, 2, 6, 5, 3, null, 8]',
  secondInput: '[3, 3, 1]',
  custom: true,
  inputHint: TREE_HINT,
  parse: (t) => tree(t),
  trace(h) {
    const steps: Step[] = [];
    let count = 0;
    const good: number[] = [];
    const bad: number[] = [];
    const go = (i: number, m: number) => {
      if (!has(h, i)) return;
      const v = val(h, i);
      const isGood = v >= m;
      const nm = Math.max(m, v);
      const parent = i > 0 ? val(h, parentOf(i)) : null;
      const M = m === -Infinity ? '-∞' : String(m);
      const res = (c: number, pass: number | string) => `count ${c}, pass down ${pass}`;
      steps.push(
        mk({
          at: `node ${v}`,
          context: `At ${v}; the largest value above it on the path is ${M}. Count so far ${count}.`,
          before: [treePic(h, { ...mark(good, 'g'), ...mark(bad, 'x'), [i]: 'w' }), chips('path max', [M]), chips('good count', [count])],
          after: [treePic(h, { ...mark(good, 'g'), ...mark(bad, 'x'), [i]: isGood ? 'g' : 'x' }), chips('max passed down', [nm]), chips('good count', [count + (isGood ? 1 : 0)])],
          afterContext: `${v} is ${isGood ? 'good' : 'not good'}; count ${count + (isGood ? 1 : 0)}; children get max ${nm}.`,
          right: { text: i === 0 ? `The root has nothing above it: good (count ${count + 1}); pass down ${v}.` : `${v} ${isGood ? '>=' : '<'} ${M}: ${isGood ? 'good' : 'not good'} (count ${count + (isGood ? 1 : 0)}); pass down ${nm}.`, result: res(count + (isGood ? 1 : 0), nm) },
          wrong: [
            ...(parent !== null && (v >= parent) !== isGood ? [{ text: `Compare with the parent ${parent} only.`, result: res(count + (v >= parent ? 1 : 0), nm) + ' (parent only)' }] : []),
            { text: isGood ? `${v} is not good.` : `${v} is good.`, result: res(count + (isGood ? 0 : 1), nm) + ' (flipped)' },
            ...(nm !== v ? [{ text: `Pass down ${v} as the new max.`, result: res(count + (isGood ? 1 : 0), v) + ' (forgot the bigger value above)' }] : []),
            ...(i > 0 && v === m ? [{ text: `${v} equals the max: not good (needs to be bigger).`, result: res(count, nm) + ' (strict >)' }] : []),
          ],
          explain: isGood ? `Nothing above ${v} on its path is bigger.` : `${m} above it on the path is bigger, so ${v} is not good.`,
        })
      );
      if (isGood) {
        count++;
        good.push(i);
      } else bad.push(i);
      go(L(i), nm);
      go(R(i), nm);
    };
    go(0, -Infinity);
    return { steps, result: count };
  },
  solve(h) {
    let c = 0;
    for (const i of nodeIdx(h)) {
      let ok = true;
      for (let j = i; j > 0; ) {
        j = parentOf(j);
        if (val(h, j) > val(h, i)) ok = false;
      }
      if (ok) c++;
    }
    return c;
  },
  hint: 'What do you need to know about the path above a node to judge it?',
  java: `int goodNodes(TreeNode root) {
    return count(root, Integer.MIN_VALUE);
}
int count(TreeNode n, int max) {
    if (n == null) return 0;
    int good = n.val >= max ? 1 : 0;
    int m = Math.max(max, n.val);
    return good + count(n.left, m) + count(n.right, m);
}`,
  bug: {
    code: `int count(TreeNode n, int max) {
    if (n == null) return 0;
    int good = n.val > max ? 1 : 0;
    int m = Math.max(max, n.val);
    return good + count(n.left, m) + count(n.right, m);
}`,
    question: 'What does this return for [3, 3, 1]?',
    correct: '1 instead of 2: the second 3 equals the max above it and still counts as good, but > rejects it.',
    wrong: ['2, which is right.', '3.', '0.'],
    explain: 'Good means no bigger value above: use >=.',
  },
  why: {
    question: 'Why carry the max instead of comparing with the parent?',
    correct: 'A bigger value higher up (not just the parent) makes a node not good; the max summarises the whole path.',
    wrong: ['Because parents can be null.', 'Because the tree is a BST.', 'Because it saves a recursion.'],
    explain: 'One number is enough to remember the whole path.',
  },
  pseudo: {
    decisions: [
      { label: 'carry the max seen on the path', any: [/(carry|pass|keep|track).{0,40}(max|largest|biggest|highest)/] },
      { label: 'good when node >= max', any: [/(>=|at least|not (less|smaller)|greater than or equal|no (bigger|larger|greater))/] },
      { label: 'update the max for the children', any: [/(max|largest).{0,40}(child|children|down|recurs)/, /(update|new).{0,20}max/] },
    ],
  },
  javaCheck: {
    must: [must(/\.\s*val\s*>=\s*\w+|\w+\s*<=\s*\w+\s*\.\s*val/, 'A node equal to the path max is good: use >=.')],
    mustNot: [must(/\.\s*val\s*>\s*\w+\s*\?/, 'Strict > drops nodes equal to the max; use >=.')],
  },
};

// ---------------------------------------------------------------- Validate BST

export const validateBst: Problem<Heap, boolean> = {
  id: 'validate-bst',
  pattern: 'trees',
  title: 'Validate BST',
  level: 'Medium',
  summary: 'Carry the allowed range down.',
  takeaway: 'Every node must sit inside a range (lo, hi) set by all its ancestors, not just its parent. Going left, the node becomes the new hi; going right, the new lo. One value outside its range makes it false.',
  defaultInput: '[6, 3, 9, 1, 7]',
  secondInput: '[5, 2, 8, null, 4]',
  custom: true,
  inputHint: TREE_HINT,
  parse: (t) => tree(t),
  trace(h) {
    const steps: Step[] = [];
    const ok: number[] = [];
    const B = (x: number) => (x === -Infinity ? '-∞' : x === Infinity ? '∞' : String(x));
    const go = (i: number, lo: number, hi: number): boolean => {
      if (!has(h, i)) return true;
      const v = val(h, i);
      const inside = lo < v && v < hi;
      const parent = i > 0 ? val(h, parentOf(i)) : null;
      const parentOk = parent === null || (i % 2 === 1 ? v < parent : v > parent);
      const range = `(${B(lo)}, ${B(hi)})`;
      steps.push(
        mk({
          at: `node ${v}`,
          context: `At ${v}; its allowed range is ${range}.`,
          before: [treePic(h, { ...mark(ok, 'g'), [i]: 'w' }), chips('allowed range', [range])],
          after: [treePic(h, { ...mark(ok, 'g'), [i]: inside ? 'g' : 'x' }), note(inside ? `Left child gets (${B(lo)}, ${v}); right child gets (${v}, ${B(hi)}).` : `${v} is outside ${range}: **false**.`)],
          afterContext: inside ? `${v} is inside; the children get narrower ranges.` : `${v} breaks the range.`,
          right: inside
            ? { text: `${B(lo)} < ${v} < ${B(hi)}: ok. Left gets (${B(lo)}, ${v}), right gets (${v}, ${B(hi)}).`, result: `ok at ${v}; ranges (${B(lo)}, ${v}) and (${v}, ${B(hi)})` }
            : { text: `${v} is outside ${range}: return false.`, result: 'returns false' },
          wrong: inside
            ? [
                ...(lo !== -Infinity || hi !== Infinity ? [{ text: `Left gets (-∞, ${v}), right gets (${v}, ∞).`, result: `ok at ${v}; ranges (-∞, ${v}) and (${v}, ∞) (ancestors forgotten)` }] : []),
                { text: 'Return false.', result: 'returns false (false alarm)' },
                { text: `Left gets (${v}, ${B(hi)}), right gets (${B(lo)}, ${v}).`, result: `ok at ${v}; ranges swapped` },
              ]
            : [
                ...(parentOk ? [{ text: `${v} is on the correct side of its parent ${parent}: ok.`, result: `ok at ${v} (parent only)` }] : []),
                { text: 'Return true.', result: 'returns true' },
                { text: `Skip ${v} and check its children.`, result: `checks below ${v} (break ignored)` },
              ],
          explain: inside ? 'The range comes from every ancestor; the child ranges shrink by this node.' : `An ancestor requires ${v} to be inside ${range}.`,
        })
      );
      if (!inside) return false;
      ok.push(i);
      return go(L(i), lo, v) && go(R(i), v, hi);
    };
    return { steps, result: go(0, -Infinity, Infinity) };
  },
  solve(h) {
    const v: number[] = [];
    const ino = (n: TNode | null) => {
      if (!n) return;
      ino(n.left);
      v.push(n.val);
      ino(n.right);
    };
    ino(toNodes(h));
    return v.every((x, i) => i === 0 || v[i - 1] < x);
  },
  hint: 'A node deep in the left subtree must be smaller than which ancestors?',
  java: `boolean isValidBST(TreeNode root) {
    return valid(root, Long.MIN_VALUE, Long.MAX_VALUE);
}
boolean valid(TreeNode n, long lo, long hi) {
    if (n == null) return true;
    if (n.val <= lo || n.val >= hi) return false;
    return valid(n.left, lo, n.val) && valid(n.right, n.val, hi);
}`,
  bug: {
    code: `boolean isValidBST(TreeNode root) {
    if (root == null) return true;
    if (root.left != null && root.left.val >= root.val) return false;
    if (root.right != null && root.right.val <= root.val) return false;
    return isValidBST(root.left) && isValidBST(root.right);
}`,
    question: 'What does this return for [6, 3, 9, 1, 7]?',
    correct: 'true: 7 is bigger than its parent 3, but it sits in 6\'s left subtree, so it must be < 6. The answer is false.',
    wrong: ['false, which is right.', 'It throws on a null child.', 'true, because 9 > 6.'],
    explain: 'Each node is bounded by all its ancestors: carry (lo, hi) down.',
  },
  why: {
    question: 'Why is comparing each node with its parent not enough?',
    correct: 'A node must also respect grandparents and higher: everything in a left subtree is smaller than that subtree\'s ancestor.',
    wrong: ['Because parents may be null.', 'Because values can repeat.', 'Because the tree may be unbalanced.'],
    explain: 'The range (lo, hi) captures every ancestor at once.',
  },
  pseudo: {
    decisions: [
      { label: 'carry an allowed range (lo, hi) down', any: [/(range|bound|lo|low|min).{0,40}(hi|high|max|upper)/] },
      { label: 'left child: node becomes the upper bound; right: the lower bound', any: [/(left).{0,60}(upper|max|hi|high|smaller than)/, /(right).{0,60}(lower|min|lo|low|bigger than|greater than)/] },
      { label: 'outside the range means false', any: [/(outside|out of|not (in|within)|violat|break).{0,40}(false|invalid|range)/, /(false|invalid).{0,40}(outside|out of)/] },
    ],
  },
  javaCheck: {
    must: [must(/\w+\s*\(\s*\w+\s*\.\s*left\s*,[^,;()]+,[^,;()]+\)/, 'Carry the range down: valid(n.left, lo, n.val).')],
  },
};

// ---------------------------------------------------------------- Kth smallest in a BST

export const kthSmallestBst: Problem<{ h: Heap; k: number }, number> = {
  id: 'kth-smallest',
  pattern: 'trees',
  title: 'Kth smallest in a BST',
  level: 'Medium',
  summary: 'In-order, stop at k.',
  takeaway: 'In-order (left, node, right) visits a BST in increasing order. Iteratively: push the whole left spine, pop one node and count it, then move to its right child and repeat. Stop when the count reaches k.',
  defaultInput: '[7, 3, 10, 1, 5] ; 3',
  secondInput: '[4, 2, 6] ; 1',
  custom: true,
  inputHint: 'BST in level order ; k, with k from 1 to the number of nodes. Example: [5, 2, 8, 1] ; 2',
  parse(t) {
    const parts = splitParts(t, 2, 'bst ; k   e.g. [5, 2, 8, 1] ; 2');
    if (!parts.ok) return parts;
    const h = tree(parts.value[0]);
    if (!h.ok) return h;
    if (!isBst(h.value)) return { ok: false, error: 'That is not a BST with distinct values: left must be smaller and right bigger at every node.' };
    const n = nodeIdx(h.value).length;
    const k = parseInt1(parts.value[1], 'k', 1, n);
    if (!k.ok) return { ok: false, error: `k must be between 1 and ${n} (the number of nodes).` };
    return { ok: true, value: { h: h.value, k: k.value } };
  },
  trace({ h, k }) {
    const steps: Step[] = [];
    const st: number[] = [];
    const visited: number[] = [];
    let cur = 0;
    let c = 0;
    const sv2 = (s: number[]) => s.map((i) => val(h, i));
    const pic = (s: number[], vis: number[], at: number, msg?: string) => [
      treePic(h, { ...mark(vis, 'g'), ...mark(s, 'y'), ...(has(h, at) ? { [at]: 'w' } : {}) }),
      stackPic(sv2(s)),
      chips('visited in order', sv2(vis)),
      ...(msg ? [note(msg)] : []),
    ];
    for (let guard = 0; guard < 40; guard++) {
      if (has(h, cur)) {
        const spine: number[] = [];
        for (let x = cur; has(h, x); x = L(x)) spine.push(x);
        const ns = [...st, ...spine];
        steps.push(
          mk({
            at: `go left from ${val(h, cur)}`,
            context: `Current node ${val(h, cur)}; stack ${sv2(st).join(', ') || 'empty'}.`,
            before: pic(st, visited, cur),
            after: pic(ns, visited, -1, `Pushed the left spine: ${sv2(spine).join(', ')}.`),
            afterContext: `Stack ${sv2(ns).join(', ')} (top last).`,
            right: { text: `Push ${sv2(spine).join(', ')} going left until null.`, result: `stack [${sv2(ns).join(', ')}]` },
            wrong: [
              ...(spine.length > 1 ? [{ text: `Push only ${val(h, cur)}.`, result: `stack [${sv2([...st, cur]).join(', ')}] (stopped early)` }] : []),
              ...(spine.length > 1 ? [{ text: `Count ${val(h, cur)} now, before its left side.`, result: `visited [${sv2([...visited, cur]).join(', ')}] (pre-order, not sorted)` }] : []),
              ...(has(h, R(cur)) ? [{ text: `Go right from ${val(h, cur)} first.`, result: `at ${val(h, R(cur))} (bigger values first)` }] : []),
            ],
            explain: 'Everything on the left is smaller, so it must be visited first; the stack remembers the way back up.',
          })
        );
        st.push(...spine);
        cur = -1;
        continue;
      }
      const top = st[st.length - 1];
      const v = val(h, top);
      c++;
      const found = c === k;
      const ns = st.slice(0, -1);
      steps.push(
        mk({
          at: `pop ${v}`,
          context: `Stack ${sv2(st).join(', ')} (top ${v}); counted ${c - 1} so far, k = ${k}.`,
          before: pic(st, visited, -1),
          after: pic(ns, [...visited, top], has(h, R(top)) ? R(top) : -1, found ? `${v} is number ${c}: the answer.` : `${v} is number ${c}${has(h, R(top)) ? `; go to its right child ${val(h, R(top))}` : ''}.`),
          afterContext: found ? `Found: ${v}.` : `Counted ${c}; ${has(h, R(top)) ? `next, the right child ${val(h, R(top))}` : 'next, the stack'}.`,
          right: { text: `Pop ${v}: number ${c} in order${found ? ` = k, return ${v}` : has(h, R(top)) ? `; then go to its right child ${val(h, R(top))}` : '; it has no right child'}.`, result: found ? `returns ${v}` : `counted ${c}, stack [${sv2(ns).join(', ')}]` },
          wrong: [
            ...(st.length > 1 ? [{ text: `Take the bottom of the stack, ${val(h, st[0])}.`, result: `counted ${val(h, st[0])} (largest first)` }] : []),
            found ? { text: 'Keep going to the end, then pick.', result: `visits everything (k = ${k} already reached)` } : { text: `Return ${v}.`, result: `returns ${v} (only number ${c})` },
            ...(has(h, R(top)) ? [{ text: `Push ${val(h, R(top))} and count it before ${v}.`, result: `counts ${val(h, R(top))} first (out of order)` }] : []),
          ],
          explain: 'The top of the stack is the smallest value not yet counted.',
        })
      );
      st.pop();
      visited.push(top);
      if (found) return { steps, result: v };
      cur = R(top);
    }
    return { steps, result: NaN };
  },
  solve: ({ h, k }) => (h.filter((x) => x !== null) as number[]).sort((a, b) => a - b)[k - 1],
  hint: 'Which traversal order visits a BST from smallest to largest?',
  java: `int kthSmallest(TreeNode root, int k) {
    Deque<TreeNode> st = new ArrayDeque<>();
    TreeNode cur = root;
    while (cur != null || !st.isEmpty()) {
        while (cur != null) {
            st.push(cur);
            cur = cur.left;
        }
        cur = st.pop();
        if (--k == 0) return cur.val;
        cur = cur.right;
    }
    return -1;
}`,
  bug: {
    code: `int kthSmallest(TreeNode root, int k) {
    Deque<TreeNode> st = new ArrayDeque<>();
    st.push(root);
    while (!st.isEmpty()) {
        TreeNode cur = st.pop();
        if (--k == 0) return cur.val;
        if (cur.right != null) st.push(cur.right);
        if (cur.left != null) st.push(cur.left);
    }
    return -1;
}`,
    question: 'What does this return for [7, 3, 10, 1, 5] with k = 3?',
    correct: '1: it counts in pre-order (7, 3, 1, ...), not in sorted order. The answer is 5.',
    wrong: ['5, which is right.', '7.', '10.'],
    explain: 'Count a node only after its whole left subtree: in-order.',
  },
  why: {
    question: 'Why does in-order give sorted order in a BST?',
    correct: 'Left subtree < node < right subtree at every node, and in-order visits exactly left, node, right.',
    wrong: ['Because the root is the median.', 'Because the tree is balanced.', 'Because the stack sorts the values.'],
    explain: 'So the kth node visited is the kth smallest.',
  },
  pseudo: {
    decisions: [
      { label: 'in-order: left, node, right', any: [/(in-?order|left.{0,20}node.{0,20}right|sorted order)/] },
      { label: 'count nodes as you visit them', any: [/(count|counter|decrement|k ?--|increment)/] },
      { label: 'stop when the count reaches k', any: [/(reach|equals?|==|hits).{0,20}\bk\b/, /\bk\b.{0,30}(zero|0|return|stop)/] },
    ],
  },
  javaCheck: {
    must: [must(/\.\s*left/, 'Go left first: in-order visits the smaller side before the node.')],
    custom(c) {
      const left = c.search(/\.\s*left\b/);
      const count = c.search(/--\s*k|k\s*--|\+\+\s*\w+|\w+\s*\+\+|k\s*-=/);
      if (count < 0) return 'Count the nodes as you visit them.';
      if (left > count) return 'Count a node only after walking its left side (in-order).';
      if (/push\s*\(\s*\w+\s*\.\s*right\s*\)/.test(c)) return 'Pushing right then left is pre-order; walk the left spine instead.';
      return null;
    },
  },
};

// ---------------------------------------------------------------- Construct binary tree from preorder and inorder

function buildNodes(pre: number[], ino: number[]): TNode | null {
  if (!pre.length) return null;
  const r = pre[0];
  const m = ino.indexOf(r);
  if (m < 0) throw new Error('inconsistent');
  return { val: r, left: buildNodes(pre.slice(1, m + 1), ino.slice(0, m)), right: buildNodes(pre.slice(m + 1), ino.slice(m + 1)) };
}
const nodeDepth = (n: TNode | null): number => (n ? 1 + Math.max(nodeDepth(n.left), nodeDepth(n.right)) : 0);
const preOf = (n: TNode | null): number[] => (n ? [n.val, ...preOf(n.left), ...preOf(n.right)] : []);
const inOf = (n: TNode | null): number[] => (n ? [...inOf(n.left), n.val, ...inOf(n.right)] : []);

export const buildTree: Problem<{ pre: number[]; ino: number[] }, string> = {
  id: 'build-tree',
  pattern: 'trees',
  title: 'Construct binary tree from preorder and inorder',
  level: 'Medium',
  summary: 'Preorder picks the root, inorder splits.',
  takeaway: 'The next preorder value is the root of the current part. Find it in inorder: everything left of it is the left subtree, everything right is the right subtree. Build the left subtree first, because preorder lists it first.',
  defaultInput: '[5, 2, 1, 7, 9] ; [1, 2, 5, 9, 7]',
  secondInput: '[3, 8] ; [8, 3]',
  custom: true,
  inputHint: 'preorder ; inorder of the same tree, distinct values, 1 to 7 nodes, at most 4 levels. Example: [4, 1, 6] ; [1, 4, 6]',
  parse(t) {
    const parts = splitParts(t, 2, '[preorder] ; [inorder]   e.g. [4, 1, 6] ; [1, 4, 6]');
    if (!parts.ok) return parts;
    const num = (s: string) => s.trim().replace(/^\[|\]$/g, '').split(/[\s,]+/).filter(Boolean);
    const a = num(parts.value[0]);
    const b = num(parts.value[1]);
    if ([...a, ...b].some((x) => !/^-?\d+$/.test(x))) return { ok: false, error: 'Use whole numbers only.' };
    const pre = a.map(Number);
    const ino = b.map(Number);
    if (pre.length < 1 || pre.length > 7) return { ok: false, error: 'Use 1 to 7 nodes, so the trace stays small.' };
    if (pre.length !== ino.length) return { ok: false, error: 'Both lists must have the same length.' };
    if (new Set(pre).size !== pre.length) return { ok: false, error: 'Values must be distinct.' };
    if ([...pre].sort((x, y) => x - y).join() !== [...ino].sort((x, y) => x - y).join()) return { ok: false, error: 'Both lists must hold the same values.' };
    let root: TNode | null;
    try {
      root = buildNodes(pre, ino);
    } catch {
      return { ok: false, error: 'These two lists do not describe the same tree.' };
    }
    if (preOf(root).join() !== pre.join() || inOf(root).join() !== ino.join()) return { ok: false, error: 'These two lists do not describe the same tree.' };
    if (nodeDepth(root) > 4) return { ok: false, error: 'That tree has more than 4 levels; keep it shallower so it fits on screen.' };
    return { ok: true, value: { pre, ino } };
  },
  trace({ pre, ino }) {
    const steps: Step[] = [];
    const h: Heap = [];
    let p = 0;
    const used: number[] = [];
    const go = (lo: number, hi: number, at: number) => {
      if (lo > hi) return;
      const r = pre[p];
      const m = ino.indexOf(r);
      const left = ino.slice(lo, m);
      const right = ino.slice(m + 1, hi + 1);
      const part = ino.slice(lo, hi + 1);
      const mid = part[Math.floor((part.length - 1) / 2)];
      const before = [...h];
      while (h.length <= at) h.push(null);
      h[at] = r;
      const after = trim([...h]);
      const inPic = (done: boolean) =>
        arr(ino, {
          label: 'inorder',
          tones: tones(ino.length, Object.fromEntries(ino.map((_, k) => [k, k < lo || k > hi ? 'm' : !done ? 'w' : k < m ? 'y' : k === m ? 'g' : 'n']))),
        });
      const prePic = arr(pre, { label: 'preorder', pointers: [{ i: p, label: 'next' }], tones: tones(pre.length, mark(used, 'g') as Record<number, 'g'>) });
      steps.push(
        mk({
          at: `root ${r}`,
          context: `Building the part [${part.join(', ')}] of inorder; the next preorder value is ${r}.`,
          before: [...(before.some((x) => x !== null && x !== undefined) ? [treePic(trim(before))] : [note('Tree: empty so far.')]), prePic, inPic(false)],
          after: [treePic(after, { [at]: 'g' }), arr(pre, { label: 'preorder', pointers: p + 1 < pre.length ? [{ i: p + 1, label: 'next' }] : [], tones: tones(pre.length, mark([...used, p], 'g') as Record<number, 'g'>) }), inPic(true)],
          afterContext: `${r} is placed; left part [${left.join(', ')}], right part [${right.join(', ')}].`,
          right: { text: `${r} (next in preorder) is the root here; inorder splits it into left [${left.join(', ')}] and right [${right.join(', ')}].`, result: `root ${r} | left [${left.join(', ')}] | right [${right.join(', ')}]` },
          wrong: [
            ...(mid !== r ? [{ text: `Take the middle of the inorder part, ${mid}, as the root.`, result: `root ${mid} (middle, not preorder)` }] : []),
            ...(pre[pre.length - 1] !== r && part.includes(pre[pre.length - 1]) ? [{ text: `Take the last preorder value, ${pre[pre.length - 1]}, as the root.`, result: `root ${pre[pre.length - 1]} (last, not next)` }] : []),
            ...(left.length || right.length ? [{ text: `${r} is the root; put [${left.join(', ')}] on the right and [${right.join(', ')}] on the left.`, result: `root ${r} | left [${right.join(', ')}] | right [${left.join(', ')}] (sides swapped)` }] : []),
          ],
          explain: 'Preorder lists a root before its subtrees, so the next unused preorder value is the root of the current part.',
        })
      );
      used.push(p);
      p++;
      go(lo, m - 1, L(at));
      go(m + 1, hi, R(at));
    };
    go(0, ino.length - 1, 0);
    return { steps, result: levelOrder(trim(h)) };
  },
  solve: ({ pre, ino }) => nodesLevelOrder(buildNodes(pre, ino)),
  hint: 'Where does the root appear in preorder? What does its position in inorder tell you?',
  java: `int preIdx = 0;
Map<Integer, Integer> pos = new HashMap<>();
TreeNode buildTree(int[] preorder, int[] inorder) {
    for (int i = 0; i < inorder.length; i++) pos.put(inorder[i], i);
    return build(preorder, 0, inorder.length - 1);
}
TreeNode build(int[] pre, int lo, int hi) {
    if (lo > hi) return null;
    TreeNode root = new TreeNode(pre[preIdx++]);
    int m = pos.get(root.val);
    root.left = build(pre, lo, m - 1);
    root.right = build(pre, m + 1, hi);
    return root;
}`,
  bug: {
    code: `TreeNode build(int[] pre, int lo, int hi) {
    if (lo > hi) return null;
    TreeNode root = new TreeNode(pre[preIdx++]);
    int m = pos.get(root.val);
    root.right = build(pre, m + 1, hi);
    root.left = build(pre, lo, m - 1);
    return root;
}`,
    question: 'What goes wrong for [5, 2, 1, 7, 9] ; [1, 2, 5, 9, 7]?',
    correct: 'It builds the right side first, so the right part takes preorder values meant for the left (2 instead of 7): the tree is wrong.',
    wrong: ['Nothing: the order of the two calls does not matter.', 'It throws on an empty part.', 'It builds a mirror image, which is accepted.'],
    explain: 'Preorder is root, left, right: with a shared preIdx, build the left subtree first.',
  },
  why: {
    question: 'Why is inorder needed as well as preorder?',
    correct: 'Preorder says which value is a root, but not where its left subtree ends; inorder\'s split position gives that size.',
    wrong: ['Because preorder has duplicates.', 'Because inorder is sorted.', 'Because preorder lists leaves first.'],
    explain: 'Together they pin down a unique tree when values are distinct.',
  },
  pseudo: {
    decisions: [
      { label: 'the next preorder value is the root', any: [/(preorder|pre-order|first).{0,40}(root)/, /(root).{0,40}(preorder|pre-order)/] },
      { label: 'find it in inorder to split left and right', any: [/(inorder|in-order).{0,60}(split|left|index|position|divide)/, /(split|divide).{0,40}(inorder|in-order)/] },
      { label: 'build the left subtree first', any: [/(left).{0,30}(first|before)/, /(build|recurs).{0,30}left/] },
    ],
  },
  javaCheck: {
    must: [must(/\.\s*left\s*=/, 'Attach a left subtree.')],
    custom(c) {
      const l = c.search(/\.\s*left\s*=/);
      const r = c.search(/\.\s*right\s*=/);
      if (r >= 0 && r < l) return 'Build the left subtree before the right one: preorder lists left first.';
      return null;
    },
  },
};

// ---------------------------------------------------------------- Binary tree maximum path sum

export const maxPathSum: Problem<Heap, number> = {
  id: 'max-path-sum',
  pattern: 'trees',
  title: 'Binary tree maximum path sum',
  level: 'Hard',
  summary: 'Return one arm, record both.',
  takeaway: 'Post-order. Each child offers a gain, clamped at 0 (a negative arm is dropped). At a node, record node + left + right as a candidate path that bends here, but return only node + the larger arm: a parent can extend the path through one side only.',
  defaultInput: '[2, -4, 5, 3, 1, -2, 6]',
  secondInput: '[-5, 7, -2]',
  custom: true,
  inputHint: TREE_HINT,
  parse: (t) => tree(t),
  trace(h) {
    const steps: Step[] = [];
    let best = -Infinity;
    const ret: Record<number, number> = {};
    const done: number[] = [];
    for (const i of postorder(h)) {
      const v = val(h, i);
      const rawL = has(h, L(i)) ? ret[L(i)] : 0;
      const rawR = has(h, R(i)) ? ret[R(i)] : 0;
      const lg = Math.max(0, rawL);
      const rg = Math.max(0, rawR);
      const through = v + lg + rg;
      const up = v + Math.max(lg, rg);
      const nb = Math.max(best, through);
      const B = (x: number) => (x === -Infinity ? '-∞' : String(x));
      const res = (b: number, r: number) => `best ${B(b)}, returns ${r}`;
      const gains = [has(h, L(i)) ? `left offers ${rawL}` : 'no left child', has(h, R(i)) ? `right offers ${rawR}` : 'no right child'].join(', ');
      const wrong = [
        ...(Math.min(lg, rg) > 0 ? [{ text: `Record ${through} and return ${through} (both arms).`, result: res(nb, through) + ' (returns both arms)' }] : []),
        ...(rawL < 0 || rawR < 0 ? [{ text: `Add the arms as they are: record ${v + rawL + rawR}, return ${v + Math.max(rawL, rawR)}.`, result: res(Math.max(best, v + rawL + rawR), v + Math.max(rawL, rawR)) + ' (negative arm kept)' }] : []),
        ...(up !== through && Math.max(best, up) !== nb ? [{ text: `Record ${up} (one arm), return ${up}.`, result: res(Math.max(best, up), up) + ' (bend not recorded)' }] : []),
        ...(lg + rg > 0 ? [{ text: `Record ${v}, return ${v} (node alone).`, result: res(Math.max(best, v), v) + ' (arms ignored)' }] : []),
      ];
      steps.push(
        mk({
          at: `node ${v}`,
          context: `At ${v}: ${gains}. Best so far ${B(best)}.`,
          before: [treePic(h, { ...mark(done, 'g'), [i]: 'w' }), chips('returned gains', done.map((d) => `${val(h, d)}→${ret[d]}`)), chips('best', [B(best)])],
          after: [treePic(h, { ...mark([...done, i], 'g') }), chips('returned gains', [...done, i].map((d) => `${val(h, d)}→${d === i ? up : ret[d]}`)), chips('best', [nb])],
          afterContext: `${v} returns ${up}; best is ${nb}.`,
          right: { text: `Arms ${lg} and ${rg} (negatives become 0): record ${v} + ${lg} + ${rg} = ${through}, return ${v} + ${Math.max(lg, rg)} = ${up}.`, result: res(nb, up) },
          wrong,
          explain: 'A path can bend once: record the bend here, but hand the parent only one straight arm.',
        })
      );
      ret[i] = up;
      done.push(i);
      best = nb;
    }
    return { steps, result: best };
  },
  solve(h) {
    const idx = nodeIdx(h);
    const anc = (i: number) => {
      const a = [i];
      while (i > 0) a.push((i = parentOf(i)));
      return a;
    };
    let best = -Infinity;
    for (const a of idx)
      for (const b of idx) {
        const pa = anc(a);
        const pb = anc(b);
        const lca = pa.find((x) => pb.includes(x))!;
        let s = 0;
        for (const x of pa) {
          s += val(h, x);
          if (x === lca) break;
        }
        for (const x of pb) {
          if (x === lca) break;
          s += val(h, x);
        }
        best = Math.max(best, s);
      }
    return best;
  },
  hint: 'A path can bend at most once. What should a node tell its parent, and what should it only record?',
  java: `int best = Integer.MIN_VALUE;
int maxPathSum(TreeNode root) {
    gain(root);
    return best;
}
int gain(TreeNode n) {
    if (n == null) return 0;
    int l = Math.max(0, gain(n.left));
    int r = Math.max(0, gain(n.right));
    best = Math.max(best, n.val + l + r);
    return n.val + Math.max(l, r);
}`,
  bug: {
    code: `int gain(TreeNode n) {
    if (n == null) return 0;
    int l = Math.max(0, gain(n.left));
    int r = Math.max(0, gain(n.right));
    best = Math.max(best, n.val + l + r);
    return n.val + l + r;
}`,
    question: 'What does this return for [1, 6, 3, 4, 5]?',
    correct: '19: 6 hands both children (4 and 5) up to the root, which is not a path. The answer is 15 (4 → 6 → 5, or 5 → 6 → 1 → 3).',
    wrong: ['15, which is right.', '18.', '11.'],
    explain: 'Return one arm only: a path through the parent can enter a node from one side.',
  },
  why: {
    question: 'Why clamp a child\'s gain at 0?',
    correct: 'A negative arm only lowers the sum; leaving it out (stopping the path here) is always better.',
    wrong: ['To avoid integer overflow.', 'Because values are never negative.', 'Because null children return -1.'],
    explain: 'max(0, gain) means "take this arm only if it helps".',
  },
  pseudo: {
    decisions: [
      { label: 'get each child\'s gain bottom-up (post-order)', any: [/(post-?order|bottom.?up|children first|recurs|gain)/] },
      { label: 'drop negative arms (clamp at 0)', any: [/(max\s*\(\s*0|clamp|negative.{0,30}(0|zero|drop|ignore|skip)|ignore negative)/] },
      { label: 'record node + both arms', any: [/(both|left.{0,15}right).{0,40}(record|best|answer|update|global)/, /(record|update|best).{0,40}(both|left.{0,15}right)/] },
      { label: 'return node + one arm', any: [/(return|pass).{0,40}(one|larger|bigger|max).{0,20}(arm|side|child|gain)/] },
    ],
  },
  javaCheck: {
    must: [must(/Math\s*\.\s*max\s*\(\s*0\s*,/, 'Clamp each arm at 0: Math.max(0, gain(child)).'), must(/return\s+\w+\s*\.\s*val\s*\+\s*Math\s*\.\s*max/, 'Return the node plus only the larger arm.')],
  },
};

// ---------------------------------------------------------------- Serialize and deserialize binary tree

export const serializeTree: Problem<Heap, string> = {
  id: 'serialize-tree',
  pattern: 'trees',
  title: 'Serialize and deserialize binary tree',
  level: 'Hard',
  summary: 'Preorder with null markers.',
  takeaway: 'Write the tree in preorder and write a marker (#) for every missing child. The markers tell the reader exactly where each subtree ends, so reading the tokens back in the same preorder rebuilds the same shape.',
  defaultInput: '[6, 2, 9, null, 4]',
  secondInput: '[8, null, 2]',
  custom: true,
  inputHint: TREE_HINT,
  parse: (t) => tree(t),
  trace(h) {
    const steps: Step[] = [];
    const out: string[] = [];
    const done: number[] = [];
    const S = (o: string[]) => (o.length ? o.join(',') : '(empty)');
    const go = (i: number, from: string) => {
      const pic = (d: number[], o: string[], at?: number) => [treePic(h, { ...mark(d, 'g'), ...(at !== undefined && has(h, at) ? { [at]: 'w' } : {}) }), chips('written', o)];
      if (!has(h, i)) {
        const no = [...out, '#'];
        steps.push(
          mk({
            at: `null ${from}`,
            context: `Reached ${from}, which is empty. Written so far: ${S(out)}.`,
            before: pic(done, out),
            after: pic(done, no),
            afterContext: `Marked the empty spot: ${S(no)}.`,
            right: { text: 'Write the null marker #.', result: `written ${S(no)}` },
            wrong: [
              { text: 'Write nothing for an empty child.', result: `written ${S(out)} (shape lost)` },
              { text: 'Write 0 for it.', result: `written ${S([...out, '0'])} (looks like a real node)` },
            ],
            explain: 'Without the marker the reader cannot tell where this subtree ends.',
          })
        );
        out.push('#');
        return;
      }
      const v = val(h, i);
      const no = [...out, String(v)];
      const kidsV = [L(i), R(i)].filter((c) => has(h, c)).map((c) => String(val(h, c)));
      steps.push(
        mk({
          at: `node ${v}`,
          context: `At node ${v}. Written so far: ${S(out)}.`,
          before: pic(done, out, i),
          after: pic([...done, i], no),
          afterContext: `Wrote ${v}; next its left side, then its right side.`,
          right: { text: `Write ${v}, then its left subtree, then its right subtree.`, result: `written ${S(no)}` },
          wrong: [
            ...(kidsV.length ? [{ text: `Write its children ${kidsV.join(', ')} first.`, result: `written ${S([...out, ...kidsV])} (not preorder)` }] : []),
            { text: `Skip ${v}.`, result: `written ${S(out)} (value lost)` },
          ],
          explain: 'Preorder writes a node before its subtrees, so the reader meets each root first.',
          key: false,
        })
      );
      out.push(String(v));
      done.push(i);
      go(L(i), `the left child of ${v}`);
      go(R(i), `the right child of ${v}`);
    };
    go(0, 'the root');
    const text = out.join(',');
    const shape = levelOrder(h);
    const vals = out.filter((t) => t !== '#').map(Number);
    const asLevel = levelOrder(vals);
    let chain: TNode | null = null;
    for (const x of [...vals].reverse()) chain = { val: x, left: chain, right: null };
    const chainShape = nodesLevelOrder(chain);
    steps.push(
      mk({
        at: 'deserialize',
        context: `Now read ${text} back into a tree.`,
        before: [chips('tokens', out), note('Tree: not rebuilt yet.')],
        after: [chips('tokens', out), treePic(h, mark(nodeIdx(h), 'g'))],
        afterContext: `Rebuilt ${shape}, the same tree.`,
        right: { text: 'Read tokens in preorder: a value makes a node, then read its left, then its right; # means null.', result: `rebuilds ${shape}` },
        wrong: [
          ...(asLevel !== shape ? [{ text: 'Drop the #s and fill the values in level order.', result: `rebuilds ${asLevel} (wrong shape)` }] : []),
          ...(chainShape !== shape ? [{ text: 'Ignore the #s and hang each value as the left child of the one before.', result: `rebuilds ${chainShape} (a left chain)` }] : []),
        ],
        explain: 'Reading in the same order it was written, with the markers, retraces the exact shape.',
      })
    );
    return { steps, result: text };
  },
  solve(h) {
    const out: string[] = [];
    const st: number[] = [0];
    while (st.length) {
      const i = st.pop()!;
      if (!has(h, i)) {
        out.push('#');
        continue;
      }
      out.push(String(val(h, i)));
      st.push(R(i), L(i));
    }
    return out.join(',');
  },
  hint: 'If you write only the values, which trees would look the same? What extra token fixes that?',
  java: `String serialize(TreeNode root) {
    StringBuilder sb = new StringBuilder();
    write(root, sb);
    return sb.toString();
}
void write(TreeNode n, StringBuilder sb) {
    if (n == null) { sb.append("#,"); return; }
    sb.append(n.val).append(",");
    write(n.left, sb);
    write(n.right, sb);
}
int pos = 0;
TreeNode deserialize(String data) {
    String[] t = data.split(",");
    pos = 0;
    return read(t);
}
TreeNode read(String[] t) {
    String s = t[pos++];
    if (s.equals("#")) return null;
    TreeNode n = new TreeNode(Integer.parseInt(s));
    n.left = read(t);
    n.right = read(t);
    return n;
}`,
  bug: {
    code: `void write(TreeNode n, StringBuilder sb) {
    if (n == null) return;
    sb.append(n.val).append(",");
    write(n.left, sb);
    write(n.right, sb);
}`,
    question: 'Why can\'t [8, null, 2] be rebuilt from this output?',
    correct: 'It writes "8,2," for both [8, 2] and [8, null, 2]: without null markers the reader cannot tell left from right.',
    wrong: ['It can: preorder alone is enough.', 'It throws on the null child.', 'It writes the values in reverse.'],
    explain: 'Write a marker for every empty child.',
  },
  why: {
    question: 'Why do the null markers make preorder enough on its own?',
    correct: 'They show exactly where each subtree stops, so the reader knows when to go back up and switch to the right side.',
    wrong: ['They make the string shorter.', 'They sort the values.', 'They are needed only for the root.'],
    explain: 'Plain preorder needs inorder too; preorder plus markers does not.',
  },
  pseudo: {
    decisions: [
      { label: 'write the tree in preorder', any: [/(pre-?order|node.{0,20}(then|before).{0,20}left)/] },
      { label: 'write a marker for every null child', any: [/(null|empty|missing|none).{0,40}(marker|#|token|symbol|write|placeholder)/, /(marker|#|placeholder).{0,30}(null|empty|missing)/] },
      { label: 'read back in the same order', any: [/(read|deserial|rebuild|parse).{0,50}(same order|preorder|pre-order|recurs)/] },
    ],
  },
  javaCheck: {
    must: [must(/==\s*null\s*\)\s*\{?\s*\w+\s*\.\s*append/, 'Write a null marker when the node is null.')],
  },
};
