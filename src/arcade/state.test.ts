import { describe, expect, it } from 'vitest';
import { PATTERNS, PLANNED, PROBLEMS, problemById, problemsOf } from './catalog';
import {
  ARCADE_KEY,
  ARCADE_VERSION,
  XP,
  buildRound,
  buildSitting,
  freshSave,
  gradeOf,
  loadSave,
  problemGrade,
  recordRound,
  resetProgress,
  rotationOf,
  serialize,
  xpFor,
} from './state';
import { STORAGE_KEY } from '../storage/LocalProgressStorage';

const ref = (problemId: string, mode: 'next' | 'visual' | 'bug' | 'explain' = 'next') => ({ problemId, mode });

describe('XP and grades', () => {
  it('pays 40 / 22 / 12 for own / hint / slip', () => {
    expect(XP).toEqual({ own: 40, hint: 22, slip: 12 });
    const s = freshSave();
    expect(xpFor(s, ref('next-greater'), 'own')).toBe(40);
    expect(xpFor(s, ref('next-greater'), 'hint')).toBe(22);
    expect(xpFor(s, ref('next-greater'), 'slip')).toBe(12);
  });
  it('grades a round: any wrong pick is a slip, else a hint, else on your own', () => {
    expect(gradeOf({ wrong: [], hint: false, solved: true })).toBe('own');
    expect(gradeOf({ wrong: [], hint: true, solved: true })).toBe('hint');
    expect(gradeOf({ wrong: [2], hint: true, solved: true })).toBe('slip');
  });
  it('pays half (rounded down) on a repeat, and keeps the best grade', () => {
    let s = freshSave();
    let r = recordRound(s, ref('next-greater'), 'slip');
    expect(r.xp).toBe(12);
    s = r.save;
    r = recordRound(s, ref('next-greater'), 'own');
    expect(r.xp).toBe(20);
    s = r.save;
    r = recordRound(s, ref('next-greater'), 'hint');
    expect(r.xp).toBe(11);
    s = r.save;
    expect(s.xp).toBe(43);
    expect(s.grades['next-greater:next']).toBe('own');
    expect(problemGrade(s, 'next-greater')).toBe('own');
  });
  it('practice rounds (My example, second input) pay nothing and grade nothing', () => {
    const s = freshSave();
    const a = recordRound(s, { ...ref('next-greater'), input: '[1, 2]', practice: true }, 'own');
    expect(a.xp).toBe(0);
    expect(a.save.grades).toEqual({});
    expect(a.save.xp).toBe(0);
  });
  it('a slip goes on the review list; a clean redo takes it off', () => {
    let s = recordRound(freshSave(), ref('min-stack', 'bug'), 'slip').save;
    expect(s.reviews).toEqual(['min-stack:bug']);
    s = recordRound(s, ref('min-stack', 'bug'), 'own').save;
    expect(s.reviews).toEqual([]);
  });
});

describe('sittings', () => {
  it('builds five traces with earlier slips first', () => {
    let s = freshSave();
    s = recordRound(s, ref('min-stack', 'bug'), 'slip').save;
    s = recordRound(s, ref('decode-string', 'visual'), 'slip').save;
    const { sitting } = buildSitting(s, 'stack');
    expect(sitting.items).toHaveLength(5);
    expect(sitting.items.slice(0, 2).map((r) => `${r.problemId}:${r.mode}`)).toEqual(['min-stack:bug', 'decode-string:visual']);
    expect(new Set(sitting.items.map((r) => `${r.problemId}:${r.mode}`)).size).toBe(5);
  });
  it('moves the rotation on, so the next sitting brings new rounds', () => {
    const a = buildSitting(freshSave(), 'stack');
    const b = buildSitting(a.save, 'stack');
    const ka = a.sitting.items.map((r) => `${r.problemId}:${r.mode}`);
    const kb = b.sitting.items.map((r) => `${r.problemId}:${r.mode}`);
    expect(ka.filter((k) => kb.includes(k))).toEqual([]);
  });
  it('every round of every playable pattern builds', () => {
    for (const p of PATTERNS) {
      for (const r of rotationOf(p.id)) {
        const b = buildRound(r);
        expect('error' in b ? b.error : 'ok', `${r.problemId}:${r.mode}`).toBe('ok');
      }
    }
  });
  it('the Next move round never shows the after picture as the before picture', () => {
    for (const p of PROBLEMS) {
      const b = buildRound(ref(p.id));
      if ('error' in b) throw new Error(b.error);
      expect(JSON.stringify(b.step.before), p.id).not.toBe(JSON.stringify(b.step.after));
      expect(b.step.context, p.id).not.toBe(b.step.afterContext);
    }
  });
});

describe('persistence', () => {
  it('uses its own versioned key, separate from the drill progress', () => {
    expect(ARCADE_KEY).toBe('drill_arena_arcade_v1');
    expect(ARCADE_KEY).not.toBe(STORAGE_KEY);
    expect(JSON.parse(serialize(freshSave())).v).toBe(ARCADE_VERSION);
  });
  it('round-trips a save with an unfinished sitting (Resume)', () => {
    let s = recordRound(freshSave(), ref('next-greater'), 'own').save;
    s = buildSitting(s, 'stack').save;
    s = { ...s, sitting: { ...s.sitting!, index: 2, progress: { wrong: [1], hint: true, solved: false }, earned: 52 } };
    const back = loadSave(serialize(s));
    expect(back).toEqual(s);
  });
  it('an older or partial save keeps XP, grades, drafts, examples and the sitting', () => {
    const old = JSON.stringify({
      xp: 130,
      grades: { 'next-greater:next': 'own', 'retired-problem:bug': 'slip', junk: 'great' },
      drafts: { 'min-stack': { pseudo: 'keep a second stack', java: 'class MinStack {}' } },
      examples: { 'next-greater': '[4, 1, 3]' },
      sitting: { pattern: 'stack', items: [{ problemId: 'lifo', mode: 'next' }, { problemId: 'x', mode: 'nope' }], index: 0, progress: { wrong: [], hint: false, solved: false }, earned: 0 },
    });
    const s = loadSave(old);
    expect(s.v).toBe(ARCADE_VERSION);
    expect(s.xp).toBe(130);
    expect(s.grades).toEqual({ 'next-greater:next': 'own', 'retired-problem:bug': 'slip' });
    expect(s.drafts['min-stack'].pseudo).toBe('keep a second stack');
    expect(s.examples['next-greater']).toBe('[4, 1, 3]');
    expect(s.sitting?.items).toEqual([{ problemId: 'lifo', mode: 'next' }]);
    expect(s.sound).toBe(false);
  });
  it('a broken save starts fresh instead of crashing', () => {
    expect(loadSave('{oops')).toEqual(freshSave());
    expect(loadSave(null)).toEqual(freshSave());
    expect(loadSave('[]')).toEqual(freshSave());
  });
  it('growing the catalog keeps progress (rotation and grades survive new problems)', () => {
    let s = recordRound(freshSave(), ref('lifo'), 'own').save;
    s = { ...s, rotation: { stack: 9999 } };
    const again = loadSave(serialize(s));
    expect(again.grades['lifo:next']).toBe('own');
    const { sitting } = buildSitting(again, 'stack');
    expect(sitting.items).toHaveLength(5);
  });
});

describe('reset', () => {
  it('clears XP, grades, reviews, sittings and the resumable trace; keeps sound, examples and drafts', () => {
    let s = recordRound(freshSave(), ref('lifo'), 'slip').save;
    s = buildSitting(s, 'stack').save;
    s = { ...s, sound: true, examples: { lifo: 'push 3, pop' }, drafts: { lifo: { pseudo: 'p', java: 'j' } }, sittingsDone: 4 };
    const r = resetProgress(s);
    expect(r.xp).toBe(0);
    expect(r.grades).toEqual({});
    expect(r.reviews).toEqual([]);
    expect(r.sitting).toBeNull();
    expect(r.sittingsDone).toBe(0);
    expect(r.rotation).toEqual({});
    expect(r.sound).toBe(true);
    expect(r.examples).toEqual({ lifo: 'push 3, pop' });
    expect(r.drafts).toEqual({ lifo: { pseudo: 'p', java: 'j' } });
  });
});

describe('catalog', () => {
  it('ships all 18 Stack problems and lists the rest as coming soon, never both', () => {
    expect(problemsOf('stack')).toHaveLength(18);
    const playable = new Set(PROBLEMS.map((p) => `${p.pattern}|${p.title.toLowerCase()}`));
    for (const p of PLANNED) expect(playable.has(`${p.pattern}|${p.title.toLowerCase()}`), p.title).toBe(false);
  });
});

describe('My example rejects what the algorithm cannot handle, and never sorts it', () => {
  const bad: [string, string, RegExp][] = [
    ['two-sum-ii', '[5, 1, 9] ; 10', /not sorted/],
    ['binary-search', '[4, 2, 9] ; 2', /not, and it will not be sorted/],
    ['binary-search', '[2, 2, 5] ; 2', /no repeats/],
    ['search-matrix', '[[1, 5], [3, 8]] ; 3', /start above/],
    ['search-matrix', '[[4, 2], [9, 11]] ; 2', /sorted/],
    ['find-min-rotated', '[3, 9, 1, 7]', /not a rotated sorted array/],
    ['search-rotated', '[5, 1, 4, 2] ; 4', /not a rotated sorted array/],
    ['median-two-sorted', '[3, 1] ; [2]', /already be sorted/],
    ['koko-bananas', '[4, 5, 6] ; 2', /at least 3 hours/],
    ['contains-duplicate', 'null', /not an empty array/],
    ['find-duplicate', '[1, 2, 5, 2]', /from 1 to 3/],
    ['find-duplicate', '[1, 1, 2, 2, 3]', /Exactly one value/],
    ['time-map', 'set a x 5, set a y 2, get a 3', /keep increasing/],
  ];
  it.each(bad)('%s rejects %s', (id, input, msg) => {
    const r = problemById(id)!.parse(input);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.error).toMatch(msg);
  });
  it('keeps the learner order when it accepts an example (3Sum shows its sort as a step)', () => {
    const p = problemById('three-sum')!;
    const parsed = p.parse('[2, -1, -1, 0]');
    expect(parsed.ok && parsed.value).toEqual([2, -1, -1, 0]);
    const first = p.trace((parsed as { ok: true; value: number[] }).value).steps[0];
    expect(first.options[0].text).toMatch(/Sort a copy/);
  });
  it('rejects empty and over-long input with a reason', () => {
    expect(problemById('next-greater')!.parse('').ok).toBe(false);
    expect(problemById('next-greater')!.parse('[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]').ok).toBe(false);
  });
});

describe('hand-checked answers on the default inputs', () => {
  const run = (id: string) => {
    const p = problemById(id)!;
    const parsed = p.parse(p.defaultInput);
    if (!parsed.ok) throw new Error(parsed.error);
    return p.trace(parsed.value).result;
  };
  it.each([
    ['binary-search', 4],
    ['search-matrix', true],
    ['koko-bananas', 4],
    ['find-min-rotated', 3],
    ['search-rotated', 4],
    ['median-two-sorted', 4],
    ['container-water', 24],
    ['trapping-rain', 7],
    ['find-duplicate', 4],
    ['valid-palindrome', true],
    ['two-sum-ii', '[0, 4]'],
  ] as [string, unknown][])('%s → %s', (id, want) => {
    expect(run(id)).toEqual(want);
  });
  it('3Sum default finds two triples without repeats', () => {
    expect(run('three-sum')).toEqual(['[-3, 1, 2]', '[-1, 0, 1]']);
  });
  it('time map default returns blue then nothing', () => {
    expect(run('time-map')).toEqual(['blue', '']);
  });
});
