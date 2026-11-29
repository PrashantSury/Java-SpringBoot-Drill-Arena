import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseQuestionBank, parseSidecarAnswers } from '../../scripts/parse-bank';
import type { Question } from '../types';
import type { CardIndexEntry, ConceptCard } from '../content/types';
import { buildCoverageTree, CoverageConfig } from './coverage';
import { CARD_INDEX, cardForConcept, cardForGroup, cardForLeaf, cardForQuestion, unattemptedForCard } from './cards';
import { canRevealAnswer } from './gating';
import { extractCorrectOption } from './options';
import { createHash } from 'node:crypto';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), 'utf-8');
const coverage = JSON.parse(read('config/coverage.json')) as CoverageConfig;
const concepts = JSON.parse(read('config/concepts.json')) as Record<string, string[]>;
const sidecar = parseSidecarAnswers(path.join(ROOT, 'questions/answers'));
const { questions } = parseQuestionBank(read('QUESTION-BANK.md'), concepts, sidecar, { coverage }) as unknown as {
  questions: Question[];
};
const byKey = new Map(questions.map((q) => [q.key, q]));
const tree = buildCoverageTree(questions, coverage);

const FILES = ['dsa', 'buggy', 'spring', 'sql', 'concept'] as const;
const cards: Record<string, ConceptCard> = {};
const fileOf: Record<string, string> = {};
for (const f of FILES) {
  const data = JSON.parse(read(`src/content/cards/${f}.json`)) as Record<string, ConceptCard>;
  for (const [id, c] of Object.entries(data)) {
    cards[id] = c;
    fileOf[id] = f;
  }
}
const allCards = Object.values(cards);
const isCheck = (q: { topic: string }) => q.topic.startsWith('Concept checks');

describe('concept cards: coverage of the app', () => {
  it('cardIndex matches the card files exactly', () => {
    expect(CARD_INDEX.map((e) => e.id).sort()).toEqual(Object.keys(cards).sort());
    for (const e of CARD_INDEX) {
      const c = cards[e.id];
      expect(fileOf[e.id]).toBe(e.file);
      expect([c.track, c.group, c.leaf ?? null, c.title]).toEqual([e.track, e.group, e.leaf ?? null, e.title]);
      expect(c.checkKeys).toEqual(e.checkKeys);
    }
  });

  it('has a card for every DSA pattern, Buggy group, Spring group and chapter, and PostgreSQL chapter', () => {
    const missing: string[] = [];
    for (const track of tree) {
      for (const group of track.groups) {
        if (track.id === 'DSA' || track.id === 'Buggy' || (track.id === 'Spring Boot' && group.label !== 'Lab Chapters')) {
          if (!cardForGroup(track.id, group.label)) missing.push(`${track.id} › ${group.label}`);
          continue;
        }
        for (const leaf of group.leaves) {
          const own = CARD_INDEX.find((e) => e.track === track.id && e.group === group.label && e.leaf === leaf.label);
          if (!own) missing.push(`${track.id} › ${group.label} › ${leaf.label}`);
        }
      }
    }
    expect(missing).toEqual([]);
    const count = (t: string) => CARD_INDEX.filter((e) => e.track === t).length;
    expect(count('DSA')).toBe(17); // 16 patterns + Time & Space concept card
    expect(count('Buggy')).toBe(17); // Method + 16 patterns
    expect(count('Spring Boot')).toBe(43); // 41 lab chapters + Course Practice + Bank Project
    expect(count('SQL')).toBe(32);
  });

  it('every question in the app can reach a card ("Read the idea" from Coverage and after a rating)', () => {
    const orphans = questions.filter((q) => !cardForQuestion(q as never)).map((q) => q.key);
    expect(orphans).toEqual([]);
  });

  it('has a card for every concept in concepts.json', () => {
    const missing = Object.keys(concepts).filter((c) => c !== 'General Fundamentals' && !cardForConcept(c));
    expect(missing).toEqual([]);
    for (const e of CARD_INDEX) for (const name of e.concepts) expect(Object.keys(concepts)).toContain(name);
  });
});

describe('concept cards: checks', () => {
  it('gives every card 2–3 checks that are real 4-option MCQs with a valid marked answer', () => {
    for (const c of allCards) {
      expect(c.checkKeys.length, c.id).toBeGreaterThanOrEqual(2);
      expect(c.checkKeys.length, c.id).toBeLessThanOrEqual(3);
      for (const key of c.checkKeys) {
        const q = byKey.get(key);
        expect(q, key).toBeTruthy();
        expect(isCheck(q!), key).toBe(true);
        expect(q!.track).toBe(c.track);
        expect(q!.options?.map((o) => o.label), key).toEqual(['A', 'B', 'C', 'D']);
        expect(q!.status).toBe('unanswered');
        const letter = extractCorrectOption(sidecar[key]?.answer);
        expect(letter, key).toMatch(/^[A-D]$/);
        expect(q!.coverage!.group).toBe(c.group);
      }
    }
  });

  it('every concept-check question belongs to exactly one card', () => {
    const owners = new Map<string, number>();
    for (const c of allCards) for (const k of c.checkKeys) owners.set(k, (owners.get(k) ?? 0) + 1);
    const checks = questions.filter(isCheck);
    expect(checks.length).toBe(owners.size);
    for (const q of checks) expect(owners.get(q.key), q.key).toBe(1);
  });

  it('never puts a check answer or its explanation inside card content', () => {
    for (const c of allCards) {
      const text = JSON.stringify(c).toLowerCase();
      for (const key of c.checkKeys) {
        const why = (sidecar[key]?.answer ?? '').replace(/^\*\*[A-D]\.\*\*\s*/, '').trim().toLowerCase();
        expect(why.length).toBeGreaterThan(10);
        expect(text.includes(JSON.stringify(why).slice(1, -1)), key).toBe(false);
      }
    }
  });
});

describe('concept cards: no answer leaks from the locked bank', () => {
  const lockedText = questions
    .filter((q) => !isCheck(q))
    .map((q) => [q.text, q.snippet ?? '', sidecar[q.key]?.answer ?? '', sidecar[q.key]?.explanation ?? ''].join('\n'))
    .join('\n')
    .toLowerCase();

  it('uses sample inputs that never appear in bank questions, snippets or answers', () => {
    const leaks: string[] = [];
    for (const c of allCards) {
      for (const s of c.samples) {
        const needle = s.toLowerCase();
        const re = /^[a-z0-9]+$/.test(needle) ? new RegExp(`\\b${needle}\\b`) : null;
        if (re ? re.test(lockedText) : lockedText.includes(needle)) leaks.push(`${c.id}: ${s}`);
      }
    }
    expect(leaks).toEqual([]);
  });

  it('never contains a bank MCQ marked answer phrase (3+ words)', () => {
    const norm = (s: string) => s.replace(/[`*]/g, '').replace(/\s+/g, ' ').trim().toLowerCase();
    const leaks: string[] = [];
    for (const q of questions) {
      if (isCheck(q) || !q.options) continue;
      const letter = extractCorrectOption(sidecar[q.key]?.answer);
      const opt = q.options.find((o) => o.label === letter);
      if (!opt) continue;
      const needle = norm(opt.text);
      // One- or two-word answers are just terms ("auto-configuration"); phrases are what would leak.
      if (needle.split(' ').length < 3 || needle.length < 12) continue;
      for (const c of allCards) {
        const sameFamily = c.track === q.track || (q.track === 'Buggy' && c.track === 'DSA');
        if (sameFamily && norm(JSON.stringify(c)).includes(needle)) leaks.push(`${c.id} ⊃ ${q.key}`);
      }
    }
    expect(leaks).toEqual([]);
  });

  it('keeps checks from repeating a bank question word for word', () => {
    const bankTexts = new Set(questions.filter((q) => !isCheck(q)).map((q) => q.text.toLowerCase()));
    for (const q of questions.filter(isCheck)) expect(bankTexts.has(q.text.toLowerCase()), q.key).toBe(false);
  });
});

describe('concept cards: gating', () => {
  it('reading a card never unlocks an answer: checks stay locked until attempted', () => {
    // Opening a card writes no progress, so its checks have no record: the answer stays hidden.
    expect(canRevealAnswer(undefined)).toBe(false);
    expect(canRevealAnswer({} as never)).toBe(false);
    const checks = questions.filter(isCheck) as (Question & { answer?: string })[];
    expect(checks).toHaveLength(CARD_INDEX.length * 2);
    for (const q of checks) {
      // Each check's answer lives only in the sidecar answers (lazy, gated), never in card content.
      expect(q.answer, q.key).toBeTruthy();
      expect(JSON.stringify(Object.values(cards)).includes(q.answer!.split('\n')[0]), q.key).toBe(false);
    }
    // The build strips answers from questions.json; check the same rule the build applies.
    const slim = questions.map(({ answer: _a, explanation: _e, ...rest }) => rest) as Question[];
    for (const q of slim.filter(isCheck)) expect((q as { answer?: string }).answer, q.key).toBeUndefined();
  });

  it('counts the unattempted bank questions a card explains, not its own checks', () => {
    const entry = cardForGroup('DSA', 'Sliding Window') as CardIndexEntry;
    const none = unattemptedForCard(entry, questions, () => false);
    const dsa = questions.filter((q) => q.track === 'DSA' && q.coverage?.group === 'Sliding Window' && !isCheck(q)).length;
    const buggy = questions.filter((q) => q.track === 'Buggy' && q.coverage?.group === 'Sliding Window' && !isCheck(q)).length;
    expect(none.byTrack).toEqual({ DSA: dsa, Buggy: buggy });
    expect(unattemptedForCard(entry, questions, () => true).total).toBe(0);

    const ch = cardForLeaf('SQL', 'Advanced', 'PG Ch 16 — Window functions')!;
    expect(ch.id).toBe('sql-ch16');
    expect(unattemptedForCard(ch, questions, () => false).total).toBe(8);
  });
});

describe('concept cards: pictures', () => {
  it('has 2–4 frames with valid tones and pointers', () => {
    for (const c of allCards) {
      expect(c.frames.length, c.id).toBeGreaterThanOrEqual(2);
      expect(c.frames.length, c.id).toBeLessThanOrEqual(4);
      expect(c.gotchas.length, c.id).toBeGreaterThan(0);
      for (const f of c.frames) {
        expect(f.blocks.length, `${c.id} ${f.title}`).toBeGreaterThan(0);
        for (const b of f.blocks) {
          const where = `${c.id} › ${f.title} › ${b.kind}`;
          if (b.kind === 'array') {
            if (b.tones) expect(b.tones.length, where).toBe(b.cells.length);
            for (const p of b.pointers ?? []) expect(p.i >= 0 && p.i < b.cells.length, where).toBe(true);
          }
          if (b.kind === 'stack' && b.tones) expect(b.tones.length, where).toBe(b.items.length);
          if (b.kind === 'tree' && b.tones) expect(b.tones.length, where).toBe(b.nodes.length);
          if (b.kind === 'table') {
            for (const r of b.rows) expect(r.length, where).toBe(b.cols.length);
            if (b.tones) expect(b.tones.length, where).toBe(b.rows.length);
          }
          if (b.kind === 'grid' && b.tones) {
            expect(b.tones.length, where).toBe(b.cells.length);
            b.tones.forEach((t, i) => expect(t.length, where).toBe(b.cells[i].length));
          }
          if (b.kind === 'graph') {
            const ids = new Set(b.nodes.map((n) => n.id));
            for (const [a, z] of b.edges) expect(ids.has(a) && ids.has(z), where).toBe(true);
          }
        }
      }
    }
  });
});

describe('concept cards: the existing bank is untouched', () => {
  const base = JSON.parse(read('scripts/fixtures/bank-1ca6641.json')) as {
    key: string;
    text: string;
    answer: string;
    group?: string;
    leaf?: string;
  }[];
  const h = (s?: string) => createHash('sha1').update(s ?? '').digest('hex').slice(0, 12);

  it('keeps all 905 questions from 1ca6641 with the same key, text, model answer and coverage place', () => {
    expect(base).toHaveLength(905);
    const changed: string[] = [];
    for (const b of base) {
      const q = byKey.get(b.key) as (Question & { answer?: string }) | undefined;
      if (!q) {
        changed.push(`missing ${b.key}`);
        continue;
      }
      if (h(q.text) !== b.text) changed.push(`text ${b.key}`);
      if (h(q.answer ?? '') !== b.answer) changed.push(`answer ${b.key}`);
      if (q.coverage?.group !== b.group || q.coverage?.leaf !== b.leaf) changed.push(`coverage ${b.key}`);
    }
    expect(changed).toEqual([]);
  });

  it('adds only concept-check questions, two per card', () => {
    const baseKeys = new Set(base.map((b) => b.key));
    const added = questions.filter((q) => !baseKeys.has(q.key));
    expect(added.every(isCheck)).toBe(true);
    expect(added).toHaveLength(CARD_INDEX.length * 2);
  });
});

describe('concept cards: known leak guards', () => {
  const text = (c: ConceptCard) => JSON.stringify(c);
  it('never uses the locked "abcabcbb" sample', () => {
    for (const c of allCards) expect(text(c).includes('abcabcbb'), c.id).toBe(false);
  });
  it('Sliding Window example is the flip-one-zero array, with correct window lengths', () => {
    const c = cards['dsa-sliding-window'];
    expect(c.samples).toContain('[1, 0, 1, 1, 0, 1, 1]');
    const notes = c.frames.map((f) => f.blocks.find((b) => b.kind === 'note') as { text: string } | undefined);
    const arrays = c.frames.map((f) => f.blocks.find((b) => b.kind === 'array') as { pointers: { i: number; label: string }[] });
    arrays.forEach((a, i) => {
      const L = a.pointers.find((p) => p.label === 'L')!.i;
      const R = a.pointers.find((p) => p.label === 'R')!.i;
      expect(notes[i]?.text).toContain(`**${R - L + 1}**`);
    });
  });
});
