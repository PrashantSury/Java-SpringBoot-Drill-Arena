# Model answers (sidecar files)

One file per track: `dsa.md`, `buggy.md`, `spring-boot.md`, `sql.md`. Every question in `QUESTION-BANK.md` has an entry here (905/905).

**The app keeps each answer hidden until you submit your own attempt on that question.** After that, it's shown on that question (in the drill and on the question page) every time you open it.

## Format

Use the exact question key `Track|Topic|ID` as an H2 heading. `### Answer` is required. `### Explanation` is optional and appears under "Why".

```markdown
## Spring Boot|Banking app — Task 1.1 auth tables|Q4
### Answer
`existsByUsername` then `save` is check-then-act, so two requests can both pass. A unique index on `lower(username)` is enforced atomically by the database.
### Explanation
Keep the service check only for a friendly message; map `DataIntegrityViolationException` to 409.
```

- The topic is the `###` heading in the bank, minus any trailing `(first asked …)`.
- Supported Markdown: paragraphs, `inline code`, **bold**, *italic*, lists, pipe tables, fenced code blocks.
- `npm run parse-bank` **fails** on a key that matches no question (a typo or a renamed topic) and on a duplicate key. `npm test` fails if any question has no answer.
