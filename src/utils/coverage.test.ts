import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseQuestionBank, parseSidecarAnswers } from '../../scripts/parse-bank';
import { Question } from '../types';
import {
  assignCoverage,
  buildCoverageTree,
  CoverageConfig,
  countStatuses,
} from './coverage';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const coverage = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'config/coverage.json'), 'utf-8')
) as CoverageConfig;

function loadBank() {
  const md = fs.readFileSync(path.join(ROOT, 'QUESTION-BANK.md'), 'utf-8');
  const concepts = JSON.parse(fs.readFileSync(path.join(ROOT, 'config/concepts.json'), 'utf-8'));
  const sidecar = parseSidecarAnswers(path.join(ROOT, 'questions/answers'));
  const { questions } = parseQuestionBank(md, concepts, sidecar, { coverage });
  if (questions.some((q) => !q.coverage)) throw new Error("coverage missing after assign");
  return questions as Question[];
}

describe('coverage mapping', () => {
  const questions = loadBank();
  const tree = buildCoverageTree(questions, coverage);

  it('places every question in exactly one leaf and leaves no group empty', () => {
    expect(questions).toHaveLength(1123);
    const keys = questions.map((q) => q.key);
    expect(new Set(keys).size).toBe(keys.length);

    const fromTree: string[] = [];
    const empty: string[] = [];
    for (const track of tree) {
      expect(track.groups.length).toBeGreaterThan(0);
      for (const group of track.groups) {
        if (group.leaves.length === 0) empty.push(group.id);
        for (const leaf of group.leaves) {
          if (leaf.questions.length === 0) empty.push(leaf.id);
          for (const q of leaf.questions) fromTree.push(q.key);
        }
      }
    }
    expect(empty).toEqual([]);
    expect(fromTree.sort()).toEqual([...keys].sort());

    const missingCoverage = questions.filter((q) => !q.coverage?.group || !q.coverage!.leaf).map((q) => q.key);
    expect(missingCoverage).toEqual([]);
  });

  const PATTERNS = [
    'Arrays & Hashing',
    'Two Pointers',
    'Sliding Window',
    'Stack',
    'Binary Search',
    'Linked List',
    'Trees',
    'Heap / Priority Queue',
    'Backtracking',
    'Tries',
    'Graphs',
    '1-D Dynamic Programming',
    '2-D Dynamic Programming',
    'Greedy',
    'Intervals',
    'Bit Manipulation',
  ];

  it('uses the intended hierarchy and labels', () => {
    const byTrack = Object.fromEntries(tree.map((t) => [t.id, t]));
    expect(tree.map((t) => t.label)).toEqual(['DSA', 'Buggy', 'Spring Boot', 'PostgreSQL']);
    expect(byTrack.DSA.groups.map((g) => g.label)).toEqual(PATTERNS);
    expect(byTrack.Buggy.groups.map((g) => g.label)).toEqual(['Method', ...PATTERNS]);
    expect(byTrack['Spring Boot'].groups.map((g) => g.label)).toEqual([
      'Lab Chapters',
      'Course Practice',
      'Bank Project',
    ]);
    expect(byTrack.SQL.topicOnly).toBe(false);
    expect(byTrack.SQL.label).toBe('PostgreSQL');
    expect(byTrack.SQL.groups.map((g) => g.label)).toEqual([
      'Beginner',
      'Intermediate',
      'Advanced',
      'Backend integration',
    ]);
    // Chapters stay in syllabus order (1..32), even though the 8 older practice problems come first in the bank.
    const pgLeaves = byTrack.SQL.groups.flatMap((g) => g.leaves.map((l) => l.label));
    expect(pgLeaves).toHaveLength(32);
    expect(pgLeaves.map((l) => Number(l.match(/^PG Ch (\d+) — /)?.[1]))).toEqual(
      Array.from({ length: 32 }, (_, i) => i + 1)
    );
    expect(byTrack.SQL.groups.map((g) => g.leaves.length)).toEqual([7, 8, 12, 5]);

    const count = (track: string, group?: string, leaf?: string) =>
      questions.filter(
        (q) =>
          q.track === track &&
          (!group || q.coverage!.group === group) &&
          (!leaf || q.coverage!.leaf === leaf)
      ).length;
    // Bank questions without the concept-card checks (those are covered in cards.test.ts).
    const countBase = (track: string, group?: string, leaf?: string) =>
      questions.filter(
        (q) =>
          q.track === track &&
          !q.topic.startsWith('Concept checks') &&
          (!group || q.coverage!.group === group) &&
          (!leaf || q.coverage!.leaf === leaf)
      ).length;

    expect(count('DSA')).toBe(293);
    expect(countBase('DSA')).toBe(259);
    expect(PATTERNS.map((p) => countBase('DSA', p))).toEqual([46, 13, 12, 31, 12, 17, 16, 12, 16, 8, 12, 16, 12, 12, 12, 12]);
    expect(count('Buggy')).toBe(225);
    expect(countBase('Buggy', 'Method')).toBe(3);
    expect(countBase('Buggy')).toBe(191);
    expect(PATTERNS.map((p) => countBase('Buggy', p))).toEqual([15, 12, 9, 23, 9, 12, 12, 9, 12, 9, 9, 12, 9, 12, 12, 12]);
    // The older buggy-round snippets keep their keys and now sit under their pattern.
    expect(count('Buggy', 'Stack', 'Day04 Largest Rectangle')).toBe(8);
    expect(count('Buggy', 'Stack', 'Day05 Decode String')).toBe(3);
    expect(count('Buggy', 'Arrays & Hashing', 'Day06 First Unique Code')).toBe(3);
    // Every new buggy question carries its Java snippet; problems sit one leaf per problem.
    const buggyNew = questions.filter((q) => q.track === 'Buggy' && !q.topic.startsWith('Concept checks') && q.firstAsked.includes('not asked yet'));
    expect(buggyNew).toHaveLength(174);
    expect(buggyNew.every((q) => q.snippet?.startsWith('```java'))).toBe(true);
    expect(byTrack.DSA.groups.find((g) => g.label === 'Stack')!.leaves.map((l) => l.label)).toContain(
      'Largest Rectangle in Histogram'
    );
    expect(count('Spring Boot')).toBe(365);
    expect(count('Spring Boot', 'Lab Chapters')).toBe(331);
    expect(countBase('Spring Boot', 'Lab Chapters')).toBe(249);
    expect(countBase('Spring Boot')).toBe(279);
    expect(countBase('Spring Boot', 'Course Practice')).toBe(26);
    expect(count('Spring Boot', 'Bank Project', 'Task 1.1 — Auth tables')).toBe(4);
    expect(byTrack['Spring Boot'].groups[0].leaves).toHaveLength(41);
    expect(byTrack.DSA.groups[0].leaves.map((l) => l.label)).toEqual([
      'Contains Duplicate',
      'Valid Anagram',
      'Two Sum',
      'Group Anagrams',
      'Frequency counting pack',
      'Top K Frequent Elements',
      'Product of Array Except Self',
      'Longest Consecutive Sequence',
      'Concept checks',
      'Concept checks · Big-O',
    ]);
    expect(byTrack['Spring Boot'].groups[0].leaves[0].label).toBe('Chapter 1 — Maven / pom');
    expect(byTrack['Spring Boot'].groups[0].leaves[9].label).toMatch(/^Chapter 10/);

    expect(count('SQL')).toBe(240);
    expect(countBase('SQL')).toBe(176);
    expect(countBase('SQL', 'Beginner')).toBe(39);
    expect(countBase('SQL', 'Intermediate')).toBe(46);
    expect(countBase('SQL', 'Advanced')).toBe(66);
    expect(countBase('SQL', 'Backend integration')).toBe(25);
    // The retired track's 8 practice problems keep their keys and sit inside the matching chapters.
    const leafOf = (id: string) => questions.find((q) => q.key === `SQL|General|${id}`)!.coverage!.leaf;
    expect(leafOf('04.Q1')).toBe('PG Ch 7 — NULL handling');
    expect(leafOf('02.Q1')).toBe('PG Ch 8 — Joins');
    expect(leafOf('01.Q1')).toBe('PG Ch 9 — Aggregation');
    expect(leafOf('04.Q2')).toBe('PG Ch 10 — Subqueries & EXISTS');
    expect(leafOf('03.Q2')).toBe('PG Ch 12 — CASE & conditional aggregation');
    expect(['01.Q2', '02.Q2', '03.Q1'].map(leafOf)).toEqual(Array(3).fill('PG Ch 16 — Window functions'));
    expect(countBase('SQL', 'Advanced', 'PG Ch 16 — Window functions')).toBe(8);
  });

  it('fails the build when a question is unmapped or a group is empty', () => {
    const sample = questions.slice(0, 3).map((q) => ({
      key: q.key,
      track: q.track,
      topic: q.topic,
      id: q.id,
    }));
    const emptyConfig: CoverageConfig = {
      ...coverage,
      rules: [],
      groupOrder: { DSA: ['Arrays & Hashing'] },
      trackOrder: ['DSA'],
    };
    expect(() => assignCoverage(sample, emptyConfig)).toThrow(/Unmapped coverage questions/);

    const orphanGroup: CoverageConfig = {
      ...coverage,
      groupOrder: { ...coverage.groupOrder, DSA: [...coverage.groupOrder.DSA, 'Not a pattern'] },
    };
    expect(() => assignCoverage(questions, orphanGroup)).toThrow(/Empty coverage groups/);
  });

  it('rolls status counts up from the questions', () => {
    const dsa = questions.filter((q) => q.track === 'DSA');
    const c = countStatuses(dsa);
    expect(c.total).toBe(293);
    expect(c.right + c.partial + c.wrong + c.unanswered).toBe(293);
    expect(c.answered).toBe(c.right + c.partial + c.wrong);
  });
});
