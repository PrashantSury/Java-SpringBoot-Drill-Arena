import { describe, expect, it } from 'vitest';
import { canRevealAnswer, hasAttempted, isValidAttempt } from './gating';
import { extractCorrectOption } from './options';
import { parseInline, parseMarkdown } from './markdown';

describe('answer gating', () => {
  it('needs a real attempt, not an empty box', () => {
    expect(isValidAttempt('')).toBe(false);
    expect(isValidAttempt('   \n ')).toBe(false);
    expect(isValidAttempt('ab')).toBe(false);
    expect(isValidAttempt('idk')).toBe(true);
    expect(isValidAttempt(undefined)).toBe(false);
  });

  it('keeps the answer locked until the question has been attempted', () => {
    expect(canRevealAnswer(undefined)).toBe(false);
    expect(canRevealAnswer({ key: 'k', attempts: 0, lastAnswer: '' })).toBe(false);
    expect(canRevealAnswer({ key: 'k', attempts: 1, lastAnswer: 'x', attemptedAt: '2026-11-28T00:00:00Z' })).toBe(true);
  });

  it('treats records from the old app (rating only) as attempted', () => {
    expect(hasAttempted({ key: 'k', attempts: 1, lastAnswer: '', rating: 'shaky' })).toBe(true);
  });
});

describe('MCQ correct option', () => {
  it('reads the letter at the start of a model answer', () => {
    expect(extractCorrectOption('**B.** `Set.add` returns false')).toBe('B');
    expect(extractCorrectOption('**(b)** Read the test name')).toBe('B');
    expect(extractCorrectOption('**(a) 1.** Equal arrival time')).toBe('A');
    expect(extractCorrectOption('**(b) `HttpMessageNotReadableException`.** The body')).toBe('B');
    expect(extractCorrectOption('Use two pointers')).toBeNull();
    expect(extractCorrectOption(undefined)).toBeNull();
  });
});

describe('markdown subset', () => {
  it('tokenises inline code and bold without HTML', () => {
    expect(parseInline('a `<b>` **c**')).toEqual([
      { type: 'text', value: 'a ' },
      { type: 'code', value: '<b>' },
      { type: 'text', value: ' ' },
      { type: 'strong', children: [{ type: 'text', value: 'c' }] },
    ]);
  });

  it('parses code fences, lists, tables and paragraphs', () => {
    const blocks = parseMarkdown(
      ['Intro **bold**.', '', '- one', '- two', '', '```sql', 'SELECT 1;', '```', '', '| a | b |', '|---|---|', '| `x \\| y` | 2 |'].join('\n')
    );
    expect(blocks.map((b) => b.type)).toEqual(['paragraph', 'list', 'code', 'table']);
    const code = blocks[2];
    expect(code.type === 'code' && code.value).toBe('SELECT 1;');
    const table = blocks[3];
    expect(table.type === 'table' && table.rows[0][0]).toEqual([{ type: 'code', value: 'x | y' }]);
  });

  it('never loops forever on a stray fence-like line', () => {
    expect(parseMarkdown('```sql extra words').length).toBe(1);
  });
});
