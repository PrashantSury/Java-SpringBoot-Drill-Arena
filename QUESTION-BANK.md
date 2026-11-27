# Question bank

Questions asked in chat or assigned as “answer in chat / letters only”, through **Day 36** (graded **27 Nov 2026, IST**).

Sources: `PrashantSury/java-switch-journey` `main`, and `PrashantSury/spring-boot-labs` `my-solutions` **Ch 1–3 + L1–L8** only. Labs Ch 4–41 and banking-app Tasks **1.2–1.8** were written into later TASKS files but have **not** been asked yet, so they are out.

Carry-over questions are listed once, at the day they were first asked. Later repeats are noted, not counted again. **No answers in this file.**

**Status:** ✅ answered right · 🔶 partial (or first try short, re-answer still open, or closed only after a correction where the record is mixed) · ❌ wrong · ⬜ not answered yet. `⬜` means no graded record — not a guess.

---

## Summary

| Track | ✅ | 🔶 | ❌ | ⬜ | Total |
|---|---:|---:|---:|---:|---:|
| 🧩 DSA | 5 | 1 | 0 | 44 | **50** |
| 🐞 Buggy | 3 | 2 | 0 | 12 | **17** |
| 🌱 Spring Boot | 13 | 5 | 1 | 41 | **60** |
| Other (SQL, retired) | 0 | 0 | 0 | 8 | **8** |
| **All** | **21** | **8** | **1** | **105** | **135** |

Not yet answered (`⬜`) by track: **DSA 44** · **Buggy 12** · **Spring Boot 41** · **SQL 8**.

---

## 🧩 DSA

### Arrays & Hashing — Contains Duplicate (first asked Day 26)

Interview follow-ups and checks were assigned in chat (also Day 27–28). All still `⬜`.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| F1 | Hash set or sort a copy: compare time, extra memory and the worst case for each. Which would you pick for 10 million ids on a 512 MB container, and why? | Day 26 | | ⬜ |
| F2 | Why is a `HashSet<Integer>` of 1 million ints far bigger than 4 MB? Name the two costs. | Day 26 | | ⬜ |
| F3 | Contains Duplicate II: return `true` only if equal values are at most `k` indices apart. What changes in your structure? | Day 26 | | ⬜ |
| F4 | In a payments system the “seen” set must survive restarts and be shared by 4 pods. What replaces the in-memory set (and what is the race)? | Day 26 | | ⬜ |
| C1 | Which line correctly detects the first repeat in one step? A. `if (seen.contains(x)) seen.add(x);` · B. `if (!seen.add(x)) return true;` · C. `seen.add(x); if (seen.size() > 1) return true;` · D. `if (seen.add(x)) return true;` | Day 26 | Day 27–28 | ⬜ |
| C2 | Sorting `nums.clone()` and then checking neighbours costs: A. O(n) time, O(1) extra space · B. O(n log n) time, O(n) extra space for the clone · C. O(n²) time, O(1) space · D. O(n log n) time, O(1) extra space | Day 26 | Day 27–28 | ⬜ |
| C3 | Why does `Arrays.stream(nums).distinct().count() != nums.length` lose in an interview, even though it is correct? A. It is O(n²) · B. It never stops early: it always reads the whole array and builds the whole distinct set · C. It fails on negative numbers · D. It modifies the input | Day 26 | Day 27–28 | ⬜ |

### Arrays & Hashing — Valid Anagram (first asked Day 28)

Assigned as chat follow-ups and “letters only” checks (also Day 29 pack). All still `⬜`.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| F1 | The input becomes any Unicode text (`"café"` vs `"éfac"`, emoji). What breaks in an `int[26]` solution, and what do you switch to? What about `char` vs code points? | Day 28 | | ⬜ |
| F2 | `int[26]` vs `HashMap<Character, Integer>` vs sort both: compare time, extra memory and constant factors. Which do you pick for 10 million short nicknames a day? | Day 28 | overlaps the Day 33 frequency-pack interview | ⬜ |
| F3 | Should `"Listen"` match `"silent"`? Where does normalisation (case, accents, spaces) belong in a banking service: in this method or before it, and why? | Day 28 | | ⬜ |
| F4 | Group Anagrams: what would you use as the **key** of the map? | Day 28 | idea reused in later Group Anagrams work; this prompt itself ungraded | ⬜ |
| C1 | Which pair is **not** an anagram? A. `listen` / `silent` · B. `aacc` / `ccaa` · C. `aacc` / `ccac` · D. `""` / `""` | Day 28 | Day 29 | ⬜ |
| C2 | One `int[26]` counter, `+1` for each letter of `s` and `-1` for each letter of `t`. When is the answer `true`? A. when the sum of all slots is 0 · B. when every slot is 0 · C. when no slot is negative · D. when slot `'a'` is 0 | Day 28 | Day 29 | ⬜ |
| C3 | Sorting both strings (as `char[]`) and comparing costs: A. O(n) time, O(1) space · B. O(n log n) time, O(n) space for the two arrays · C. O(n²) time · D. O(log n) time | Day 28 | Day 29 | ⬜ |

### Arrays & Hashing — Two Sum (first asked Day 29)

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| F1 | The input is already **sorted**. Which approach do you switch to and what does it save? (That is Two Sum II.) | Day 29 | | ⬜ |
| F2 | 50 million amounts don't fit in one JVM's heap as a `HashMap<Integer, Integer>`. Roughly how much memory per entry does a boxed map cost, and what would you do instead (primitive map, sort + two pointers on disk, partition by `amount % k`)? | Day 29 | | ⬜ |
| F3 | Return **all** pairs, not one, with duplicates allowed. What changes in what you store per value? | Day 29 | also the second half of the Day 33 put question | ⬜ |
| F4 | The amounts are `BigDecimal` rupees, not paise. What breaks in a hash lookup (`equals` vs `compareTo`, `2.0` vs `2.00`) and how do you normalise? | Day 29 | | ⬜ |
| C1 | `[3, 2, 4]`, target 6. A solution stores every value in the map **first**, then looks up `6 - x` for each `x`. What can go wrong? A. nothing · B. at `x = 3` it finds its own 3 and returns `[0, 0]` · C. it throws `NullPointerException` · D. it returns `[1, 2]` twice | Day 29 | | ⬜ |
| C2 | One pass with a `HashMap<Integer, Integer>` costs: A. O(n) time on average, O(n) extra space · B. O(n log n) time, O(1) space · C. O(n²) time, O(1) space · D. O(1) time | Day 29 | | ⬜ |
| C3 | `int need = target - x;` with `target = Integer.MIN_VALUE`, `x = Integer.MAX_VALUE` gives: A. an `ArithmeticException` · B. `1`, because the subtraction wraps around · C. `-4294967295` · D. `0` | Day 29 | | ⬜ |
| Q1 | You wrote `seen.put(nums[i], i)`. With `[1, 5, 1, 5]`, the second `1` overwrites index 0 with 2. Why does that never break **this** problem (how many valid pairs are there, and when do you check?), and in the “return **all** pairs” follow-up, what would you store per value instead? | Day 33 | carried Day 34–36 pending | ⬜ |

### Arrays & Hashing — Group Anagrams (first asked Day 33)

Day 33 numbered these Q2–Q4. From Day 34 they were Q1–Q3 of the daily table. Graded **27 Nov**.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | The key is the sum of character codes. For `["ac", "bb"]` the result is: A. two groups · B. one group `["ac","bb"]`, which is wrong · C. an exception · D. empty | Day 33 | Day 34–36 | ✅ |
| Q2 | Sorted-key approach, n words of length up to k. Time is: A. O(n) · B. O(n · k) · C. O(n · k log k) · D. O(n² · k) | Day 33 | Day 34–36 | ✅ |
| Q3 | `map.put(new int[]{1,2}, x); map.get(new int[]{1,2})` returns: A. `x` · B. `null`, because arrays use identity `equals`/`hashCode` · C. an exception · D. `x` only if both arrays are `final` | Day 33 | Day 34–36 | ✅ |
| F1 | Nicknames can be any Unicode (Hindi, uppercase, accents). Which key still works, and what do you normalise first? | Day 33 | | ⬜ |
| F2 | 200 million nicknames don't fit in one JVM's heap. How would you group them anyway? (The key becomes a partition / shuffle key.) | Day 33 | | ⬜ |
| F3 | You chose `HashMap<String, List<String>>`. What does it cost when it resizes, and when would you pass an initial capacity? | Day 33 | | ⬜ |
| F4 | Return groups in **first-appearance order**. What single change to your map choice gives you that? | Day 33 | | ⬜ |

### Arrays & Hashing — frequency counting pack (first asked Day 33)

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| P1 | `int[26]` vs `HashMap<Character,Integer>`: when does each win, and what changes for Unicode input? | Day 33 | carried Day 36 pending; overlaps Valid Anagram F2 | ⬜ |
| Q11 | Why does `"ab"` vs `"ba"` give the same `int[26]`, while `"ac"` vs `"bb"` give the same sum? Which one is a valid anagram key, and why? | Day 34 | Day 35–36 (listed in the Day06 block of the daily table) | ✅ |

### Stack — CarFleet (first asked Day 09)

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| F1 | Why can't you just use `double` for the arrival time? Give two inputs that break it. | Day 09 | related to the single-pair prompt | ⬜ |
| F2 | Can you drop the stack entirely? What is the space then? | Day 09 | | ⬜ |
| F3 | What changes if cars may pass each other? If a meeting exactly at the target must **not** merge? | Day 09 | | ⬜ |
| F4 | What if cars arrive as a stream, one at a time, in any order? What do you need to keep? | Day 09 | | ⬜ |
| F5 | How would you return the fleet sizes instead of the count? | Day 09 | | ⬜ |
| C1 | Two cars arrive at exactly the same time. How many fleets are they? (a) 1 · (b) 2 · (c) it depends on their speeds · (d) it depends on their positions | Day 09 | | ⬜ |
| C2 | Car X is behind car Y, and X would arrive earlier than Y if the road were empty. What happens? (a) X passes Y · (b) X catches Y and they arrive as one fleet at Y's pace · (c) X stops and waits at the target · (d) they count as two fleets | Day 09 | | ⬜ |
| C3 | Why is `(double) (target - position[i]) / speed[i]` risky for this problem? (a) it is slow · (b) two different exact times can look equal after rounding · (c) it throws on large values · (d) it is not allowed in Java | Day 09 | | ⬜ |
| SP | Two cars, the one behind is faster. When do they count as one fleet, and why is a plain `double` division of time unsafe? | Day 16 | Day 17; Day 33 lists this item 🟡; time/space comment reasons were accepted in chat 5–6 Nov, but this prompt is not recorded as fully closed | 🔶 |

### Stack — Daily Temperatures (first asked Day 15)

Pattern / time / space comment lines were later written on the file; these three chat follow-ups were not graded on their own.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| F1 | Why store indices, not temperatures, on the stack? | Day 15 | Day 16 | ⬜ |
| F2 | What happens on a strictly decreasing input? On a strictly increasing one? | Day 15 | Day 16 | ⬜ |
| F3 | In one sentence: where does the O(n) cost come from? | Day 15 | Day 16 | ⬜ |

### Stack — Generate Parentheses (first asked Day 25)

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| F1 | At a given moment, when can you add `(`? When can you add `)`? Say each rule as one condition. | Day 25 | | ⬜ |
| F2 | How many results for n = 4, and why can't the time be better than that count? | Day 25 | | ⬜ |
| F3 | Where is the “stack” in your solution? | Day 25 | | ⬜ |

### Stack — Score of Parentheses (first asked in `interview-answers.md`; tracked from Day 10)

Still listed pending on Day 36.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Why push a `0` before the loop starts? What would break without it? | ~Day 10 | carried through Day 36 | ⬜ |
| Q2 | Dry-run `"(()(()))"` and tell me what's on the stack right after index 5. | ~Day 10 | Day 36 | ⬜ |
| Q3 | There's an O(1)-space solution that counts depth and adds `1 << depth` at each `()`. How does it work, and what's its overflow risk here? | ~Day 10 | Day 36 | ⬜ |

### Stack — Remove K Adjacent Duplicates (count-stack O(n))

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| R1 | `RemoveKAdjacentDuplicates` keeps a stack of (character, count). A run can be popped many times. Why is the total still O(n)? (How many times can one character be pushed? How many times can one entry be popped? So what is the most work the whole loop can do?) | scored 3/5 on 29 Oct (Day 07/09) | re-asked Day 10–14; closed in chat **5 Nov** | ✅ |

---

## 🐞 Buggy

### Method (general, first asked Day 09)

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| C1 | A test fails. What is the best first step? (a) rewrite the method · (b) read the test name and its input, and decide which kind of input it represents · (c) delete the test · (d) add a `try/catch` | Day 09 | | ⬜ |
| C2 | A test is named “edge: …”. What does that tell you? (a) the test is optional · (b) the input sits at a boundary of what is valid or usual · (c) the test is expected to fail · (d) the test is slow | Day 09 | | ⬜ |
| C3 | Which fix is best in a buggy round? (a) the smallest change that fixes the failing tests without breaking the passing ones · (b) a full rewrite · (c) catching and ignoring the exception · (d) commenting out the failing tests | Day 09 | | ⬜ |

### Day04 Largest Rectangle (first asked Day 09)

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| F1 | How would you extend this to the largest rectangle of 1s in a binary matrix? | Day 09 | | ⬜ |
| F2 | What if the histogram is huge and arrives as a stream? | Day 09 | | ⬜ |
| F3 | Which inputs would you add to the suite to be more confident, and why those? | Day 09 | | ⬜ |
| C1 | For a chosen bar of height `h`, the widest rectangle of height `h` is limited on each side by: (a) the nearest bar that is shorter than `h` · (b) the nearest bar that is taller than `h` · (c) the first and last bar of the array · (d) the two tallest bars | Day 09 | | ⬜ |
| C2 | Which structure holds the bars that are still waiting for their right boundary? (a) a queue · (b) a stack whose bars are in increasing height · (c) a max-heap · (d) a hash map from height to index | Day 09 | | ⬜ |
| C3 | Why is the stack approach O(n) even though there is a loop inside a loop? (a) the inner loop runs at most 2 times · (b) every index is pushed once and popped at most once · (c) the array is sorted first · (d) it is actually O(n log n) | Day 09 | | ⬜ |
| W1 | Symptom table: group the failing tests on the original code by what the wrong answers share, then a blank hand trace on `[2, 1, 2]` (expected 3). | Day 14 | graded 7 Nov: table diagnosis right after feedback; trace still off in places | 🔶 |
| W2 | When you pop a bar, which index is its **left** limit and which is its **right** limit, and therefore why width is `i` when the stack is empty and `i - stack.peek() - 1` otherwise? Plus a 3-line ASCII of `[2, 1, 2]` marking the limits for the bar of height `1`. | Day 17 | first sentence wrong (15 Nov); closed **8/10** after correction the same evening (Day 24 late chat) | ✅ |

### Day05 Decode String (first asked Day 26)

Pattern checks in the Day 26 buggy-round spec. No chat grade on record.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| C1 | Why two stacks (or one stack of pairs) rather than one counter? A. To sort the groups · B. Each open bracket has its own repeat count **and** its own outer text, and both must come back in LIFO order · C. Because `StringBuilder` is not thread-safe · D. To use less memory | Day 26 | | ⬜ |
| C2 | An iterative version is preferred over recursion here mainly because: A. Recursion can't handle letters · B. Deep nesting (1 000+ levels) can overflow the thread stack, while a heap `Deque` grows as needed · C. Iteration is always faster · D. Recursion can't return a String | Day 26 | | ⬜ |
| C3 | Why check the size in `long` before calling `repeat`? A. `repeat` is slow · B. `length * times` can overflow `int` and turn negative, so the guard would pass and the bomb would still run · C. `long` is faster than `int` · D. Strings can't be longer than 1 000 000 | Day 26 | | ⬜ |

### Day06 First Unique Code (first asked Day 33)

Day 33 numbered these Q5–Q7. From Day 34 they were Q8–Q10 of the daily table. Graded **27 Nov**.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q8 | The method returns a **position in `codes`**. Positions in a string of length `n` run from `0` to ___. | Day 33 | Day 34–36 | ✅ |
| Q9 | So the last loop variable stands for ___ (and a better name for it is ___). | Day 33 | Day 34–36 | ✅ |
| Q10 | What happens at row 4 when `codes.length()` is 4, and on a 30-character string whose unique code sits at position 28? | Day 33 | Day 34–36 | 🔶 |

No formal chat questions were found on record for Day00, Day01 ArrayStack, Day02 RPN, or Day03 Next Greater (beyond the count-stack O(n) re-ask, which is listed under DSA).

---

## 🌱 Spring Boot

### Course-practice — Day 02 (HTTP mapping)

Re-answers for Q1 and Q3 are still open in `interview-answers.md`.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | What's the difference between `@PathVariable`, `@RequestParam` and `@RequestBody`? When would you use each? | Day 02 | re-answer carried from Day 06 onward | 🔶 first 5/10; re-answer still open |
| Q2 | `@RestController` vs `@Controller`: what does `@RestController` add? | Day 02 | | ✅ 7/10 |
| Q3 | Should PUT be idempotent? How is it different from PATCH, and what status codes would you return for create vs update vs delete? | Day 02 | re-answer still open | 🔶 first 5/10 |

### Course-practice — Day 03 (HTTP semantics)

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | What does idempotent mean? Is DELETE idempotent, and if a client deletes the same id twice, what status should the second call return? Does that break idempotency? | Day 03 | re-answer still open | 🔶 first 5/10 |
| Q2 | `ResponseEntity` vs `@ResponseStatus`: when would you use each, and why return a `Location` header with 201? | Day 03 | re-answer still open | 🔶 first 5/10 |
| Q3 | What happens when a required `@RequestParam` is missing? How do you make it optional, and what does `@Valid` on a plain `String` param do? | Day 03 | | ✅ 7/10 |

### Course-practice — Day 04 (request flow, DTOs, errors)

First attempt 15/30 (5 / 4 / 6). Re-answered **1 Nov**: 8 / 9 / 9 (26/30), set closed.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Walk me through how a JSON body becomes a validated `StudentRequest`. Which component does the conversion, which exception is thrown when a field fails validation, and what happens (exception and status) when the JSON itself is malformed? | Day 04 | re-asked Day 07–10; closed 1 Nov | ✅ |
| Q2 | Why use separate request and response DTOs instead of accepting and returning the `Student` entity? Give at least two concrete risks of exposing the entity. | Day 04 | re-asked; closed 1 Nov | ✅ |
| Q3 | What is `ProblemDetail`? For a duplicate email, why is 409 better than 400, and why isn't the `exists...` check alone enough to guarantee unique emails? | Day 04 | Day 07–09; closed 1 Nov | ✅ |

### Course-practice — Part B2 / catch-all (first asked Day 09–11)

Code for Drill 1 later went green (23/23, 5 Nov). The chat questions below were still listed unanswered through Day 36.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B2.1 | Walk me through what happens, step by step, when the body is `{"name":` and when it is valid JSON that fails `@Valid`. Which exception, at which step, which handler? | Day 09 | Day 10 | ⬜ |
| B2.2 | `ProblemDetail` or your own error envelope: when would you keep a custom envelope? | Day 09 | Day 10 | ⬜ |
| B2.3 | Why must you never copy `ex.getMessage()` of a JSON parse failure into the response? Where does the full cause go instead? | Day 09 | Day 10, 12, 27–32 | ⬜ |
| B2.4 | What is `type` for, and why is `about:blank` a weak choice for a public banking API? | Day 09 | Day 10 | ⬜ |
| B2.5 | 400 or 422 for a request that is well-formed but breaks a business rule? Defend one. | Day 09 | Day 10 | ⬜ |
| B2.6 | You add `@ExceptionHandler(Exception.class)`. What breaks, and how do you avoid it? | Day 10 | Day 12–32; restated Day 11 G1 and Day 13 as “which resolver runs first, yours or `DefaultHandlerExceptionResolver`, and why does a catch-all hide it?” | ⬜ |
| B2.S | In one sentence: why the catch-all hid Spring's own answers (405/415) in `course-practice`. | Day 11–14 | carried through Day 32 | ⬜ |
| D13.2 | Approach B or C for 30 framework exceptions? Say the trade-off. | Day 13 | | ⬜ |
| D13.3 | A client sends `GET /api/accounts/abc`. Which exception, which status, and what may the body say? | Day 13 | | ⬜ |
| G2 | What should a client of a banking API read after a genuine bug: the real cause, or a fixed generic sentence? Where does the real cause go then, and at which log level? | Day 11 | | ⬜ |
| G3 | Is the catch-all required today? If you keep it, what keeps 405 and 415 as they are, and how will you prove it with a test? | Day 11 | | ⬜ |
| T1 | For `malformedJsonReturnsProblemDetail`, which assertion would still pass if the handler leaked the parser message? | Day 11 | | ⬜ |
| KC1 | Which exception is thrown first for a request whose body is broken JSON? (a) `MethodArgumentNotValidException` · (b) `HttpMessageNotReadableException` · (c) `ConstraintViolationException` · (d) `HttpMediaTypeNotSupportedException` | Day 09 | Day 10 | ⬜ |
| KC2 | What is the media type of a `ProblemDetail` response? (a) `application/json` · (b) `application/problem+json` · (c) `text/plain` · (d) `application/error+json` | Day 09 | Day 10 | ⬜ |
| KC3 | What happens to a `415` if you add a catch-all `@ExceptionHandler(Exception.class)` and do nothing else? (a) nothing, Spring still returns 415 · (b) your catch-all handles it and returns your 500 · (c) the request hangs · (d) Spring returns 200 with an empty body | Day 10 | | ⬜ |
| KC4 | With no `@ExceptionHandler` at all, a `GET` on an unknown path answers: (a) 500 · (b) 404 · (c) 400 · (d) 200 with an empty body | Day 13 | | ⬜ |
| KC5 | With a catch-all on `Exception`, the same request answers: (a) 404, as before · (b) 500, because your handler matches first · (c) 400 · (d) the request never reaches the servlet | Day 13 | | ⬜ |

### Labs Chapter 1 — Maven / pom (first asked Day 15 / 22–24)

Interview graded **15 Nov, 7/10** (hints on parts 1–2; part 3 corrected). Scopes grid recall **16 Nov, 10/10**. WAR follow-up the same evening was wrong.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Who picks the version of `spring-boot-starter-webmvc` when you don't write one, and what happens to all your starters when you upgrade Spring Boot? | Day 15 | Day 22–24 | ✅ 7/10 set (with hints) |
| Q2 | What is the difference between Maven scopes `runtime` and `provided`? | Day 15 | Day 22–24 | ✅ after a classpath-grid correction |
| Grid | Say the scopes grid from memory: `compile` / `provided` / `runtime` / `test` × compile classpath / test classpath / packaged jar (12 cells). | Day 24 teach; recall Day 25 | | ✅ 10/10 (16 Nov, 9:05 PM IST) |
| WAR | A WAR is deployed to an external Tomcat, and the servlet API is left at `compile`. What happens? (MCQ A–D in chat.) | Day 25 | | ❌ answered C |

Letters-only checks in Ch 1 `TASKS.md` (who picks the version; H2 → `runtime`; WAR servlet API → `provided`) are the same ideas as Q1, Q2 and the WAR follow-up, so they are not counted again.

### Labs Chapter 2 — first Spring Boot app (first asked Day 26)

Task 6 interview (Q4) closed Chapter 2 on **21 Nov at 7/10** after two corrections. Q1–Q3 were assigned as extra practice and have no grade. The knowledge checks below also have no grade on record (the 7/10 covers only the three-part interview).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q4 | What does `@SpringBootApplication` switch on? Name the three annotations inside it and what each does. What happens if the controller class is in a package above the application class? Senior add-on: how would you see **why** an auto-configuration did or did not apply? | Day 27 | Day 28–30; graded 21 Nov | ✅ 7/10 after two corrections |
| Q1 | A client calls `GET /accounts/above?balance=10000` and gets 404, but `/accounts` works. Walk through how `RequestMappingHandlerMapping` matches the request and why `@GetMapping("/accounts/above?balance=N")` never matches. | Day 26 | in `interview-answers.md` as extra practice | ⬜ |
| Q2 | `@RequestParam(required = false) int page` and the client leaves `page` out: what does Spring do, which status does the client see, and why does the same line with `boolean` not fail? Give two correct fixes and their trade-offs. | Day 26 | | ⬜ |
| Q3 | A filter endpoint like `/accounts/above` grows to 6 optional filters. When would you bind them into one object (a record) instead of six `@RequestParam`s, and how does validation change? | Day 26 | | ⬜ |
| K26.1 | `@GetMapping("/accounts/above?balance=N")` is deployed. What happens to `GET /accounts/above?balance=10000`? A. Matches, `balance` is bound automatically · B. 404: the pattern is matched against the path only, and `?` is a one-character wildcard · C. 400: the query string is invalid · D. 500 at startup: `?` is illegal in a mapping | Day 26 | | ⬜ |
| K26.2 | `@GetMapping("/fee") int fee(int amount, boolean express)` with **no** annotations on the parameters, and the request is `GET /fee?express=true` (no `amount`). The client sees: A. 400 Bad Request, `amount` is missing · B. 200 with `10` · C. 500, because the unannotated `int` is treated as optional and `null` can't go into a primitive · D. 404 | Day 26 | | ⬜ |
| K26.3 | `GET /fee?amount=999&express=true` with the Task 5 rules returns: A. 18 · B. 20 · C. 10 · D. 19 | Day 26 | | ⬜ |
| K28.1 | `task6d` said “No qualifying bean of type `ServletWebServerFactory`”. Which of the three jobs was missing? A. configuration · B. auto-configuration · C. component scanning | Day 27 | Day 28–29 | ⬜ |
| K28.2 | `AccountController` lives in `ledgerly`, and you move `LedgerlyApplication` to `ledgerly.boot`. What happens? A. Nothing; Boot scans the whole classpath · B. The app starts, but `AccountController` is not a bean, so `/accounts` returns 404 · C. The app fails to compile | Day 28 | Day 29 (Day 27 wording was a slightly different three-job MCQ) | ⬜ |
| K28.3 | Which flag prints the auto-configuration condition report at startup? A. `--trace-beans` · B. `--debug` · C. `--verbose` | Day 28 | Day 29 | ⬜ |
| K25.1 | `GET /accounts` returns a `List<Account>`. What turns it into JSON, and what `Content-Type` does the client see? (A) your method builds the string · (B) Spring's message converter picks JSON from the return type · (C) the browser converts it · (D) `text/plain` | Day 25 | | ⬜ |
| K25.2 | `{number}` and the Java parameter are `number`. Rename one only: what happens, a compile error, a 400, a 404 or a 500? | Day 25 | | ⬜ |
| K25.3 | Why is `String` the right type for the masked number even though it is digits? | Day 25 | | ⬜ |
| CQ | In `GET /accounts/1000234567/masked?format=short`, which part does `@GetMapping` match, which part binds to `@PathVariable`, and which to `@RequestParam`? Then: why is a missing required param a 400 and not a 404? | Day 25 pack | | ⬜ |

Labs Ch 2 `TASKS.md` letters-only checks (missing required `balance` → 400; `int` path loses leading zeros; controller above the app class → 404) overlap Q4 / K25 / K26, so they are not counted again.

### Labs Chapter 3 — beans / singleton (first asked Day 29)

Q1 written **20 Nov, 5/10** — re-answer still open. Senior Q2/Q3, L1–L8 (same items as Day 33 S1–S8) and the Day 30 checks were assigned repeatedly (Days 30–33) and have no answers on record. L3 is the Q1 re-answer; L4 is Q2+Q3; those are not counted twice. L8 and Day 30 check 3 are the same idea; only L8 is counted.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Spring beans are singletons by default. What does that mean, is it the same as the singleton pattern, does it make a bean thread-safe, and what is the difference between `@Component` and `@Bean`? Re-answer owed: *why* `total += fee` races (where a field lives vs a local), then **two real fixes**; `@Component` vs `@Bean` with the **why**. | Day 29 | Days 30–33 (L3 / S3) | 🔶 5/10; re-answer open |
| Q2 | A singleton `TransferService` keeps a `private BigDecimal runningTotal` field that each request updates. Under load, totals drift. Explain why, and give two fixes with their trade-offs; one must survive **3 instances and a restart**. | Day 29 | Days 30–33 (L4 / S4) | ⬜ |
| Q3 | A singleton bean gets a prototype `Receipt` injected through its constructor. Does every transfer get a new receipt? If not, name two ways to get a fresh one per call. | Day 29 | Days 30–33 (L4 / S4) | ⬜ |
| L1 | Does Spring make a singleton bean's **fields** thread-safe? (yes / no) | Day 30 / labs root TASKS | Day 33 S1 | ⬜ |
| L2 | What does Spring give you per request for free? (method locals, request-scoped beans, `@Transactional` + the DB) | Day 30 / labs root TASKS | Day 33 S2 | ⬜ |
| L5 | Floor vs cap, plus how you decide: (a) “The fee is 1% but **at least** ₹10” → `Math.___(amount / 100, 10)` · (b) “cashback is 2% but **at most** ₹500” → `Math.___(amount * 2 / 100, 500)` · (c) one sentence: how do you decide which one before typing? | Day 30 | Day 32–33 S5 | ⬜ |
| L6 | Which change alone makes `A` (`private long total; void add(long f) { total += f; }`) correct inside **one** JVM? A. `volatile long total` · B. `AtomicLong` + `addAndGet` · C. `@Lazy` · D. make `add` `private` | Day 30 / Ch 3 TASKS | Day 33 S6 | ⬜ |
| L7 | Three instances behind a load balancer: which keeps **one** correct total? A. `synchronized add` · B. `AtomicLong` · C. one DB row updated with `total = total + ?` · D. `ThreadLocal<Long>` | Day 30 / Ch 3 TASKS | Day 33 S7 | ⬜ |
| L8 | A prototype bean injected into a singleton's constructor is created: A. once per call · B. once, when the singleton is built · C. once per request · D. never | Day 30 / Ch 3 TASKS | Day 33 S8; Day 30 check 3 | ⬜ |
| K30.1 | A singleton bean's method has `int fee = amount / 100;`. Two threads call it at once. Is `fee` shared? A. yes, singletons share everything · B. no, locals live on each thread's stack · C. only if `fee` is `static` · D. only under `@Transactional` | Day 30 | | ⬜ |
| K30.2 | Marking `private int count;` as `volatile` makes `count++` safe: A. yes · B. no, `volatile` gives visibility, not an atomic read-modify-write · C. only on one CPU · D. only in Java 21 | Day 30 | | ⬜ |
| WU | For beans `A` (shared `total += f`), `B` (final `Clock`, only read), `C` (fee computed in a local): does each race or is it safe, and why? | Day 30 / labs TASKS warm-up | Day 33 | ⬜ |

### Banking app — Task 1.1 auth tables (first asked Day 33)

Day 33 numbered these Q8–Q11. From Day 34 they were Q4–Q7. Graded **27 Nov**, all correct. Tasks 1.2–1.8 interview questions have not been assigned yet.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q4 | Why a unique index on `lower(username)`, and not an `existsByUsername` check in the service? (60 s out loud, or 3 lines) | Day 33 | Day 34–36 | ✅ |
| Q5 | Why not `UNIQUE (username)`? A. slower · B. `Teller01` and `teller01` would both get in · C. Postgres forbids it | Day 33 | Day 34–36 | ✅ |
| Q6 | Two requests register `teller01` at the same moment and both pass `existsByUsername`. What stops the second one? A. `@Transactional` · B. the unique index · C. nothing | Day 33 | Day 34–36 | ✅ |
| Q7 | V2 ran yesterday; today you need a new column. A. edit V2 · B. add V3 · C. `ddl-auto=update` | Day 33 | Day 34–36 | ✅ |

---

## Other (SQL, retired)

The SQL track was retired **31 Oct 2026**. Learn lessons 01–02 were completed as exercises (5/5 each). Formal questions in `archive/sql/day01-test.sql`–`day04.sql` had no answers file when the track stopped (`sql/day03-answers.md` was still missing; logs said “5 SQL unanswered”). All of the questions below stay `⬜`.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| 01.Q1 | For EVERY department (including ones with no employees), show `dept_name`, headcount and `avg_salary` (average of known salaries, rounded to 2 decimals). A department with no employees must show headcount 0. Sort by headcount descending, then `dept_name` ascending. Think about `COUNT(*)` vs `COUNT(column)` with a `LEFT JOIN`, and what `AVG` does with NULLs. | SQL day 01 | | ⬜ |
| 01.Q2 | List the highest-paid employee(s) in each department: `dept_name`, `emp_id`, name, salary. Keep ALL employees who tie for the top salary. Ignore employees with no department and ignore NULL salaries (a department where every salary is NULL should not appear). Sort by `dept_name`, then `emp_id`. | SQL day 01 | | ⬜ |
| 02.Q1 | For EVERY customer (including those with no orders), show `customer_id`, name, `order_count` (non-cancelled orders) and `total_spend` (sum of known amounts of non-cancelled orders). Customers with nothing to count must show `order_count` 0 and `total_spend` 0, never NULL. Sort by `total_spend` descending, then `customer_id` ascending. | SQL day 02 | | ⬜ |
| 02.Q2 | For each city, find the customer(s) with the highest `total_spend` (non-cancelled orders, known amounts only). If customers tie, return all of them. Ignore customers whose city is NULL and customers with `total_spend` 0. Show city, `customer_id`, name, `total_spend`, sorted by city, then `customer_id`. | SQL day 02 | | ⬜ |
| 03.Q1 | For EVERY branch, show the ACTIVE account(s) with the highest known balance. If accounts tie, return all of them. Ignore CLOSED accounts and NULL balances. A branch with no qualifying account must still appear exactly once, with NULL `account_id`, customer name and balance. Show `branch_id`, `branch_name`, `account_id`, name, balance, sorted by `branch_id`, then `account_id`. | SQL day 03 | carried Days 06–09 until retirement | ⬜ |
| 03.Q2 | For EVERY customer (including those with no accounts), show `customer_id`, name, `posted_count` (POSTED transactions across all their accounts, counting rows even if amount is NULL) and `net_flow` (known POSTED CREDIT minus known POSTED DEBIT). Customers with nothing to count must show `posted_count` 0 and `net_flow` 0, never NULL. Sort by `net_flow` descending, then `customer_id` ascending. | SQL day 03 | | ⬜ |
| 04.Q1 | For EVERY ACTIVE loan (including loans with no payments, or only failed ones), show `loan_id`, customer name, `loan_type`, principal, `success_count` (SUCCESS payments, counting a row even if amount is NULL), `total_repaid` (sum of known SUCCESS amounts) and `outstanding` (principal − `total_repaid`). Loans with nothing to count must show `success_count` 0 and `total_repaid` 0, never NULL, and `outstanding` must never be NULL either. Ignore payments with NULL `loan_id`. Sort by `outstanding` descending, then `loan_id` ascending. | SQL day 04 | | ⬜ |
| 04.Q2 | Collections team list: customers who have at least one ACTIVE loan but made NO SUCCESS payment in October 2026 (1 Oct to 31 Oct inclusive) on ANY of their ACTIVE loans. A payment on a CLOSED loan does not count; a payment with NULL `loan_id` belongs to nobody. Each customer appears once. Show `customer_id`, name, and city (`'UNKNOWN'` when city is NULL), sorted by `customer_id`. Bonus: write it twice, once with `NOT EXISTS` and once with `NOT IN`, and explain why the naive `NOT IN` version returns a different result. | SQL day 04 | | ⬜ |

---

## Not yet answered (`⬜`), by track

Counts only: **DSA 44** · **Buggy 12** · **Spring Boot 41** · **SQL 8**.

Highest-priority open items already on the daily backlog:

- 🧩 Two Sum put question (Day 33 Q1); Score of Parentheses Q1–Q3; CarFleet follow-ups (the single-pair prompt is 🔶, the rest ⬜); Daily Temperatures, Generate Parentheses, Contains Duplicate, Valid Anagram, and Group Anagrams follow-ups; frequency-pack `int[26]` vs `HashMap`
- 🐞 Day04 interview follow-ups and knowledge checks; Day05 Decode String checks; general buggy-method checks
- 🌱 Day 02 Q1 + Q3 and Day 03 Q1 + Q2 re-answers; B2 Q3, Q6 and the catch-all sentence (plus the rest of the B2 set); Ch 3 re-answer (Q1 parts 2–3, Q2, Q3, L1–L8, floor vs cap); Ch 2 extra practice Q1–Q3 and the Ch 2 knowledge checks
