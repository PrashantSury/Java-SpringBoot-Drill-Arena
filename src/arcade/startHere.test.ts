import { describe, expect, it } from 'vitest';
import { arcadeForLeaf, arcadeStartHere, arcadeWarmUp } from './startHere';
import { PATTERNS } from './catalog';
import { freshSave } from './state';

describe('Arcade Start here and topic practice', () => {
  it('starts a fresh save at Contains duplicate, with the LIFO warm-up as the optional extra', () => {
    const s = freshSave();
    expect(arcadeStartHere(s)?.id).toBe('contains-duplicate');
    expect(arcadeWarmUp(s)?.id).toBe('lifo');
    expect(PATTERNS[0].id).toBe('stack');
  });

  it('moves on once Contains duplicate has a grade', () => {
    const s = { ...freshSave(), grades: { 'contains-duplicate:next': 'own' as const } };
    expect(arcadeStartHere(s)?.id).toBe('valid-anagram');
  });

  it('maps DSA leaves to their Arcade problem and skips coming-soon patterns', () => {
    expect(arcadeForLeaf('DSA', 'Arrays & Hashing', 'Contains Duplicate')?.id).toBe('contains-duplicate');
    expect(arcadeForLeaf('DSA', 'Arrays & Hashing', 'Two Sum')?.id).toBe('two-sum');
    expect(arcadeForLeaf('DSA', 'Arrays & Hashing', 'Concept checks')?.pattern).toBe('hashing');
    expect(arcadeForLeaf('DSA', 'Trees', 'Invert Binary Tree')?.id).toBe('invert-tree');
    expect(arcadeForLeaf('Buggy', 'Arrays & Hashing', 'Contains Duplicate')).toBeUndefined();
    expect(arcadeForLeaf('SQL', 'Beginner', 'PG Ch 1 — Setup & tools')).toBeUndefined();
  });

  it('never touches bank progress: the save has no bank fields', () => {
    const s = freshSave();
    arcadeStartHere(s);
    arcadeForLeaf('DSA', 'Arrays & Hashing', 'Contains Duplicate', s);
    expect(Object.keys(s)).not.toContain('records');
    expect(s).toEqual(freshSave());
  });
});
