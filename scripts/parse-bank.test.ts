import { describe, it, expect } from 'vitest';
import {
  extractMcqOptions,
  parseStatusCell,
  parseQuestionBank,
} from './parse-bank';

const SAMPLE_CONCEPTS = {
  Hashing: ['hashset', 'hashmap'],
  Math: ['math.max', 'math.min'],
};

describe('parse-bank', () => {
  it('detects uppercase dot-separated MCQ options (A. ... · B. ...)', () => {
    const raw =
      'Which line detects a repeat? A. `if (x)` · B. `if (!seen.add(x)) return true;` · C. `seen.clear()` · D. `return false`';
    const { cleanText, options } = extractMcqOptions(raw);
    expect(cleanText).toBe('Which line detects a repeat?');
    expect(options).toHaveLength(4);
    expect(options?.[1]).toEqual({
      label: 'B',
      text: '`if (!seen.add(x)) return true;`',
    });
  });

  it('detects lowercase parenthesized MCQ options ((a) ... · (b) ...)', () => {
    const raw =
      'How many fleets are they? (a) 1 · (b) 2 · (c) depends on speed · (d) depends on position';
    const { cleanText, options } = extractMcqOptions(raw);
    expect(cleanText).toBe('How many fleets are they?');
    expect(options).toHaveLength(4);
    expect(options?.[0]).toEqual({ label: 'A', text: '1' });
  });

  it('does not treat Math.___(...) fill-in-the-blanks as MCQs', () => {
    const raw =
      'Floor vs cap: (a) "at least ₹10" -> `Math.___(amount / 100, 10)` · (b) "at most ₹500" -> `Math.___(amount * 2 / 100, 500)`';
    const { options } = extractMcqOptions(raw);
    expect(options).toBeNull();
  });

  it('parses scores and notes from status cells', () => {
    expect(parseStatusCell('🔶 first 5/10; re-answer still open')).toEqual({
      status: 'partial',
      statusNote: 'first 5/10; re-answer still open',
      score: '5/10',
    });
    expect(parseStatusCell('✅ 7/10')).toEqual({
      status: 'right',
      statusNote: '7/10',
      score: '7/10',
    });
    expect(parseStatusCell('⬜')).toEqual({
      status: 'unanswered',
      statusNote: '',
      score: null,
    });
  });

  it('fails validation on duplicate keys, unknown emojis, or summary mismatch', () => {
    const duplicateMd = `
## Summary
| Track | ✅ | 🔶 | ❌ | ⬜ | Total |
|---|---:|---:|---:|---:|---:|
| 🧩 DSA | 1 | 0 | 0 | 1 | **2** |

## 🧩 DSA
### Arrays
| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | First question | Day 1 | | ✅ |
| Q1 | Duplicate ID | Day 2 | | ⬜ |
`;
    expect(() => parseQuestionBank(duplicateMd, SAMPLE_CONCEPTS)).toThrow(/Duplicate question key/);

    const mismatchMd = `
## Summary
| Track | ✅ | 🔶 | ❌ | ⬜ | Total |
|---|---:|---:|---:|---:|---:|
| 🧩 DSA | 5 | 0 | 0 | 0 | **5** |

## 🧩 DSA
### Arrays
| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Only one row | Day 1 | | ✅ |
`;
    expect(() => parseQuestionBank(mismatchMd, SAMPLE_CONCEPTS)).toThrow(/Count mismatch/);
  });
});

import fs from 'node:fs';
import path from 'node:path';
import { parseSidecarAnswers, parseSidecarMarkdown, splitTableRow } from './parse-bank';

const ROOT = path.resolve(__dirname, '..');

const ONE_QUESTION_MD = `
## Summary
| Track | ✅ | 🔶 | ❌ | ⬜ | Total |
|---|---:|---:|---:|---:|---:|
| 🧩 DSA | 0 | 0 | 0 | 1 | **1** |

## 🧩 DSA
### Arrays (first asked Day 1)
| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Is \`a \\| b\` a bitwise OR? | Day 1 | | ⬜ |
`;

describe('table rows', () => {
  it('keeps escaped pipes inside a cell', () => {
    expect(splitTableRow('| Q1 | a \\| b | Day 1 | | ⬜ |')).toEqual(['Q1', 'a | b', 'Day 1', '', '⬜']);
  });

  it('parses a question whose text contains an escaped pipe', () => {
    const { questions } = parseQuestionBank(ONE_QUESTION_MD, SAMPLE_CONCEPTS);
    expect(questions).toHaveLength(1);
    expect(questions[0].text).toBe('Is `a | b` a bitwise OR?');
    expect(questions[0].key).toBe('DSA|Arrays|Q1');
  });
});

const SNIPPET_MD = `
## Summary
| Track | ✅ | 🔶 | ❌ | ⬜ | Total |
|---|---:|---:|---:|---:|---:|
| 🐞 Buggy | 0 | 0 | 0 | 3 | **3** |

## 🐞 Buggy
### Two Pointers — Palindrome

\`\`\`java
// a | b and ### stay inside the fence
while (l < r) {
\`\`\`

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | Find the bug | x | | ⬜ |
| B2 | Which input exposes it? | x | | ⬜ |

### Plain topic
| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | No snippet here | x | | ⬜ |
`;

describe('topic code snippets', () => {
  it('attaches a fenced block to every question in its topic, and only that topic', () => {
    const { questions } = parseQuestionBank(SNIPPET_MD, SAMPLE_CONCEPTS);
    expect(questions).toHaveLength(3);
    const snippet = '```java\n// a | b and ### stay inside the fence\nwhile (l < r) {\n```';
    expect(questions[0].snippet).toBe(snippet);
    expect(questions[1].snippet).toBe(snippet);
    expect(questions[2].snippet).toBeUndefined();
    expect(questions[2].topic).toBe('Plain topic');
  });

  it('fails on an unclosed code fence', () => {
    const broken = SNIPPET_MD.replace('while (l < r) {\n```', 'while (l < r) {');
    expect(() => parseQuestionBank(broken, SAMPLE_CONCEPTS)).toThrow(/Unclosed/);
  });
});

describe('sidecar answers', () => {
  it('splits answer and explanation, and ignores ## inside code fences', () => {
    const md = [
      '# preamble is ignored',
      '## DSA|Arrays|Q1',
      '### Answer',
      'Use **two pointers**.',
      '```text',
      '## not a heading',
      '```',
      '### Explanation',
      'Because the input is sorted.',
    ].join('\n');
    const map = parseSidecarMarkdown(md, 'dsa.md');
    expect(Object.keys(map)).toEqual(['DSA|Arrays|Q1']);
    expect(map['DSA|Arrays|Q1'].answer).toContain('## not a heading');
    expect(map['DSA|Arrays|Q1'].answer?.startsWith('Use **two pointers**.')).toBe(true);
    expect(map['DSA|Arrays|Q1'].explanation).toBe('Because the input is sorted.');
  });

  it('rejects the same key twice', () => {
    const md = '## DSA|Arrays|Q1\n### Answer\nA\n## DSA|Arrays|Q1\n### Answer\nB';
    expect(() => parseSidecarMarkdown(md)).toThrow(/Duplicate sidecar answer/);
  });

  it('attaches sidecar answers to questions and rejects unknown keys', () => {
    const ok = parseQuestionBank(ONE_QUESTION_MD, SAMPLE_CONCEPTS, {
      'DSA|Arrays|Q1': { answer: 'No, it is a logical OR on booleans too.' },
    });
    expect(ok.questions[0].answer).toBe('No, it is a logical OR on booleans too.');

    expect(() =>
      parseQuestionBank(ONE_QUESTION_MD, SAMPLE_CONCEPTS, { 'DSA|Arays|Q1': { answer: 'typo' } })
    ).toThrow(/unknown question keys/);
  });
});

describe('the real question bank', () => {
  const md = fs.readFileSync(path.join(ROOT, 'QUESTION-BANK.md'), 'utf-8');
  const concepts = JSON.parse(fs.readFileSync(path.join(ROOT, 'config/concepts.json'), 'utf-8'));
  const sidecar = parseSidecarAnswers(path.join(ROOT, 'questions/answers'));
  const { questions } = parseQuestionBank(md, concepts, sidecar);

  it('parses all 1123 questions', () => {
    expect(questions).toHaveLength(1123);
  });

  it('has a model answer for every question', () => {
    const missing = questions.filter((q) => !q.answer?.trim()).map((q) => q.key);
    expect(missing).toEqual([]);
  });
});
