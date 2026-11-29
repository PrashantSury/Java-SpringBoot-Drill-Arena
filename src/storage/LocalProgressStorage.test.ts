import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { KeyValueStore, LocalProgressStorage, STORAGE_KEY, exportUpdatedMarkdown, localDateString } from './LocalProgressStorage';
import { canRevealAnswer } from '../utils/gating';
import { parseQuestionBank, parseSidecarAnswers } from '../../scripts/parse-bank';

class MemoryStore implements KeyValueStore {
  data = new Map<string, string>();
  getItem(k: string) {
    return this.data.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.data.set(k, v);
  }
}

const KEY = 'DSA|Arrays & Hashing — Two Sum|F1';

describe('LocalProgressStorage: attempts unlock answers', () => {
  it('starts locked, unlocks on attempt, and stays unlocked after a reload', async () => {
    const store = new MemoryStore();
    const s1 = new LocalProgressStorage(store);
    expect(canRevealAnswer((await s1.load()).records[KEY])).toBe(false);

    const after = await s1.saveAttempt(KEY, 'two pointers from both ends');
    expect(canRevealAnswer(after.records[KEY])).toBe(true);
    expect(after.records[KEY].attempts).toBe(1);
    expect(after.records[KEY].rating).toBeUndefined();

    const reloaded = await new LocalProgressStorage(store).load();
    expect(canRevealAnswer(reloaded.records[KEY])).toBe(true);
    expect(reloaded.records[KEY].lastAnswer).toBe('two pointers from both ends');
  });

  it('rating after an attempt keeps the first attempt time and does not double-count', async () => {
    const store = new MemoryStore();
    let t = new Date('2026-11-28T09:00:00+05:30');
    const s = new LocalProgressStorage(store, () => t);
    const a = await s.saveAttempt(KEY, 'my answer');
    const firstAttempt = a.records[KEY].attemptedAt;
    t = new Date('2026-11-28T09:05:00+05:30');
    const r = await s.saveRating(KEY, 'shaky', 'my answer');
    expect(r.records[KEY].attemptedAt).toBe(firstAttempt);
    expect(r.records[KEY].attempts).toBe(1);
    expect(r.records[KEY].rating).toBe('shaky');
    expect(new Date(r.records[KEY].nextReviewAt!).getDate()).toBe(new Date('2026-12-01T09:05:00+05:30').getDate());
  });

  it('counts the streak by local calendar day', async () => {
    const store = new MemoryStore();
    let t = new Date(2026, 10, 27, 23, 30); // 27 Nov, 11:30 PM local
    const s = new LocalProgressStorage(store, () => t);
    expect((await s.saveAttempt(KEY, 'abc')).streakDays).toBe(1);
    t = new Date(2026, 10, 28, 0, 30); // 28 Nov, 12:30 AM local: the next day
    const st = await s.saveAttempt(KEY, 'abcd');
    expect(st.streakDays).toBe(2);
    expect(st.lastActiveDate).toBe(localDateString(t));
  });

  it('survives corrupt storage and rejects invalid imports', async () => {
    const store = new MemoryStore();
    store.setItem(STORAGE_KEY, '{not json');
    const s = new LocalProgressStorage(store);
    expect((await s.load()).records).toEqual({});
    await expect(s.importState('[]')).rejects.toThrow(/Invalid progress backup/);
    await expect(s.importState('nope')).rejects.toThrow(/not valid JSON/);
  });
});

describe('exportUpdatedMarkdown', () => {
  const root = path.resolve(__dirname, '../..');
  const md = fs.readFileSync(path.join(root, 'QUESTION-BANK.md'), 'utf-8');
  const concepts = JSON.parse(fs.readFileSync(path.join(root, 'config/concepts.json'), 'utf-8'));
  const sidecar = parseSidecarAnswers(path.join(root, 'questions/answers'));
  const { questions } = parseQuestionBank(md, concepts, sidecar);

  it('writes ratings back and the result still validates', async () => {
    const s = new LocalProgressStorage(new MemoryStore());
    await s.saveAttempt(KEY, 'attempt');
    await s.saveRating(KEY, 'got_it', 'attempt');
    // An attempt without a rating keeps the recorded status.
    await s.saveAttempt('DSA|Arrays & Hashing — Two Sum|F2', 'attempt only');
    const out = exportUpdatedMarkdown(md, questions, await s.load());

    const reparsed = parseQuestionBank(out, concepts, sidecar);
    const byKey = new Map(reparsed.questions.map((q) => [q.key, q]));
    expect(byKey.get(KEY)?.status).toBe('right');
    expect(byKey.get('DSA|Arrays & Hashing — Two Sum|F2')?.status).toBe('unanswered');
    expect(reparsed.countsByTrack.DSA.right).toBe(6);
    expect(out).toContain('**DSA 286**');
    // Buggy code snippets survive the round trip.
    expect(reparsed.questions.filter((q) => q.snippet).length).toBe(174);
    expect(out.split('```').length).toBe(md.split('```').length);
  });
});
