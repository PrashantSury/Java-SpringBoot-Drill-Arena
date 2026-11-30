import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseQuestionBank, parseSidecarAnswers } from '../../scripts/parse-bank';
import { Question } from '../types';
import { QuestionProgress, Rating } from '../storage/ProgressStorage';
import { CoverageConfig } from './coverage';
import { buildPriorityQueue } from './queue';
import {
  buildPathIndex,
  buildPathPlan,
  buildTrackQueue,
  buildTodaysTen,
  choosePathTrack,
  clearPathChoice,
  currentTrack,
  emptyPathState,
  frontierOf,
  leafLabel,
  markCardOpened,
  markFrameWalked,
  parsePathState,
  pathPositionLabel,
  PathState,
} from './path';
import { canRevealAnswer, hasAttempted } from './gating';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const coverage = JSON.parse(fs.readFileSync(path.join(ROOT, 'config/coverage.json'), 'utf-8')) as CoverageConfig;

function loadBank(): Question[] {
  const md = fs.readFileSync(path.join(ROOT, 'QUESTION-BANK.md'), 'utf-8');
  const concepts = JSON.parse(fs.readFileSync(path.join(ROOT, 'config/concepts.json'), 'utf-8'));
  const sidecar = parseSidecarAnswers(path.join(ROOT, 'questions/answers'));
  const { questions } = parseQuestionBank(md, concepts, sidecar, { coverage });
  return questions as Question[];
}

const questions = loadBank();
const P = buildPathIndex(questions, coverage);
const NOW = new Date('2026-11-30T09:00:00Z');
const byKey = new Map(questions.map((q) => [q.key, q]));

const CD = (id: string) => `DSA|Arrays & Hashing — Contains Duplicate|${id}`;
const VA = (id: string) => `DSA|Arrays & Hashing — Valid Anagram|${id}`;
const TS = (id: string) => `DSA|Arrays & Hashing — Two Sum|${id}`;
const PG1 = (id: string) => (id.startsWith('C') ? `SQL|Concept checks — PG Ch 1 · Setup & tools|${id}` : `SQL|PG Ch 1 — Setup & tools|${id}`);
const PG2 = (id: string) => (id.startsWith('C') ? `SQL|Concept checks — PG Ch 2 · Data types|${id}` : `SQL|PG Ch 2 — Data types|${id}`);

const DAYS: Record<Rating, number> = { missed: 1, shaky: 3, got_it: 7 };
function rated(key: string, rating: Rating, at: string): QuestionProgress {
  expect(byKey.has(key), `bank has ${key}`).toBe(true);
  const t = new Date(at);
  const next = new Date(t);
  next.setDate(t.getDate() + DAYS[rating]);
  return { key, rating, attempts: 1, lastAnswer: 'my try', attemptedAt: at, lastReviewedAt: at, nextReviewAt: next.toISOString() };
}
const keys = (qs: Question[]) => qs.map((q) => q.key);
const recs = (...rs: QuestionProgress[]) => Object.fromEntries(rs.map((r) => [r.key, r]));

describe('path order', () => {
  it('follows trackOrder, groupOrder, the coverage leaf order, then the id', () => {
    expect(P.tracks).toEqual(['DSA', 'Buggy', 'Spring Boot', 'SQL']);
    const firstLeaf = (t: string) => P.byTrack.get(t)![0];
    expect(firstLeaf('DSA').leaf).toBe('Contains Duplicate');
    expect(firstLeaf('Buggy').group).toBe('Method');
    expect(firstLeaf('Spring Boot').leaf).toBe('Chapter 1 — Maven / pom');
    expect(firstLeaf('SQL').leaf).toBe('PG Ch 1 — Setup & tools');
    expect(P.byTrack.get('SQL')!.map((l) => l.leaf)).toEqual(coverage.leafOrder!.SQL);
    expect(firstLeaf('DSA').questions.map((q) => q.id)).toEqual(['C1', 'C2', 'C3', 'F1', 'F2', 'F3', 'F4']);
    expect(P.leaves.length).toBe(P.leaves.reduce((n, l) => n + (l.questions.length > 0 ? 1 : 0), 0));
    expect(P.leaves.reduce((n, l) => n + l.questions.length, 0)).toBe(questions.length);
  });

  it('labels the position like the coverage tree', () => {
    const pg1 = P.byTrack.get('SQL')![0];
    expect(leafLabel(pg1)).toBe('PostgreSQL · Beginner · Ch 1');
    expect(pathPositionLabel(P, pg1)).toBe('PostgreSQL · Beginner · Ch 1 of 32');
    expect(leafLabel(P.byTrack.get('DSA')![0])).toBe('DSA · Arrays & Hashing · Contains Duplicate');
  });
});

describe('Change 1: full priority queue', () => {
  it('keeps every track and the ranks, with path order inside a rank', () => {
    const records = recs(rated(TS('C1'), 'missed', '2026-11-28T10:00:00Z'), rated(PG1('C1'), 'missed', '2026-11-29T10:00:00Z'));
    const q = buildPriorityQueue(questions, records, P, NOW);
    expect(q).toHaveLength(questions.length);
    expect(new Set(q.map((x) => x.track))).toEqual(new Set(['DSA', 'Buggy', 'Spring Boot', 'SQL']));
    // Rank 0 (wrong), in path order: DSA Two Sum before Spring's bank WAR before PG Ch 1.
    const wrong = q.filter((x) => x.key === TS('C1') || x.key === PG1('C1') || x.status === 'wrong');
    expect(keys(q.slice(0, wrong.length))).toEqual(keys(wrong.sort((a, b) => P.rank(a.key) - P.rank(b.key))));
    expect(q[0].key).toBe(TS('C1'));
    expect(q.slice(0, 3).map((x) => x.track)).toEqual(['DSA', 'Spring Boot', 'SQL']);
    // Ranks never go backwards.
    const rank = (x: Question) => {
      const s = x.key in records ? (records[x.key].rating === 'missed' ? 'wrong' : 'right') : x.status;
      return s === 'wrong' ? 0 : s === 'partial' ? 2 : s === 'unanswered' ? 3 : 4;
    };
    for (let i = 1; i < q.length; i++) expect(rank(q[i])).toBeGreaterThanOrEqual(rank(q[i - 1]));
  });

  it('starts the unanswered block at DSA Contains Duplicate C1, not the localeCompare-first topic', () => {
    const q = buildPriorityQueue(questions, {}, P, NOW);
    const firstUnanswered = q.find((x) => x.status === 'unanswered')!;
    expect(firstUnanswered.key).toBe(CD('C1'));
    const old = [...questions]
      .filter((x) => x.status === 'unanswered')
      .sort((a, b) => `${a.track}|${a.topic}`.localeCompare(`${b.track}|${b.topic}`) || a.id.localeCompare(b.id))[0];
    expect(old.key).not.toBe(CD('C1'));
  });
});

describe("Change 2: Today's 10 follows the path", () => {
  it('E1: empty progress starts at DSA Contains Duplicate, then Valid Anagram', () => {
    const plan = buildTodaysTen(questions, {}, undefined, NOW, P);
    expect(plan.track).toBe('DSA');
    expect(keys(plan.items)).toEqual([
      CD('C1'), CD('C2'), CD('C3'), CD('F1'), CD('F2'), CD('F3'), CD('F4'),
      VA('C1'), VA('C2'), VA('C3'),
    ]);
    const topics = plan.items.map((q) => q.topic).join(' ');
    for (const bad of ['1-D Dynamic Programming', 'House Robber', 'Coin Change', 'Longest Increasing']) expect(topics).not.toContain(bad);
    expect(plan.items.every((q) => q.track === 'DSA')).toBe(true);
    expect(leafLabel(plan.frontier)).toBe('DSA · Arrays & Hashing · Contains Duplicate');
  });

  it('E2: after Contains Duplicate C1 got it, the next is C2, the rest of the leaf, then Valid Anagram', () => {
    const records = recs(rated(CD('C1'), 'got_it', '2026-11-30T08:00:00Z'));
    const plan = buildTodaysTen(questions, records, undefined, NOW, P);
    expect(keys(plan.items)).toEqual([CD('C2'), CD('C3'), CD('F1'), CD('F2'), CD('F3'), CD('F4'), VA('C1'), VA('C2'), VA('C3'), VA('F1')]);
    // Continue (no limit) picks up at the same place.
    expect(buildPathPlan(P, records, undefined, { now: NOW }).items[0].key).toBe(CD('C2'));
  });

  it('E3: after C1 missed, C1 comes first, then C2', () => {
    const records = recs(rated(CD('C1'), 'missed', '2026-11-30T08:00:00Z'));
    const plan = buildTodaysTen(questions, records, undefined, NOW, P);
    expect(keys(plan.items.slice(0, 3))).toEqual([CD('C1'), CD('C2'), CD('C3')]);
  });

  it('E4: Start here PostgreSQL with no SQL attempts keeps Today\'s 10 on PG Ch 1', () => {
    const state = choosePathTrack(emptyPathState(), 'SQL', new Date('2026-11-30T08:00:00Z'));
    expect(currentTrack(P, {}, state)).toBe('SQL');
    const plan = buildTodaysTen(questions, {}, state, NOW, P);
    expect(plan.track).toBe('SQL');
    expect(keys(plan.items)).toEqual([PG1('C1'), PG1('C2'), PG1('Q1'), PG1('Q2'), PG1('Q3'), PG1('Q4'), PG1('Q5'), PG2('C1'), PG2('C2'), PG2('Q1')]);
    // Still SQL after earlier DSA work, because the choice is newer.
    const older = recs(rated(TS('C1'), 'missed', '2026-11-28T10:00:00Z'));
    expect(currentTrack(P, older, state)).toBe('SQL');
    // And still SQL after one PG Ch 1 attempt.
    const one = { ...older, ...recs(rated(PG1('Q1'), 'got_it', '2026-11-30T08:30:00Z')) };
    const after = buildTodaysTen(questions, one, state, NOW, P);
    expect(after.track).toBe('SQL');
    expect(after.items.every((q) => q.track === 'SQL')).toBe(true);
  });

  it('E5: a wrong on another track stays out of Today\'s 10 but stays in the full queue and weak spots', () => {
    const records = recs(rated(TS('C1'), 'missed', '2026-11-28T10:00:00Z'), rated(PG1('C1'), 'missed', '2026-11-29T10:00:00Z'));
    const plan = buildTodaysTen(questions, records, undefined, NOW, P);
    expect(plan.current).toBe('SQL');
    expect(keys(plan.items)).toEqual([PG1('C1'), PG1('C2'), PG1('Q1'), PG1('Q2'), PG1('Q3'), PG1('Q4'), PG1('Q5'), PG2('C1'), PG2('C2'), PG2('Q1')]);
    expect(keys(plan.items)).not.toContain(TS('C1'));
    expect(keys(buildPriorityQueue(questions, records, P, NOW))).toContain(TS('C1'));
    const weak = questions.filter((q) => records[q.key]?.rating === 'missed');
    expect(keys(weak)).toContain(TS('C1'));
  });

  it('E6: skip-ahead reviews can come in, unanswered skip-ahead questions wait for the frontier', () => {
    const records = recs(rated(TS('C1'), 'missed', '2026-11-30T08:00:00Z'));
    expect(frontierOf(P, records, 'DSA')!.leaf).toBe('Contains Duplicate');
    const plan = buildTodaysTen(questions, records, undefined, NOW, P);
    expect(plan.track).toBe('DSA');
    expect(plan.items[0].key).toBe(TS('C1'));
    expect(keys(plan.items.slice(1))).toEqual([CD('C1'), CD('C2'), CD('C3'), CD('F1'), CD('F2'), CD('F3'), CD('F4'), VA('C1'), VA('C2')]);
    expect(plan.items.filter((q) => q.topic.includes('Two Sum')).map((q) => q.id)).toEqual(['C1']);
    // A bank-partial further along that you never attempted stays out (Group Anagrams has bank "right" rows only; Car Fleet SP is bank partial).
    expect(keys(buildTrackQueue(P, records, 'DSA', NOW).review)).toEqual([TS('C1')]);
  });

  it('E7: a clear track falls through to the next trackOrder track with work; SQL wraps to DSA', () => {
    const at = '2026-11-30T08:00:00Z';
    const clearAll = (track: string) =>
      recs(...questions.filter((q) => q.track === track).map((q) => rated(q.key, 'got_it', at)));
    const sqlClear = clearAll('SQL');
    const plan = buildTodaysTen(questions, sqlClear, undefined, NOW, P);
    expect(plan.current).toBe('SQL');
    expect(plan.fellThrough).toBe(true);
    expect(plan.track).toBe('DSA');
    expect(plan.items[0].key).toBe(CD('C1'));

    const springClear = clearAll('Spring Boot');
    const s = buildTodaysTen(questions, springClear, undefined, NOW, P);
    expect(s.current).toBe('Spring Boot');
    expect(s.track).toBe('SQL');
    expect(s.items[0].key).toBe(PG1('C1'));

    const buggyClear = clearAll('Buggy');
    const b = buildTodaysTen(questions, buggyClear, undefined, NOW, P);
    expect(b.track).toBe('Spring Boot');
    expect(b.frontier!.leaf).toBe('Chapter 1 — Maven / pom');
    expect(b.items.every((q) => q.track === 'Spring Boot')).toBe(true);

    // Nothing anywhere: empty, no crash.
    const everything = recs(...questions.map((q) => rated(q.key, 'got_it', at)));
    expect(buildTodaysTen(questions, everything, undefined, NOW, P).items).toEqual([]);
  });

  it('never pads from another track when the current one has fewer than 10 left', () => {
    const at = '2026-11-30T08:00:00Z';
    const sql = questions.filter((q) => q.track === 'SQL');
    const records = recs(...sql.slice(0, sql.length - 3).map((q) => rated(q.key, 'got_it', at)));
    const plan = buildTodaysTen(questions, records, undefined, NOW, P);
    expect(plan.track).toBe('SQL');
    expect(plan.items).toHaveLength(3);
  });

  it('import: the current track comes from the imported attempts, not an older choice', () => {
    const chosen = choosePathTrack(emptyPathState(), 'SQL', new Date('2026-11-30T08:00:00Z'));
    const imported = recs(rated(CD('C1'), 'got_it', '2026-11-20T08:00:00Z'));
    expect(currentTrack(P, imported, chosen)).toBe('SQL');
    expect(currentTrack(P, imported, clearPathChoice(chosen))).toBe('DSA');
    const sqlImported = recs(rated(PG1('Q2'), 'missed', '2026-11-20T08:00:00Z'));
    expect(currentTrack(P, sqlImported, clearPathChoice(chosen))).toBe('SQL');
  });
});

describe('path key: hints only', () => {
  it('round-trips and ignores junk without touching bank progress', () => {
    let s: PathState = emptyPathState();
    s = markCardOpened(s, 'dsa-arrays-hashing', NOW);
    s = markFrameWalked(s, 'dsa-arrays-hashing', 0, 3);
    s = markFrameWalked(s, 'dsa-arrays-hashing', 2, 3);
    s = choosePathTrack(s, 'SQL', NOW);
    const back = parsePathState(JSON.stringify(s));
    expect(back).toEqual(s);
    expect(parsePathState('not json')).toEqual(emptyPathState());
    expect(parsePathState(JSON.stringify({ frames: { x: { walked: 'no' } } }))).toEqual(emptyPathState());
  });

  it('opening a card or walking frames never creates an attempt or unlocks an answer', () => {
    const records: Record<string, QuestionProgress> = {};
    let s = markCardOpened(emptyPathState(), 'dsa-arrays-hashing', NOW);
    s = markFrameWalked(s, 'dsa-arrays-hashing', 0, 3);
    expect(Object.keys(records)).toHaveLength(0);
    for (const q of P.byTrack.get('DSA')![0].questions) {
      expect(hasAttempted(records[q.key])).toBe(false);
      expect(canRevealAnswer(records[q.key])).toBe(false);
    }
    // And the path state has no field that the bank progress reads.
    expect(Object.keys(s).sort()).toEqual(['frames', 'opened', 'v']);
    expect(buildTodaysTen(questions, records, s, NOW, P).items[0].key).toBe(CD('C1'));
  });
});

import { leafSteps } from './steps';
import { freshSave } from '../arcade/state';

describe('Read → Practice → Answer hints', () => {
  const cd = P.byTrack.get('DSA')![0];
  const pg1 = P.byTrack.get('SQL')![0];

  it('a new user reads first; DSA practice is the Arcade problem, PostgreSQL practice is the picture', () => {
    const s = leafSteps(cd, {}, emptyPathState(), freshSave());
    expect(s.card?.id).toBe('dsa-arrays-hashing');
    expect(s.primary).toBe('read');
    expect(s.practiceKind).toBe('arcade');
    expect(s.arcade?.id).toBe('contains-duplicate');
    expect([s.read, s.practice, s.answer]).toEqual(['now', 'todo', 'todo']);
    const p = leafSteps(pg1, {}, emptyPathState(), freshSave());
    expect(p.practiceKind).toBe('walk');
    expect(p.card).toBeTruthy();
  });

  it('opening the card and walking every frame move the hint on, without touching bank records', () => {
    const records: Record<string, QuestionProgress> = {};
    let st = markCardOpened(emptyPathState(), pg1Card(), NOW);
    expect(leafSteps(pg1, records, st).primary).toBe('practice');
    st = markFrameWalked(st, pg1Card(), 0, 2);
    st = markFrameWalked(st, pg1Card(), 1, 2);
    const s = leafSteps(pg1, records, st);
    expect([s.read, s.practice, s.answer]).toEqual(['done', 'done', 'now']);
    expect(records).toEqual({});
  });

  it('a miss before reading makes Read the primary step again and marks Answer to redo', () => {
    const records = recs(rated(PG1('C1'), 'missed', '2026-11-29T10:00:00Z'));
    const s = leafSteps(pg1, records, emptyPathState());
    expect(s.primary).toBe('read');
    expect(s.missedBeforeRead).toBe(true);
    expect(s.answer).toBe('redo');
    const afterRead = leafSteps(pg1, records, markCardOpened(emptyPathState(), pg1Card(), new Date('2026-11-29T11:00:00Z')));
    expect(afterRead.read).toBe('done');
  });

  function pg1Card() {
    return leafSteps(pg1, {}, emptyPathState()).card!.id;
  }
});
