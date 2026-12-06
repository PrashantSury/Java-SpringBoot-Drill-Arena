# Java-SpringBoot-Drill-Arena

A spaced-repetition drill app for Java backend interviews: **DSA, buggy-code rounds, Spring Boot and PostgreSQL**. It's built from one Markdown file, `QUESTION-BANK.md` (905 questions), and every question has a model answer that **stays locked until you attempt it**.

**Live:** https://prashantsury.github.io/Java-SpringBoot-Drill-Arena/ (once GitHub Pages is enabled, see [Deploy](#deploy))

## How it works

1. **Attempt.** Write your answer (or pick an option for MCQs) and press **Submit attempt**. You need at least 3 characters, so an honest "no idea" is fine. An empty box isn't.
2. **Unlock.** The model answer appears on that question. For MCQs, the correct option is highlighted next to your pick. The unlock is saved, so the answer is there whenever you come back to that question.
3. **Rate yourself.** *Missed*, *Shaky* or *Got it* schedules the next review in 1, 3 or 7 days. Keys `1`, `2`, `3` also work.
4. **Try again** hides the answer again so you can re-answer from memory.

The drill order is wrong → due → partial → unanswered → right. **Today's 10** takes the top ten.

The home page **Coverage** section shows one card per track with a progress ring and chips for its groups: DSA by the 16 NeetCode patterns (Arrays & Hashing → Bit Manipulation) then problem, Buggy by the same patterns (after a short *Method* group) then code snippet, Spring Boot by lab chapter / course practice / bank project, and PostgreSQL by level (Beginner, Intermediate, Advanced, Backend integration) then chapter (a 32-chapter syllabus). Tap a chip to drill down with breadcrumbs to the questions, each with a lock while its answer is still gated.

Progress is stored in your browser's `localStorage`. You can export or import it as JSON, or download an updated `QUESTION-BANK.md` with your ratings applied and the summary counts recalculated.

## Run it

```bash
npm install
npm run dev        # parse the bank + start Vite
npm test           # parser, gating, storage and export tests
npm run build      # parse + typecheck + production build to dist/
npm run preview    # serve dist/ at http://localhost:4173/Java-SpringBoot-Drill-Arena/
```

Node 20+.

## Project layout

| Path | What |
|---|---|
| `QUESTION-BANK.md` | Questions, grouped by `## Track` and `### Topic`, one table row per question |
| `questions/answers/*.md` | Model answers, one `## Track\|Topic\|ID` block each ([format](questions/answers/README.md)) |
| `config/concepts.json` | Keywords that tag questions with cross-track concepts |
| `config/coverage.json` | Hierarchical coverage map (track → pattern/group → problem/topic). The build fails if any question is left out or a group is empty |
| `scripts/parse-bank.ts` | Validates the bank and the answers, then writes `src/data/questions.json` (generated, not committed) |
| `src/utils/gating.ts` | The rule that decides when an answer can be shown |
| `src/storage/` | `LocalProgressStorage` (browser) and `ApiProgressStorage` (future Spring Boot backend) |

## Add a question

1. Use **+ Add question** in the app. It builds the table row and an answer stub for you.
2. Paste the row under the right `###` topic in `QUESTION-BANK.md`, and add 1 to that track's row in `## Summary`.
3. Paste the answer stub into `questions/answers/<track>.md` and write the answer.
4. `npm test`, then commit and push.

**Code snippets.** A fenced code block placed under a `###` topic heading (before its table) is shown above every question in that topic. The Buggy track uses this: each topic is one Java snippet with a planted bug, and its questions ask you to find the bug, name an input that exposes it, and fix it. An unclosed fence fails the build.

## Deploy

**GitHub Pages:** the ready-made workflow is in [`docs/deploy.yml.example`](docs/deploy.yml.example). It runs the tests, builds with `BASE_PATH=/<repo>/` and deploys `dist/`. To turn it on:

1. Copy it to `.github/workflows/deploy.yml` and push. Pushing workflow files needs a token with the `workflow` scope, or you can add the file in the GitHub web UI.
2. In **Settings → Pages**, set *Source* to **GitHub Actions**.

**Vercel / Netlify / Cloudflare Pages:** build command `npm run build`, output `dist`, and set the env var `BASE_PATH=/`.

The app is an installable PWA: open it on your phone and choose *Add to Home Screen*.
