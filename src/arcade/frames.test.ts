import { describe, expect, it } from 'vitest';
import type { PictureBlock } from '../content/types';
import { problemById } from './catalog';

/** Steps of a problem's default input. */
function stepsOf(id: string) {
  const p = problemById(id)!;
  const parsed = p.parse(p.defaultInput);
  if (!parsed.ok) throw new Error(parsed.error);
  return p.trace(parsed.value);
}
const pick = <K extends PictureBlock['kind']>(blocks: PictureBlock[], kind: K, label?: string) =>
  blocks.find((b) => b.kind === kind && (label === undefined || ('label' in b && b.label === label))) as Extract<PictureBlock, { kind: K }>;
const ptr = (b: Extract<PictureBlock, { kind: 'array' }>) => Object.fromEntries((b.pointers ?? []).map((p) => [p.label, p.i]));

describe('hand-checked Arcade frames (remaining patterns)', () => {
  it('Longest substring without repeating characters: the repeat at R = 3 moves L past the old c', () => {
    const t = stepsOf('longest-unique');
    expect(t.result).toBe(5); // "decba"
    const s = t.steps[3];
    expect(ptr(pick(s.before, 'array'))).toEqual({ L: 0, R: 2 });
    expect(pick(s.before, 'chips', 'in window').items).toEqual(['c', 'd', 'e']);
    expect(ptr(pick(s.after, 'array'))).toEqual({ L: 1, R: 3 });
    expect(pick(s.after, 'chips', 'in window').items).toEqual(['d', 'e', 'c']);
    expect(pick(s.after, 'chips', 'best').items).toEqual(['3']);
  });

  it('Sliding window maximum: smaller tails are popped and the stale front leaves', () => {
    const t = stepsOf('window-max');
    expect(t.result).toEqual([4, 4, 4, 5, 5]);
    const dq = 'deque front → back (value@index)';
    expect(pick(t.steps[2].after, 'chips', dq).items).toEqual(['4@2']);
    expect(pick(t.steps[2].after, 'chips', 'maxes').items).toEqual(['4']);
    expect(pick(t.steps[4].after, 'chips', dq).items).toEqual(['4@2', '2@3', '0@4']);
    expect(pick(t.steps[5].before, 'chips', dq).items).toEqual(['4@2', '2@3', '0@4']);
    expect(pick(t.steps[5].after, 'chips', dq).items).toEqual(['5@5']);
    expect(pick(t.steps[5].after, 'chips', 'maxes').items).toEqual(['4', '4', '4', '5']);
  });

  it('Reverse linked list: each step moves one node from curr to the front of prev', () => {
    const t = stepsOf('reverse-list');
    expect(t.result).toEqual([6, 1, 8, 3]);
    const prev = (i: number) => pick(t.steps[i].after, 'array', 'prev → reversed part').cells;
    expect(pick(t.steps[0].before, 'array', 'prev → reversed part').cells).toEqual(['∅']);
    expect(prev(0)).toEqual(['3']);
    expect(prev(1)).toEqual(['8', '3']);
    expect(prev(2)).toEqual(['1', '8', '3']);
    expect(prev(3)).toEqual(['6', '1', '8', '3']);
  });

  it('Linked list cycle: fast wraps through the back link and meets slow at index 4', () => {
    const t = stepsOf('list-cycle');
    expect(t.result).toBe(true);
    const arr0 = pick(t.steps[0].before, 'array');
    expect(arr0.cells).toEqual(['4', '9', '2', '7', '5', '↩1']);
    expect(ptr(pick(t.steps[0].after, 'array'))).toEqual({ slow: 1, fast: 2 });
    expect(ptr(pick(t.steps[1].after, 'array'))).toEqual({ slow: 2, fast: 4 });
    expect(ptr(pick(t.steps[2].after, 'array'))).toEqual({ slow: 3, fast: 2 });
    const last = t.steps[t.steps.length - 1];
    expect(pick(last.after, 'array').pointers).toEqual([{ i: 4, label: 'slow,fast' }]);
  });

  it('Invert binary tree: the root swap moves whole subtrees, then each child swaps its own', () => {
    const t = stepsOf('invert-tree');
    expect(t.result).toBe('[5, 8, 3, 9, null, 4, 1]');
    expect(pick(t.steps[0].before, 'tree').nodes).toEqual(['5', '3', '8', '1', '4', null, '9']);
    expect(pick(t.steps[0].after, 'tree').nodes).toEqual(['5', '8', '3', null, '9', '1', '4']);
    expect(pick(t.steps[1].after, 'tree').nodes).toEqual(['5', '8', '3', '9', null, '1', '4']);
    expect(pick(t.steps[2].after, 'tree').nodes).toEqual(['5', '8', '3', '9', null, '4', '1']);
    expect(pick(t.steps[0].after, 'tree').tones).toBe('gyy....');
  });

  it('Validate BST: 7 is fine for its parent 3 but breaks the range (3, 6) from the root', () => {
    const t = stepsOf('validate-bst');
    expect(t.result).toBe(false);
    const ranges = t.steps.map((s) => pick(s.before, 'chips', 'allowed range').items[0]);
    expect(ranges).toEqual(['(-∞, ∞)', '(-∞, 6)', '(-∞, 3)', '(3, 6)']);
    const last = t.steps[3];
    expect(pick(last.after, 'tree').tones).toBe('gg.gx');
    expect(last.options[0].result).toBe('returns false');
  });

  it('Kth largest element in an array: the min-heap keeps the top 2 and its root is the answer', () => {
    const t = stepsOf('kth-largest');
    expect(t.result).toBe(7);
    const heaps = t.steps.map((s) => (pick(s.after, 'tree')?.nodes ?? []).join(','));
    expect(heaps).toEqual(['6', '2,6', '6,9', '6,9', '7,9', '7,9']);
    expect(pick(t.steps[3].after, 'note').text).toBe('4 skipped.');
  });

  it('Subsets: take, take, take, record, then undo the last value', () => {
    const t = stepsOf('subsets');
    expect(t.steps.length).toBe(22);
    expect(t.steps.slice(0, 5).map((s) => s.at)).toEqual(['take 4', 'take 7', 'take 2', 'record [4, 7, 2]', 'leave 2']);
    expect(pick(t.steps[3].after, 'chips', 'found').items).toEqual(['[4, 7, 2]']);
    expect(pick(t.steps[4].before, 'chips', 'path').items).toEqual(['4', '7', '2']);
    expect(pick(t.steps[4].after, 'chips', 'path').items).toEqual(['4', '7']);
  });

  it('Implement trie: tar reuses t and ta, and search("ta") flips once ta is inserted', () => {
    const t = stepsOf('implement-trie');
    expect(t.result).toEqual([false, true, true]);
    const tar = t.steps.find((s) => s.at === 'insert tar: r')!;
    const g = pick(tar.after, 'graph');
    expect(g.nodes.map((n) => n.id).sort()).toEqual(['t', 'ta', 'tap', 'tar', '•']);
    expect(g.edges).toContainEqual(['ta', 'tar']);
    expect(g.tones?.tar).toBe('g');
    expect(g.tones?.tap).toBe('y');
    expect(t.steps.find((s) => s.at === 'insert tar: a')!.key).toBe(false);
    const ends = t.steps.find((s) => s.at === 'insert ta: end')!;
    expect(pick(ends.after, 'chips', 'word ends').items).toEqual(['"ta"', '"tap"', '"tar"']);
    const searches = t.steps.filter((s) => s.at === 'search("ta")');
    expect(searches.map((s) => s.options[0].result)).toEqual(['returns false', 'returns true']);
  });
});
