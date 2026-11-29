# Question bank

Questions asked in chat or assigned as “answer in chat / letters only”, through **Day 36** (graded **27 Nov 2026, IST**).

Sources: `PrashantSury/java-switch-journey` `main`, and `PrashantSury/spring-boot-labs` `my-solutions` **Ch 1–3 + L1–L8** only. Labs **Ch 4–41** interview questions and letters-only checks (from each chapter's `TASKS.md` / `interview-answer.md`) are included as `⬜` **not asked yet**, one topic per chapter; items that repeat a question already in this bank are left out. Banking-app Tasks **1.2–1.8** have not been asked yet, so they are out. The **🧩 DSA** track (all 16 NeetCode patterns) and the **🐞 Buggy** pattern snippets were filled out on **29 Nov 2026** as `⬜` **not asked yet**. The **🐘 PostgreSQL** syllabus (Ch 1–32, beginner → backend integration) was added on **29 Nov 2026** as `⬜` **not asked yet**, one topic per chapter.

Carry-over questions are listed once, at the day they were first asked. Later repeats are noted, not counted again. **No answers in this file.**

**Status:** ✅ answered right · 🔶 partial (or first try short, re-answer still open, or closed only after a correction where the record is mixed) · ❌ wrong · ⬜ not answered yet. `⬜` means no graded record — not a guess.

---

## Summary

| Track | ✅ | 🔶 | ❌ | ⬜ | Total |
|---|---:|---:|---:|---:|---:|
| 🧩 DSA | 5 | 1 | 0 | 253 | **259** |
| 🐞 Buggy | 3 | 2 | 0 | 186 | **191** |
| 🌱 Spring Boot | 13 | 5 | 1 | 260 | **279** |
| 🐘 PostgreSQL | 0 | 0 | 0 | 176 | **176** |
| **All** | **21** | **8** | **1** | **875** | **905** |

Not yet answered (`⬜`) by track: **DSA 253** · **Buggy 186** · **Spring Boot 260** · **PostgreSQL 176**.

---

## 🧩 DSA

Organised by the 16 NeetCode patterns, in the usual learning order. Within a pattern, problems already asked in chat come first; the rest were added on **29 Nov 2026** as `⬜` **not asked yet** (4–6 questions per problem: pattern recognition, complexity, edge cases, and a small trace).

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

### Arrays & Hashing — Top K Frequent Elements

Pattern: **Arrays & Hashing** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Top K Frequent Elements: given `nums` and `k`, return the `k` most frequent values. Which two steps make up every good solution, and which data structures do you reach for? | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | Bucket sort for Top K: why can the bucket array have size `n + 1`, and what is the time complexity? A. Size k; O(n log n) · B. Size n + 1, because no value can appear more than n times; O(n) · C. Size of the largest value; O(max) · D. Size 26; O(1) | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | With a heap, why keep a min-heap of size k (ordered by frequency) instead of putting every value in a max-heap? Give the complexities of both. | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | `nums = [4, 4, 1, 2, 2, 2, 3]`, `k = 2`. What does Top K return, and what edge cases should your method handle? | NeetCode patterns (not asked yet) | | ⬜ |
| Q5 | In Java, what's wrong with the heap comparator `(a, b) -> count.get(a) - count.get(b)` in general, and what's the safe version? | NeetCode patterns (not asked yet) | | ⬜ |

### Arrays & Hashing — Product of Array Except Self

Pattern: **Arrays & Hashing** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Product of Array Except Self: return `out[i]` = product of all elements except `nums[i]`, in O(n) and without division. What is the idea? | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | What are the time and the extra space of the two-pass solution, if the output array doesn't count? | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | Why is "multiply everything, then divide by `nums[i]`" not acceptable even if division were allowed? Think about zeros. | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | Trace the two-pass algorithm on `[1, 2, 3, 4]`. What is the array after the left pass, and what is the final answer? | NeetCode patterns (not asked yet) | | ⬜ |
| Q5 | Which edge cases would you test, and when do you need `long` instead of `int`? | NeetCode patterns (not asked yet) | | ⬜ |

### Arrays & Hashing — Longest Consecutive Sequence

Pattern: **Arrays & Hashing** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Longest Consecutive Sequence: return the length of the longest run of consecutive integers in an unsorted array, in O(n). What is the trick? | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | There's a `while` loop inside the `for` loop. Why is the algorithm still O(n)? A. The inner loop runs at most twice · B. The inner walk only starts at sequence starts, so every value is stepped over at most once across all walks · C. The set is sorted · D. It is really O(n log n) | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | What does `[100, 4, 200, 1, 3, 2]` return? And `[0, 3, 7, 2, 5, 8, 4, 6, 0, 1]`? | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | Which edge cases matter, and what goes wrong at `Integer.MAX_VALUE` if you write `set.contains(x + 1)`? | NeetCode patterns (not asked yet) | | ⬜ |
| Q5 | Sorting first also solves it. Compare sorting with the set approach, and say when you'd pick sorting. | NeetCode patterns (not asked yet) | | ⬜ |

### Two Pointers — Valid Palindrome

Pattern: **Two Pointers** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Valid Palindrome: after lower-casing and keeping only letters and digits, does the string read the same both ways? Describe the O(1)-space two-pointer solution. | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | What are the time and space of the two-pointer version, and of "clean the string into a new `StringBuilder`, then reverse it and compare"? | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | What do these return: `"A man, a plan, a canal: Panama"`, `"race a car"`, `" "`, `"0P"`? | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | Should the loop condition be `left < right` or `left <= right`? Does it matter here, and where does the skipping loop need its own bounds check? | NeetCode patterns (not asked yet) | | ⬜ |

### Two Pointers — 3Sum

Pattern: **Two Pointers** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | 3Sum: find all unique triplets that sum to 0. Outline the O(n²) approach. | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | What are the time and space of sort + two pointers? A. O(n log n), O(1) · B. O(n²), O(1) extra besides the output (O(log n) for the sort) · C. O(n³), O(1) · D. O(n), O(n) | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | What does 3Sum return for `[-1, 0, 1, 2, -1, -4]`, and for `[0, 0, 0, 0]`? | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | Why not just put every triplet in a `HashSet<List<Integer>>` to remove duplicates? And which inputs test the duplicate skipping? | NeetCode patterns (not asked yet) | | ⬜ |
| Q5 | Two Sum used a hash map; 3Sum uses sorting + two pointers. Why does sorting fit 3Sum better? | NeetCode patterns (not asked yet) | | ⬜ |

### Two Pointers — Container With Most Water

Pattern: **Two Pointers** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Container With Most Water: pick two lines that hold the most water. Describe the two-pointer method and the rule for which pointer to move. | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | Why is it safe to discard the shorter line when you move past it? Give the one-sentence proof idea. | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | What does `[1, 8, 6, 2, 5, 4, 8, 3, 7]` return? And what are the time and space? | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | Which edge cases would you check, and can the area overflow `int`? | NeetCode patterns (not asked yet) | | ⬜ |

### Sliding Window — Best Time to Buy and Sell Stock

Pattern: **Sliding Window** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Best Time to Buy and Sell Stock (one buy, then one sell): describe the one-pass solution. | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | What does it return for `[7, 1, 5, 3, 6, 4]` and for `[7, 6, 4, 3, 1]`? | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | What are the time and space, and why is the brute force worse? A. O(n²) and O(1) for one pass · B. O(n) time and O(1) space for one pass; the brute force tries every pair, O(n²) · C. O(n log n) for both · D. O(n) for both | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | Which edge cases do you test? And what's wrong with initialising `minPrice = 0`? | NeetCode patterns (not asked yet) | | ⬜ |

### Sliding Window — Longest Substring Without Repeating Characters

Pattern: **Sliding Window** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Longest Substring Without Repeating Characters: describe the sliding window. What do you store, and when does the left edge move? | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | What do `"abcabcbb"`, `"bbbbb"`, `"pwwkew"` and `""` return? | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | With the last-index map, why must you write `left = Math.max(left, last[c] + 1)` and not just `left = last[c] + 1`? | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | What are the time and space? Why is an `int[128]` fine for ASCII but not for every Java string? | NeetCode patterns (not asked yet) | | ⬜ |

### Sliding Window — Minimum Window Substring

Pattern: **Sliding Window** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Minimum Window Substring: find the smallest window of `s` that contains every character of `t` (with multiplicity). Outline the algorithm. | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | What does `s = "ADOBECODEBANC"`, `t = "ABC"` return? And `s = "a"`, `t = "aa"`? | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | What is the time complexity, and why don't you rescan the whole window on every step? A. O(\|s\| × \|t\|) · B. O(\|s\| + \|t\|): each index of `s` enters and leaves the window at most once, and the `formed` counter answers "is it valid?" in O(1) · C. O(\|s\|²) · D. O(\|t\|) | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | Which edge cases would you test? | NeetCode patterns (not asked yet) | | ⬜ |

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

### Stack — Min Stack

Pattern: **Stack** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Min Stack: support `push`, `pop`, `top` and `getMin`, all in O(1). Give two designs. | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | In the "push to the min stack only when `x` is a new minimum" version, why must the condition be `x <= min` and not `x < min`? | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | Sequence: `push(-2)`, `push(0)`, `push(-3)`, `getMin()`, `pop()`, `top()`, `getMin()`. What do the three reads return? | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | What should `pop`, `top` and `getMin` do on an empty stack, and why is `Stack<Integer>` not the best Java choice? | NeetCode patterns (not asked yet) | | ⬜ |

### Stack — Evaluate Reverse Polish Notation

Pattern: **Stack** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Evaluate Reverse Polish Notation, e.g. `["2", "1", "+", "3", "*"]`: describe the algorithm and what it returns for that input. | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | For the tokens `["4", "13", "5", "/", "+"]`, what is the result, and why does the pop order matter? | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | What does Java's `/` do with `-7 / 2`, and does RPN evaluation need anything special for it? A. -4, floor division · B. -3, truncation toward zero, which matches the usual RPN problem statement · C. An exception · D. -3.5 | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | What are the time and space, and which invalid inputs should a robust version reject? | NeetCode patterns (not asked yet) | | ⬜ |

### Stack — Largest Rectangle in Histogram

Pattern: **Stack** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Largest Rectangle in Histogram: what are the time and space of the monotonic-stack solution, and of the brute force that expands from every bar? | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | What does the algorithm return for `[2, 1, 5, 6, 2, 3]`, and for `[2, 4]`? | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | Why do many solutions add a bar of height 0 at the end (iterate to `i == n` with height 0)? | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | Which inputs would you test, and where can `int` overflow? | NeetCode patterns (not asked yet) | | ⬜ |

### Binary Search — Search in Rotated Sorted Array

Pattern: **Binary Search** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Search in Rotated Sorted Array (distinct values, e.g. `[4,5,6,7,0,1,2]`): how do you still get O(log n)? | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | What does a search for 0 in `[4, 5, 6, 7, 0, 1, 2]` return, and a search for 3? | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | Why is the check `nums[lo] <= nums[mid]` and not `<`? A. Style only · B. When `lo == mid` (a range of 1–2 elements), the left half is the single element `nums[lo]`, which is sorted; with `<` you'd wrongly treat it as unsorted and search the wrong side · C. To handle duplicates · D. To avoid overflow | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | Which edge cases would you test, and what changes if duplicates are allowed (Search in Rotated Sorted Array II)? | NeetCode patterns (not asked yet) | | ⬜ |

### Binary Search — Koko Eating Bananas

Pattern: **Binary Search** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Koko Eating Bananas: find the minimum speed `k` so that she eats all piles within `h` hours. Why is this a binary search, and over what? | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | How do you compute `ceil(pile / k)` with integers, and why might the sum of hours need `long`? | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | `piles = [3, 6, 7, 11]`, `h = 8`. What is the answer? What are the time and space? | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | Write the loop shape for "smallest k that works" and say why `hi = mid` (not `mid - 1`) and the `lo < hi` condition fit together. | NeetCode patterns (not asked yet) | | ⬜ |

### Binary Search — Median of Two Sorted Arrays

Pattern: **Binary Search** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Median of Two Sorted Arrays in O(log(min(m, n))): what are you binary-searching for? | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | Why binary search over the **shorter** array, and how do you handle a cut at the very edge (`i == 0` or `i == m`)? | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | What is the median of `[1, 3]` and `[2]`, and of `[1, 2]` and `[3, 4]`? | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | The simple approach merges both arrays. Give its complexity, and name the edge cases the partition approach must survive. | NeetCode patterns (not asked yet) | | ⬜ |

### Linked List — Reverse Linked List

Pattern: **Linked List** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Reverse a singly linked list iteratively: write the loop and say what each of the three pointers is for. | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | What are the time and space of the iterative and the recursive versions? A. Both O(n) time and O(1) space · B. Both O(n) time; iterative O(1) space, recursive O(n) call stack · C. Recursive O(log n) · D. Iterative O(n²) | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | Write the recursive version and explain the line `head.next.next = head`. | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | What should the method return for an empty list and a one-node list, and which test catches "forgot to save `next`"? | NeetCode patterns (not asked yet) | | ⬜ |

### Linked List — Merge Two Sorted Lists

Pattern: **Linked List** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Merge Two Sorted Lists: why does a dummy head node make the code simpler? | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | What are the time and space of the iterative merge, and of the recursive one? | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | Merge `1→2→4` and `1→3→4`. What is the result, and does it matter which `1` goes first? | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | Which edge cases would you test? | NeetCode patterns (not asked yet) | | ⬜ |

### Linked List — LRU Cache

Pattern: **Linked List** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Design an LRU Cache with O(1) `get` and `put`. Which two structures, and what does each give you? | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | Why do implementations use dummy head and tail nodes, and why must each node store its key? | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | Capacity 2: `put(1,1)`, `put(2,2)`, `get(1)`, `put(3,3)`, `get(2)`, `put(4,4)`, `get(1)`, `get(3)`, `get(4)`. What do the five `get` calls return? | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | In Java, how can `LinkedHashMap` give you an LRU cache in a few lines, and what's the catch for a cache shared between threads? | NeetCode patterns (not asked yet) | | ⬜ |
| Q5 | Which edge cases would you test in your own LRU implementation? | NeetCode patterns (not asked yet) | | ⬜ |

### Linked List — Reorder List

Pattern: **Linked List** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Reorder List: turn `L0→L1→…→Ln` into `L0→Ln→L1→Ln-1→…` in place. Which three steps? | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | What does `1→2→3→4→5` become, and `1→2→3→4`? | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | What goes wrong if you forget to cut the first half (`slow.next = null`) before reversing the second half? | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | Which inputs would you test, and why is an O(n)-space solution (copy into an `ArrayList`, then relink with two indices) still worth mentioning? | NeetCode patterns (not asked yet) | | ⬜ |

### Trees — Maximum Depth of Binary Tree

Pattern: **Trees** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Maximum Depth of Binary Tree: give the recursive solution and its base case. | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | What are the time and space of the recursive DFS? A. O(n) time, O(1) space · B. O(n) time, O(h) space for the call stack, where h is the height: O(log n) if balanced, O(n) if skewed · C. O(log n) time · D. O(n²) time | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | Tree `[3, 9, 20, null, null, 15, 7]` (level order): what's the max depth? And for a root with only a left chain of 4 nodes? | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | How would you compute the **minimum** depth, and what's the classic bug when you copy the max-depth code? | NeetCode patterns (not asked yet) | | ⬜ |

### Trees — Validate Binary Search Tree

Pattern: **Trees** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Validate BST: why is checking `node.left.val < node.val < node.right.val` at every node not enough? Give a counterexample. | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | Describe the correct recursive check with bounds, and what to use for the initial bounds in Java. | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | An in-order traversal also validates a BST. Why, and what are the time and space? | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | Is a tree with duplicate values `[2, 2, 2]` a valid BST in LeetCode 98, and which other edge cases would you test? | NeetCode patterns (not asked yet) | | ⬜ |

### Trees — Binary Tree Level Order Traversal

Pattern: **Trees** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Level order traversal: return a list of levels. How do you know where one level ends when using a queue? | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | What does `[3, 9, 20, null, null, 15, 7]` return? What are the time and space? | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | Which Java queue would you use, and why does `ArrayDeque` throw if you're careless with children? | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | How would you change the code for zigzag order, or for the right side view? | NeetCode patterns (not asked yet) | | ⬜ |

### Trees — Lowest Common Ancestor

Pattern: **Trees** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Lowest Common Ancestor in a **binary search tree**: how do you find it in O(h) without visiting the whole tree? | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | LCA in a general **binary tree** (no ordering): give the recursive idea. | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | BST `[6, 2, 8, 0, 4, 7, 9, null, null, 3, 5]`: what is LCA(2, 8)? And LCA(2, 4)? | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | The general-tree recursion assumes both nodes exist. What does it return if only `p` is in the tree, and how would you handle that? | NeetCode patterns (not asked yet) | | ⬜ |

### Heap / Priority Queue — Kth Largest Element

Pattern: **Heap / Priority Queue** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Kth Largest Element in an Array: describe the min-heap solution and its complexity. | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | What is the 2nd largest in `[3, 2, 1, 5, 6, 4]`, and the 4th largest in `[3, 2, 3, 1, 2, 4, 5, 5, 6]`? | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | Quickselect solves it in average O(n). What is its worst case, and how do you make that unlikely? A. O(n log n); sort first · B. O(n²) with consistently bad pivots; pick a random pivot (or shuffle first) · C. O(n); nothing to do · D. O(k²) | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | How do you create a max-heap in Java, and why is `new PriorityQueue<>((a, b) -> b - a)` risky? | NeetCode patterns (not asked yet) | | ⬜ |

### Heap / Priority Queue — K Closest Points to Origin

Pattern: **Heap / Priority Queue** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | K Closest Points to Origin: which heap and comparator, and why compare squared distances? | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | `points = [[1, 3], [-2, 2]]`, `k = 1`. What's the answer? And for `[[3, 3], [5, -1], [-2, 4]]`, `k = 2`? | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | When can `x*x + y*y` overflow `int`, and what should the comparator look like? | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | Besides the heap, name another approach and when it's better. | NeetCode patterns (not asked yet) | | ⬜ |

### Heap / Priority Queue — Task Scheduler

Pattern: **Heap / Priority Queue** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Task Scheduler: tasks labelled A–Z, the same task needs a cooldown of `n` between runs. What's the minimum number of intervals? Give the formula idea. | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | `tasks = [A, A, A, B, B, B]`, `n = 2`. What's the answer? And with `n = 0`? | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | Describe the heap + queue simulation, and when you'd prefer it to the formula. | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | Why is the final `max(tasks.length, ...)` needed? Give an input where the formula alone is too small. | NeetCode patterns (not asked yet) | | ⬜ |

### Backtracking — Subsets

Pattern: **Backtracking** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Subsets (all subsets of distinct numbers): describe the backtracking template. | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | How many subsets does `[1, 2, 3]` have, and what are the time and space? A. 6; O(n²) · B. 8 = 2ⁿ; O(n × 2ⁿ) time to build them, O(n) recursion depth · C. 9; O(n!) · D. 3; O(n) | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | Give an iterative or bitmask alternative, and the limit where it stops being practical in Java. | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | Subsets II has duplicates, e.g. `[1, 2, 2]`. What changes, and what is the answer? | NeetCode patterns (not asked yet) | | ⬜ |

### Backtracking — Permutations

Pattern: **Backtracking** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Permutations of distinct numbers: how does the backtracking differ from Subsets? | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | How many permutations does `[1, 2, 3]` have, and what is the time complexity? A. 6 = n!; O(n × n!) · B. 8; O(2ⁿ) · C. 9; O(n²) · D. 3; O(n) | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | Permutations II (with duplicates, e.g. `[1, 1, 2]`): what is the standard skip rule, and the result? | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | What does `result.add(path)` (without `new ArrayList<>(path)`) produce, and why? | NeetCode patterns (not asked yet) | | ⬜ |

### Backtracking — Combination Sum

Pattern: **Backtracking** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Combination Sum: candidates (distinct, positive) can be reused any number of times; find all combinations that sum to `target`. What changes in the template? | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | `candidates = [2, 3, 6, 7]`, `target = 7`. What's returned? And for `[2]`, `target = 1`? | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | What's the difference in Combination Sum II (each candidate used once, the input may contain duplicates)? | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | Why does the problem say all candidates are positive? What breaks with 0 or negative numbers? | NeetCode patterns (not asked yet) | | ⬜ |

### Backtracking — N-Queens

Pattern: **Backtracking** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | N-Queens: place n queens so none attack each other. How do you check "is this square safe?" in O(1)? | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | How many solutions are there for n = 4, n = 1 and n = 2 (or 3)? | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | With `boolean[] diag` indexed by `r - c`, what goes wrong, and what is the fix? | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | What is the time complexity of the backtracking, roughly, and why is it far better than trying every placement? | NeetCode patterns (not asked yet) | | ⬜ |

### Tries — Implement Trie

Pattern: **Tries** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Implement a Trie with `insert`, `search` and `startsWith`. What does each node hold, and why is there an `isEnd` flag? | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | After `insert("apple")`: what do `search("apple")`, `search("app")` and `startsWith("app")` return? Then `insert("app")` and `search("app")`? | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | What are the time and space of the trie operations? | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | With `children = new TrieNode[26]` and index `c - 'a'`, which inputs break it, and how do you guard? | NeetCode patterns (not asked yet) | | ⬜ |

### Tries — Word Search II

Pattern: **Tries** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Word Search II: find every word from a list that can be traced on a letter grid. Why build a trie of the words instead of running Word Search once per word? | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | During the DFS, how do you avoid reusing a cell in the same word, and how do you avoid reporting a word twice? | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | `board = [[o,a,a,n],[e,t,a,e],[i,h,k,r],[i,f,l,v]]`, `words = [oath, pea, eat, rain]`. What's returned? | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | Name one optimisation that matters on large inputs, and the rough complexity. | NeetCode patterns (not asked yet) | | ⬜ |

### Graphs — Number of Islands

Pattern: **Graphs** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Number of Islands on a grid of '1' (land) and '0' (water): describe the DFS/BFS solution. | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | What are the time and space? A. O(R × C) time; O(R × C) worst case for the recursion stack or queue · B. O(R + C) · C. O((R × C)²) · D. O(1) space | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | How many islands does this grid have: `[[1,1,0,0,0],[1,1,0,0,0],[0,0,1,0,0],[0,0,0,1,1]]`? Do diagonal cells connect? | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | Which edge cases would you test, and when would you choose Union-Find instead? | NeetCode patterns (not asked yet) | | ⬜ |

### Graphs — Clone Graph

Pattern: **Graphs** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Clone Graph: deep-copy a connected undirected graph given one node. What extra structure do you need, and why? | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | Sketch the DFS version. | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | What happens if you put the copy into the map only **after** cloning its neighbours? | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | What are the time and space, and which edge cases matter? | NeetCode patterns (not asked yet) | | ⬜ |

### Graphs — Course Schedule

Pattern: **Graphs** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Course Schedule: given prerequisite pairs, can all courses be finished? What graph question is this really? | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | Describe Kahn's algorithm and how it answers the question. | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | `numCourses = 2`: what about prerequisites `[[1, 0]]`, and `[[1, 0], [0, 1]]`? | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | In the DFS version, why do you need three states (unvisited / visiting / done) instead of a plain `visited` boolean? | NeetCode patterns (not asked yet) | | ⬜ |

### 1-D Dynamic Programming — Climbing Stairs

Pattern: **1-D Dynamic Programming** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Climbing Stairs (1 or 2 steps at a time): what is the recurrence and the base cases? | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | What does it return for n = 1, 2, 3, 5? | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | Naive recursion vs memo vs two variables: give the time and space of each. A. All O(n) · B. Naive O(2ⁿ) time, O(n) stack; memo O(n) time and space; two variables O(n) time, O(1) space · C. Naive O(n²) · D. Memo O(log n) | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | For which n does an `int` result overflow, and what would you return instead? | NeetCode patterns (not asked yet) | | ⬜ |

### 1-D Dynamic Programming — House Robber

Pattern: **1-D Dynamic Programming** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | House Robber: you can't rob two adjacent houses. Give the recurrence. | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | What does it return for `[1, 2, 3, 1]` and for `[2, 7, 9, 3, 1]`? | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | Why is "take every other house, odd or even indices, whichever is bigger" wrong? Give a counterexample. | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | Which edge cases would you test, and what changes in House Robber II, where the houses are in a circle? | NeetCode patterns (not asked yet) | | ⬜ |

### 1-D Dynamic Programming — Coin Change

Pattern: **1-D Dynamic Programming** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Coin Change: the fewest coins that make `amount` (unlimited coins of each kind). Define `dp`, the base case and the transition. | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | What does it return for `coins = [1, 2, 5]`, `amount = 11`; `coins = [2]`, `amount = 3`; and `amount = 0`? | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | Why is `amount + 1` a safer "impossible" value than `Integer.MAX_VALUE`? | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | Why does greedy (always take the biggest coin first) fail? And what are the DP's time and space? | NeetCode patterns (not asked yet) | | ⬜ |

### 1-D Dynamic Programming — Longest Increasing Subsequence

Pattern: **1-D Dynamic Programming** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Longest Increasing Subsequence: give the O(n²) DP. | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | What does LIS return for `[10, 9, 2, 5, 3, 7, 101, 18]` and for `[7, 7, 7, 7]`? | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | Explain the O(n log n) "patience" method, and what the `tails` array does and doesn't contain. | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | Why is the answer `max(dp)` and not `dp[n - 1]`? Give an input where `dp[n - 1]` is wrong. | NeetCode patterns (not asked yet) | | ⬜ |

### 2-D Dynamic Programming — Unique Paths

Pattern: **2-D Dynamic Programming** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Unique Paths: a robot moves only right or down on an m × n grid. Give the DP and its base cases. | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | What does it return for m = 3, n = 7, and for m = 3, n = 2? What is the closed form? | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | How do you cut the space from O(m × n) to O(n)? | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | Unique Paths II adds obstacles. How do the base cases change, and which test catches the classic bug? | NeetCode patterns (not asked yet) | | ⬜ |

### 2-D Dynamic Programming — Longest Common Subsequence

Pattern: **2-D Dynamic Programming** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Longest Common Subsequence of `a` and `b`: define `dp[i][j]` and the transition. | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | What is the LCS of `"abcde"` and `"ace"`, and of `"abc"` and `"def"`? | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | Why is the table `(m + 1) × (n + 1)` with `a[i-1]`, instead of `m × n` with `a[i]`? | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | What are the time and space, and how can you rebuild the actual subsequence? | NeetCode patterns (not asked yet) | | ⬜ |

### 2-D Dynamic Programming — Edit Distance

Pattern: **2-D Dynamic Programming** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Edit Distance (insert, delete, replace, each costing 1): define `dp[i][j]`, the base cases and the transition. | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | What is the edit distance from `"horse"` to `"ros"`, and from `"intention"` to `"execution"`? | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | A solution initialises the whole first row and column to 0. Which test catches it, and what does it return? | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | What are the time and space, and how do you cut the space to one row? | NeetCode patterns (not asked yet) | | ⬜ |

### Greedy — Maximum Subarray

Pattern: **Greedy** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Maximum Subarray (Kadane's algorithm): describe the one-pass rule. | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | What does it return for `[-2, 1, -3, 4, -1, 2, 1, -5, 4]`, and for `[-3, -1, -2]`? | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | A version sets `cur = 0` when it goes negative and starts `best = 0`. Which input breaks it? A. `[1, 2, 3]` · B. `[-3, -1, -2]`, which returns 0 instead of -1 · C. `[5]` · D. An empty array | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | How would you also return the start and end indices, and when do you need `long`? | NeetCode patterns (not asked yet) | | ⬜ |

### Greedy — Jump Game

Pattern: **Greedy** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Jump Game: `nums[i]` is the maximum jump from index i. Can you reach the last index? Give the greedy solution. | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | What does it return for `[2, 3, 1, 1, 4]` and for `[3, 2, 1, 0, 4]`? | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | Jump Game II asks for the **minimum number of jumps** (the end is reachable). Describe the greedy BFS-by-levels idea. | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | Which edge cases would you test? | NeetCode patterns (not asked yet) | | ⬜ |

### Greedy — Gas Station

Pattern: **Greedy** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Gas Station: find the start index from which you can drive around the circle once, or -1. Give the one-pass greedy solution. | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | `gas = [1, 2, 3, 4, 5]`, `cost = [3, 4, 5, 1, 2]`. What's the answer? And for `gas = [2, 3, 4]`, `cost = [3, 4, 3]`? | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | Why can you skip every station between the old start and the failure point? | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | What are the time and space, compared with the brute force? | NeetCode patterns (not asked yet) | | ⬜ |

### Intervals — Merge Intervals

Pattern: **Intervals** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Merge Intervals: describe the algorithm. | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | What does `[[1, 3], [2, 6], [8, 10], [15, 18]]` return? And `[[1, 4], [4, 5]]`? | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | What are the time and space? A. O(n) · B. O(n log n) for the sort, plus O(n) for the output (O(log n) for the sort itself) · C. O(n²) · D. O(log n) | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | Why `max(current.end, next.end)` and not just `next.end`? Give a failing input. | NeetCode patterns (not asked yet) | | ⬜ |

### Intervals — Insert Interval

Pattern: **Intervals** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Insert Interval: insert `newInterval` into a list of sorted, non-overlapping intervals and merge as needed. Describe the three-phase walk. | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | What does `intervals = [[1, 3], [6, 9]]`, `newInterval = [2, 5]` return? And `[[1, 2], [3, 5], [6, 7], [8, 10], [12, 16]]` with `[4, 8]`? | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | Which edge cases would you test? | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | Should you modify the input list or intervals in place? What can go wrong if you do? | NeetCode patterns (not asked yet) | | ⬜ |

### Intervals — Meeting Rooms

Pattern: **Intervals** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Meeting Rooms I: can one person attend every meeting? And Meeting Rooms II: what's the minimum number of rooms? Give the approach for each. | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | `[[0, 30], [5, 10], [15, 20]]`: what do Meeting Rooms I and II return? And `[[7, 10], [2, 4]]`? | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | Meetings `[1, 5]` and `[5, 8]` share the time 5. Do they need two rooms, and how does that show up in the code? | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | Describe the sort-starts-and-ends (chronological) alternative for Meeting Rooms II. | NeetCode patterns (not asked yet) | | ⬜ |

### Bit Manipulation — Single Number

Pattern: **Bit Manipulation** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Single Number: every element appears twice except one. Find it in O(n) time and O(1) space. | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | What does it return for `[4, 1, 2, 1, 2]` and for `[-3, 7, -3]`? | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | Single Number II: every element appears **three** times except one. Why doesn't XOR work, and what does? | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | Compare XOR with a `HashSet` or `HashMap` count, and say which edge cases you'd test. | NeetCode patterns (not asked yet) | | ⬜ |

### Bit Manipulation — Counting Bits

Pattern: **Bit Manipulation** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Counting Bits: return the number of 1 bits for every i from 0 to n, in O(n). Give a DP recurrence. | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | What does it return for n = 5? | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | Why is `i & (i - 1)` "clear the lowest set bit"? Show it on 12. | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | What does `Integer.bitCount(-1)` return, and why? | NeetCode patterns (not asked yet) | | ⬜ |

### Bit Manipulation — Reverse Bits

Pattern: **Bit Manipulation** (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Reverse Bits of a 32-bit integer: describe the loop. | NeetCode patterns (not asked yet) | | ⬜ |
| Q2 | What does reversing `0b00000000000000000000000000000001` (1) give, printed as a Java `int`? | NeetCode patterns (not asked yet) | | ⬜ |
| Q3 | Inside the loop, `n >>= 1` is used instead of `n >>>= 1`. Does the loop still give the right answer for 32 iterations, and when does the difference matter elsewhere? | NeetCode patterns (not asked yet) | | ⬜ |
| Q4 | Java has a built-in for this. Name it, and the follow-up interview answer for "called many times". | NeetCode patterns (not asked yet) | | ⬜ |

---

## 🐞 Buggy

**Method** (how to run a buggy round) comes first, then one section per NeetCode pattern. Each new topic shows a short Java snippet with **one planted bug** (added **29 Nov 2026**, `⬜` **not asked yet**): find it, name a test input that exposes it, and fix it. Every snippet's buggy and fixed versions were run against the inputs quoted in the answers.

### Method (general, first asked Day 09)

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| C1 | A test fails. What is the best first step? (a) rewrite the method · (b) read the test name and its input, and decide which kind of input it represents · (c) delete the test · (d) add a `try/catch` | Day 09 | | ⬜ |
| C2 | A test is named “edge: …”. What does that tell you? (a) the test is optional · (b) the input sits at a boundary of what is valid or usual · (c) the test is expected to fail · (d) the test is slow | Day 09 | | ⬜ |
| C3 | Which fix is best in a buggy round? (a) the smallest change that fixes the failing tests without breaking the passing ones · (b) a full rewrite · (c) catching and ignoring the exception · (d) commenting out the failing tests | Day 09 | | ⬜ |

### Day06 First Unique Code (first asked Day 33)

Day 33 numbered these Q5–Q7. From Day 34 they were Q8–Q10 of the daily table. Graded **27 Nov**.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q8 | The method returns a **position in `codes`**. Positions in a string of length `n` run from `0` to ___. | Day 33 | Day 34–36 | ✅ |
| Q9 | So the last loop variable stands for ___ (and a better name for it is ___). | Day 33 | Day 34–36 | ✅ |
| Q10 | What happens at row 4 when `codes.length()` is 4, and on a 30-character string whose unique code sits at position 28? | Day 33 | Day 34–36 | 🔶 |

### Arrays & Hashing — First unique character returns the wrong number

Pattern: **Arrays & Hashing**. Bug themes for this pattern: index vs position in frequency counting, character-range guards, sum overflow.

```java
// Return the INDEX of the first character that appears once in s (lowercase a-z), or -1.
int firstUniqChar(String s) {
    int[] count = new int[26];
    for (char c : s.toCharArray()) count[c - 'a']++;
    for (int i = 0; i < s.length(); i++) {
        if (count[s.charAt(i) - 'a'] == 1) return s.charAt(i) - 'a';
    }
    return -1;
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. `count` should have size 128 · B. It returns the letter's alphabet slot (`s.charAt(i) - 'a'`) instead of the position `i` · C. The second loop should start at 1 · D. It should return 0 instead of -1 | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Arrays & Hashing — Anagram check with a 26-slot array

Pattern: **Arrays & Hashing**. Bug themes for this pattern: index vs position in frequency counting, character-range guards, sum overflow.

```java
// Spec: s and t may contain ANY printable ASCII characters (letters of both cases, digits, spaces).
boolean isAnagram(String s, String t) {
    if (s.length() != t.length()) return false;
    int[] count = new int[26];
    for (int i = 0; i < s.length(); i++) {
        count[s.charAt(i) - 'a']++;
        count[t.charAt(i) - 'a']--;
    }
    for (int c : count) if (c != 0) return false;
    return true;
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. The length check is wrong · B. It never resets `count` · C. `c - 'a'` only works for `'a'`–`'z'`; any other character gives an index outside 0–25 · D. It should sort both strings first | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Arrays & Hashing — Prefix sums stored in int

Pattern: **Arrays & Hashing**. Bug themes for this pattern: index vs position in frequency counting, character-range guards, sum overflow.

```java
// Answer many range-sum queries. nums.length <= 10^5 and |nums[i]| <= 10^9.
class RangeSum {
    private final int[] prefix;
    RangeSum(int[] nums) {
        prefix = new int[nums.length + 1];
        for (int i = 0; i < nums.length; i++) prefix[i + 1] = prefix[i] + nums[i];
    }
    long query(int l, int r) {          // sum of nums[l..r], inclusive
        return prefix[r + 1] - prefix[l];
    }
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. `query` should use `prefix[r] - prefix[l]` · B. The prefix array is `int`, so running sums above about 2.1 × 10⁹ overflow; the `long` return type doesn't help because the subtraction is done in `int` first · C. The array should have size `nums.length` · D. Negative numbers aren't handled | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Arrays & Hashing — Two Sum stores before it looks

Pattern: **Arrays & Hashing**. Bug themes for this pattern: index vs position in frequency counting, character-range guards, sum overflow.

```java
// Return indices of two DIFFERENT elements that add up to target.
int[] twoSum(int[] nums, int target) {
    Map<Integer, Integer> seen = new HashMap<>();
    for (int i = 0; i < nums.length; i++) {
        seen.put(nums[i], i);
        Integer j = seen.get(target - nums[i]);
        if (j != null) return new int[]{j, i};
    }
    return new int[0];
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. It puts `nums[i]` in the map **before** looking up its complement, so an element can pair with itself · B. It should use a `TreeMap` · C. `target - nums[i]` can overflow · D. It should return `null` | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Two Pointers — Palindrome check that never moves right

Pattern: **Two Pointers**. Bug themes for this pattern: `l < r` vs `l <= r`, skipping duplicates, a pointer that never moves.

```java
// Ignore non-alphanumeric characters and case.
boolean isPalindrome(String s) {
    int l = 0, r = s.length() - 1;
    while (l < r) {
        while (l < r && !Character.isLetterOrDigit(s.charAt(l))) l++;
        while (l < r && !Character.isLetterOrDigit(s.charAt(r))) r--;
        if (Character.toLowerCase(s.charAt(l)) != Character.toLowerCase(s.charAt(r))) return false;
        l++;
    }
    return true;
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. It should use `<=` in the loop · B. After a match only `l` moves; `r` stays put, so later characters are compared with the same right character · C. `toLowerCase` breaks digits · D. The skip loops need `\|\|` | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Two Pointers — Sorted Two Sum with lo <= hi

Pattern: **Two Pointers**. Bug themes for this pattern: `l < r` vs `l <= r`, skipping duplicates, a pointer that never moves.

```java
// numbers is sorted ascending. Return 1-based indices of two DIFFERENT elements that sum to target,
// or {-1, -1} if there are none.
int[] twoSumSorted(int[] numbers, int target) {
    int l = 0, r = numbers.length - 1;
    while (l <= r) {
        int sum = numbers[l] + numbers[r];
        if (sum == target) return new int[]{l + 1, r + 1};
        if (sum < target) l++; else r--;
    }
    return new int[]{-1, -1};
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. The loop condition `l <= r` lets both pointers sit on the **same** element, so it can be used twice · B. It should move `r` when `sum < target` · C. The indices should be 0-based · D. `sum` can't overflow, so nothing is wrong | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Two Pointers — 3Sum without duplicate skipping on l

Pattern: **Two Pointers**. Bug themes for this pattern: `l < r` vs `l <= r`, skipping duplicates, a pointer that never moves.

```java
// Return all UNIQUE triplets that sum to 0.
List<List<Integer>> threeSum(int[] nums) {
    Arrays.sort(nums);
    List<List<Integer>> res = new ArrayList<>();
    for (int i = 0; i < nums.length - 2; i++) {
        if (i > 0 && nums[i] == nums[i - 1]) continue;
        int l = i + 1, r = nums.length - 1;
        while (l < r) {
            int sum = nums[i] + nums[l] + nums[r];
            if (sum == 0) {
                res.add(List.of(nums[i], nums[l], nums[r]));
                l++;
                r--;
            } else if (sum < 0) l++; else r--;
        }
    }
    return res;
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. The array shouldn't be sorted · B. Duplicates of `nums[i]` aren't skipped · C. After a match, `l` can land on the same value again, so the same triplet is added twice · D. The loop should run to `nums.length` | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Two Pointers — Container With Most Water moves the wrong side

Pattern: **Two Pointers**. Bug themes for this pattern: `l < r` vs `l <= r`, skipping duplicates, a pointer that never moves.

```java
int maxArea(int[] h) {
    int l = 0, r = h.length - 1, best = 0;
    while (l < r) {
        best = Math.max(best, Math.min(h[l], h[r]) * (r - l));
        if (h[l] < h[r]) r--; else l++;
    }
    return best;
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. It moves the **taller** wall inward instead of the shorter one · B. The area should use `max` of the heights · C. The width should be `r - l + 1` · D. `best` should start at `Integer.MIN_VALUE` | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Sliding Window — Longest substring off by one

Pattern: **Sliding Window**. Bug themes for this pattern: a window that doesn't shrink, stale counts, `right - left + 1`.

```java
int lengthOfLongestSubstring(String s) {
    Set<Character> window = new HashSet<>();
    int left = 0, best = 0;
    for (int right = 0; right < s.length(); right++) {
        while (window.contains(s.charAt(right))) {
            window.remove(s.charAt(left));
            left++;
        }
        window.add(s.charAt(right));
        best = Math.max(best, right - left);
    }
    return best;
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. The `while` should be an `if` · B. The window length is `right - left + 1`, not `right - left` · C. `left` should reset to `right` · D. It should use a `TreeSet` | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Sliding Window — Minimum size subarray shrinks only once

Pattern: **Sliding Window**. Bug themes for this pattern: a window that doesn't shrink, stale counts, `right - left + 1`.

```java
// Smallest length of a contiguous subarray with sum >= target (all nums positive); 0 if none.
int minSubArrayLen(int target, int[] nums) {
    int left = 0, sum = 0, best = Integer.MAX_VALUE;
    for (int right = 0; right < nums.length; right++) {
        sum += nums[right];
        if (sum >= target) {
            best = Math.min(best, right - left + 1);
            sum -= nums[left++];
        }
    }
    return best == Integer.MAX_VALUE ? 0 : best;
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. `best` should start at 0 · B. The window shrinks by at most one element per step (`if`), so it never gets as small as it could · C. The window length should be `right - left` · D. Positive numbers aren't needed | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Sliding Window — At most K distinct with stale map entries

Pattern: **Sliding Window**. Bug themes for this pattern: a window that doesn't shrink, stale counts, `right - left + 1`.

```java
// Length of the longest substring with at most k distinct characters.
int longestKDistinct(String s, int k) {
    Map<Character, Integer> count = new HashMap<>();
    int left = 0, best = 0;
    for (int right = 0; right < s.length(); right++) {
        count.merge(s.charAt(right), 1, Integer::sum);
        while (count.size() > k) {
            char out = s.charAt(left++);
            count.put(out, count.get(out) - 1);
        }
        best = Math.max(best, right - left + 1);
    }
    return best;
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. `merge` doesn't add new keys · B. When a count drops to 0 the key stays in the map, so `count.size()` never goes back down and the window keeps shrinking past `right` · C. `best` uses the wrong length · D. `k` should be compared with `>=` | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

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

### Stack — Valid Parentheses pops an empty stack

Pattern: **Stack**. Bug themes for this pattern: popping an empty stack, the wrong monotonic direction, nesting.

```java
boolean isValid(String s) {
    Deque<Character> stack = new ArrayDeque<>();
    for (char c : s.toCharArray()) {
        if (c == '(' || c == '[' || c == '{') {
            stack.push(c);
        } else {
            char open = stack.pop();
            if ((c == ')' && open != '(') || (c == ']' && open != '[') || (c == '}' && open != '{')) return false;
        }
    }
    return stack.isEmpty();
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. It should use a `Queue` · B. A closing bracket with nothing open calls `pop()` on an empty `ArrayDeque`, which throws · C. The final `isEmpty()` check is wrong · D. Characters can't be pushed onto a `Deque` | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Stack — Daily Temperatures with the comparison flipped

Pattern: **Stack**. Bug themes for this pattern: popping an empty stack, the wrong monotonic direction, nesting.

```java
// ans[i] = days to wait after day i for a WARMER temperature (0 if never).
int[] dailyTemperatures(int[] t) {
    int[] ans = new int[t.length];
    Deque<Integer> stack = new ArrayDeque<>();   // indices still waiting
    for (int i = 0; i < t.length; i++) {
        while (!stack.isEmpty() && t[i] < t[stack.peek()]) {
            int j = stack.pop();
            ans[j] = i - j;
        }
        stack.push(i);
    }
    return ans;
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. The stack should hold temperatures, not indices · B. `ans[j]` should be `i - j + 1` · C. It resolves a waiting day when a **colder** day arrives, so it computes "next colder" instead of "next warmer" · D. It should loop from the end | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Stack — Min Stack loses a duplicate minimum

Pattern: **Stack**. Bug themes for this pattern: popping an empty stack, the wrong monotonic direction, nesting.

```java
class MinStack {
    private final Deque<Integer> stack = new ArrayDeque<>();
    private final Deque<Integer> mins = new ArrayDeque<>();
    void push(int x) {
        stack.push(x);
        if (mins.isEmpty() || x < mins.peek()) mins.push(x);
    }
    void pop() {
        if (stack.pop().equals(mins.peek())) mins.pop();
    }
    int getMin() { return mins.peek(); }
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. `equals` should be `==` · B. A second copy of the current minimum isn't pushed onto `mins` (`<` instead of `<=`), so popping one copy removes the minimum while another copy is still on the stack · C. `getMin` should scan the stack · D. `mins` should be a queue | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Stack — Decode String reads one digit at a time

Pattern: **Stack**. Bug themes for this pattern: popping an empty stack, the wrong monotonic direction, nesting.

```java
// "3[a2[c]]" -> "accaccacc"; counts can have several digits.
String decodeString(String s) {
    Deque<Integer> counts = new ArrayDeque<>();
    Deque<StringBuilder> outer = new ArrayDeque<>();
    StringBuilder cur = new StringBuilder();
    int k = 0;
    for (char c : s.toCharArray()) {
        if (Character.isDigit(c)) {
            k = c - '0';
        } else if (c == '[') {
            counts.push(k); outer.push(cur);
            cur = new StringBuilder(); k = 0;
        } else if (c == ']') {
            StringBuilder prev = outer.pop();
            prev.append(cur.toString().repeat(counts.pop()));
            cur = prev;
        } else {
            cur.append(c);
        }
    }
    return cur.toString();
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. The nesting is handled wrong · B. `repeat` can't take a variable · C. Each digit **replaces** `k` instead of extending it, so multi-digit counts keep only their last digit · D. `cur` should be a `String` | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Binary Search — First Bad Version with (lo + hi) / 2

Pattern: **Binary Search**. Bug themes for this pattern: `(lo + hi) / 2` overflow, `lo <= hi` vs `lo < hi`, `lo = mid` infinite loops.

```java
// Versions 1..n; isBad(v) is false...false, true...true. n can be up to Integer.MAX_VALUE.
int firstBadVersion(int n) {
    int lo = 1, hi = n;
    while (lo < hi) {
        int mid = (lo + hi) / 2;
        if (isBad(mid)) hi = mid; else lo = mid + 1;
    }
    return lo;
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. `hi = mid` should be `hi = mid - 1` · B. `lo + hi` can overflow `int` when both are large, giving a negative `mid` · C. The loop should be `lo <= hi` · D. It should return `hi + 1` | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Binary Search — Exact search with lo < hi

Pattern: **Binary Search**. Bug themes for this pattern: `(lo + hi) / 2` overflow, `lo <= hi` vs `lo < hi`, `lo = mid` infinite loops.

```java
// Return the index of target in sorted nums, or -1.
int search(int[] nums, int target) {
    int lo = 0, hi = nums.length - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) lo = mid + 1; else hi = mid - 1;
    }
    return -1;
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. `mid` can overflow · B. With `hi = mid - 1`, the search range is inclusive, so a single remaining candidate (`lo == hi`) must still be checked; `lo < hi` skips it · C. It should be `lo = mid` · D. It needs a sorted copy | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Binary Search — Last index <= target with lo = mid

Pattern: **Binary Search**. Bug themes for this pattern: `(lo + hi) / 2` overflow, `lo <= hi` vs `lo < hi`, `lo = mid` infinite loops.

```java
// nums sorted ascending. Return the LAST index i with nums[i] <= target, or -1 if none.
int lastAtMost(int[] nums, int target) {
    int lo = -1, hi = nums.length - 1;
    while (lo < hi) {
        int mid = lo + (hi - lo) / 2;
        if (nums[mid] <= target) lo = mid; else hi = mid - 1;
    }
    return lo;
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. `hi` should start at `nums.length` · B. `mid` rounds **down**, so when `hi == lo + 1`, `mid == lo` and `lo = mid` makes no progress · C. It should return `hi` · D. `<=` should be `<` | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Linked List — Reverse loses the rest of the list

Pattern: **Linked List**. Bug themes for this pattern: a lost `next`, a dropped tail, a missing dummy head, cycles.

```java
// class ListNode { int val; ListNode next; }
ListNode reverseList(ListNode head) {
    ListNode prev = null, cur = head;
    while (cur != null) {
        cur.next = prev;
        prev = cur;
        cur = cur.next;
    }
    return prev;
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. `prev` should start at `head` · B. `cur.next` is overwritten before it's saved, so `cur = cur.next` jumps back to `prev` and the rest of the list is lost · C. It should return `head` · D. The loop should check `cur.next != null` | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Linked List — Remove elements without a dummy head

Pattern: **Linked List**. Bug themes for this pattern: a lost `next`, a dropped tail, a missing dummy head, cycles.

```java
// Remove every node whose value equals val.
ListNode removeElements(ListNode head, int val) {
    ListNode cur = head;
    while (cur != null && cur.next != null) {
        if (cur.next.val == val) cur.next = cur.next.next;
        else cur = cur.next;
    }
    return head;
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. It only ever checks `cur.next`, so the **head** node itself is never tested and can't be removed · B. It should use recursion · C. `cur = cur.next` should always run · D. `val` should be compared with `equals` | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Linked List — Merge Two Sorted Lists drops the tail

Pattern: **Linked List**. Bug themes for this pattern: a lost `next`, a dropped tail, a missing dummy head, cycles.

```java
ListNode mergeTwoLists(ListNode a, ListNode b) {
    ListNode dummy = new ListNode(0), tail = dummy;
    while (a != null && b != null) {
        if (a.val <= b.val) { tail.next = a; a = a.next; }
        else { tail.next = b; b = b.next; }
        tail = tail.next;
    }
    return dummy.next;
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. It should compare with `<` · B. When one list runs out, the rest of the other list is never attached · C. `dummy` should start as `null` · D. `tail` should not move | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Linked List — Cycle check that only guards fast

Pattern: **Linked List**. Bug themes for this pattern: a lost `next`, a dropped tail, a missing dummy head, cycles.

```java
boolean hasCycle(ListNode head) {
    ListNode slow = head, fast = head;
    while (fast != null) {
        slow = slow.next;
        fast = fast.next.next;
        if (slow == fast) return true;
    }
    return false;
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. `slow` should move two steps · B. When `fast` is on the last node, `fast.next` is `null`, and `fast.next.next` throws · C. It should compare values, not nodes · D. A `HashSet` is required | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Trees — Minimum depth counts a missing child

Pattern: **Trees**. Bug themes for this pattern: the null base case, BST checks against the parent only, an ignored recursive return.

```java
// class TreeNode { int val; TreeNode left, right; }
// Min depth = number of nodes on the shortest path from the root down to a LEAF.
int minDepth(TreeNode root) {
    if (root == null) return 0;
    return 1 + Math.min(minDepth(root.left), minDepth(root.right));
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. The null case should return 1 · B. A node with **one** child takes `min(0, …)` from the missing side, so it's treated as a leaf · C. It should use `max` · D. It needs BFS to be correct | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Trees — Validate BST checks only the parent

Pattern: **Trees**. Bug themes for this pattern: the null base case, BST checks against the parent only, an ignored recursive return.

```java
boolean isValidBST(TreeNode root) {
    if (root == null) return true;
    if (root.left != null && root.left.val >= root.val) return false;
    if (root.right != null && root.right.val <= root.val) return false;
    return isValidBST(root.left) && isValidBST(root.right);
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. Duplicates should be allowed · B. Each node is compared only with its direct children, but a BST needs **every** node in the left subtree to be smaller than the root (and every node on the right larger) · C. The recursion should be `\|\|` · D. The null case should return false | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Trees — Insert into BST ignores the recursive result

Pattern: **Trees**. Bug themes for this pattern: the null base case, BST checks against the parent only, an ignored recursive return.

```java
TreeNode insertIntoBST(TreeNode root, int val) {
    if (root == null) return new TreeNode(val);
    if (val < root.val) insertIntoBST(root.left, val);
    else insertIntoBST(root.right, val);
    return root;
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. The comparison should be `<=` · B. The new node is returned by the recursive call but **never linked** to its parent · C. It should return the new node · D. It must rebalance | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Trees — Path Sum counts paths that end at null

Pattern: **Trees**. Bug themes for this pattern: the null base case, BST checks against the parent only, an ignored recursive return.

```java
// True if some ROOT-TO-LEAF path sums to target.
boolean hasPathSum(TreeNode root, int target) {
    if (root == null) return target == 0;
    return hasPathSum(root.left, target - root.val) || hasPathSum(root.right, target - root.val);
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. It should subtract after recursing · B. The base case accepts **any** null child, so a path can "end" at a node that still has another child, and an empty tree matches target 0 · C. `\|\|` should be `&&` · D. Negative values break it | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Heap / Priority Queue — Kth largest with a max-heap

Pattern: **Heap / Priority Queue**. Bug themes for this pattern: min vs max comparators, `a - b` overflow, polling the wrong number of times.

```java
int findKthLargest(int[] nums, int k) {
    PriorityQueue<Integer> heap = new PriorityQueue<>(Collections.reverseOrder());
    for (int x : nums) {
        heap.offer(x);
        if (heap.size() > k) heap.poll();
    }
    return heap.peek();
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. `k` should be 0-based · B. With a **max**-heap, `poll()` throws away the largest values, so it keeps the k smallest and returns the k-th **smallest** · C. It should use `add` instead of `offer` · D. It should sort first | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Heap / Priority Queue — Comparator written as a - b

Pattern: **Heap / Priority Queue**. Bug themes for this pattern: min vs max comparators, `a - b` overflow, polling the wrong number of times.

```java
// Return the k smallest values in ascending order. Values can be anywhere in the int range.
List<Integer> smallestK(int[] nums, int k) {
    PriorityQueue<Integer> heap = new PriorityQueue<>((a, b) -> a - b);
    for (int x : nums) heap.offer(x);
    List<Integer> out = new ArrayList<>();
    for (int i = 0; i < k; i++) out.add(heap.poll());
    return out;
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. `poll` returns the largest element · B. `a - b` overflows when the values are far apart (e.g. `1 - Integer.MIN_VALUE`), flipping the sign, so the heap order is wrong · C. The heap needs an initial capacity · D. `List.add` can't take `null` | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Heap / Priority Queue — Kth smallest polls one too many

Pattern: **Heap / Priority Queue**. Bug themes for this pattern: min vs max comparators, `a - b` overflow, polling the wrong number of times.

```java
// Return the k-th smallest value (k is 1-based, 1 <= k <= nums.length).
int kthSmallest(int[] nums, int k) {
    PriorityQueue<Integer> heap = new PriorityQueue<>();
    for (int x : nums) heap.offer(x);
    for (int i = 0; i < k; i++) heap.poll();
    return heap.peek();
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. It should be a max-heap · B. It removes k elements and then peeks, so it returns the (k+1)-th smallest · C. `offer` should be `add` · D. `peek` should be `poll` | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Backtracking — Subsets never undoes the choice

Pattern: **Backtracking**. Bug themes for this pattern: not undoing a choice, a shared list that isn't copied, duplicates.

```java
List<List<Integer>> subsets(int[] nums) {
    List<List<Integer>> res = new ArrayList<>();
    dfs(nums, 0, new ArrayList<>(), res);
    return res;
}
void dfs(int[] nums, int start, List<Integer> path, List<List<Integer>> res) {
    res.add(new ArrayList<>(path));
    for (int i = start; i < nums.length; i++) {
        path.add(nums[i]);
        dfs(nums, i + 1, path, res);
    }
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. The copy `new ArrayList<>(path)` is wrong · B. After exploring a choice, it's never removed from `path`, so later branches start with stale elements · C. It should recurse with `i` · D. The result should be a `Set` | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Backtracking — Permutations adds the shared list

Pattern: **Backtracking**. Bug themes for this pattern: not undoing a choice, a shared list that isn't copied, duplicates.

```java
List<List<Integer>> permute(int[] nums) {
    List<List<Integer>> res = new ArrayList<>();
    dfs(nums, new boolean[nums.length], new ArrayList<>(), res);
    return res;
}
void dfs(int[] nums, boolean[] used, List<Integer> path, List<List<Integer>> res) {
    if (path.size() == nums.length) { res.add(path); return; }
    for (int i = 0; i < nums.length; i++) {
        if (used[i]) continue;
        used[i] = true; path.add(nums[i]);
        dfs(nums, used, path, res);
        used[i] = false; path.remove(path.size() - 1);
    }
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. `used` is never reset · B. It adds a **reference** to the one shared `path` list; backtracking later empties that list, so every entry in `res` ends up the same empty list · C. The loop should start at `start` · D. `remove` uses the wrong index | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Backtracking — Combination Sum restarts at index 0

Pattern: **Backtracking**. Bug themes for this pattern: not undoing a choice, a shared list that isn't copied, duplicates.

```java
// Candidates are distinct and positive; each may be used many times.
// Return each combination ONCE (order inside a combination doesn't matter).
List<List<Integer>> combinationSum(int[] cands, int target) {
    List<List<Integer>> res = new ArrayList<>();
    dfs(cands, target, new ArrayList<>(), res);
    return res;
}
void dfs(int[] cands, int remaining, List<Integer> path, List<List<Integer>> res) {
    if (remaining == 0) { res.add(new ArrayList<>(path)); return; }
    for (int i = 0; i < cands.length; i++) {
        if (cands[i] > remaining) continue;
        path.add(cands[i]);
        dfs(cands, remaining - cands[i], path, res);
        path.remove(path.size() - 1);
    }
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. Every level loops from index 0, so the same combination is produced in every order · B. It should recurse with `i + 1` · C. The `continue` should be `break` · D. Copying the path is unnecessary | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Backtracking — Subsets II skips too much

Pattern: **Backtracking**. Bug themes for this pattern: not undoing a choice, a shared list that isn't copied, duplicates.

```java
// nums may contain duplicates. Return all subsets with no duplicate subsets.
List<List<Integer>> subsetsWithDup(int[] nums) {
    Arrays.sort(nums);
    List<List<Integer>> res = new ArrayList<>();
    dfs(nums, 0, new ArrayList<>(), res);
    return res;
}
void dfs(int[] nums, int start, List<Integer> path, List<List<Integer>> res) {
    res.add(new ArrayList<>(path));
    for (int i = start; i < nums.length; i++) {
        if (i > 0 && nums[i] == nums[i - 1]) continue;
        path.add(nums[i]);
        dfs(nums, i + 1, path, res);
        path.remove(path.size() - 1);
    }
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. The array shouldn't be sorted · B. `i > 0` also skips a duplicate when it's the **first** choice at a deeper level, so subsets that use the value twice disappear · C. It should recurse with `i` · D. It needs a `HashSet` of lists | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Tries — Trie search ignores isEnd

Pattern: **Tries**. Bug themes for this pattern: a missing `isEnd`, prefix vs word, the child index.

```java
class Trie {
    private final Trie[] next = new Trie[26];
    private boolean isEnd;
    void insert(String w) {
        Trie node = this;
        for (char c : w.toCharArray()) {
            if (node.next[c - 'a'] == null) node.next[c - 'a'] = new Trie();
            node = node.next[c - 'a'];
        }
        node.isEnd = true;
    }
    boolean search(String w) {
        Trie node = this;
        for (char c : w.toCharArray()) {
            node = node.next[c - 'a'];
            if (node == null) return false;
        }
        return true;
    }
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. `insert` never sets `isEnd` · B. `search` returns true as soon as the **path** exists, so any prefix of a stored word counts as a word · C. `c - 'a'` is wrong · D. Each node should hold a `String` | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Tries — Trie child index uses 'A'

Pattern: **Tries**. Bug themes for this pattern: a missing `isEnd`, prefix vs word, the child index.

```java
// Words are lowercase a-z.
class Trie {
    private final Trie[] next = new Trie[26];
    private boolean isEnd;
    void insert(String w) {
        Trie node = this;
        for (char c : w.toCharArray()) {
            int i = c - 'A';
            if (node.next[i] == null) node.next[i] = new Trie();
            node = node.next[i];
        }
        node.isEnd = true;
    }
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. The array should have 52 slots · B. For lowercase letters, `c - 'A'` is 32 to 57, outside a 26-slot array · C. `isEnd` should be set inside the loop · D. A `HashMap` is required | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Tries — Word Search II never restores the board

Pattern: **Tries**. Bug themes for this pattern: a missing `isEnd`, prefix vs word, the child index.

```java
class Node { Node[] next = new Node[26]; String word; }

List<String> findWords(char[][] board, String[] words) {
    Node root = new Node();
    for (String w : words) {
        Node n = root;
        for (char c : w.toCharArray()) {
            if (n.next[c - 'a'] == null) n.next[c - 'a'] = new Node();
            n = n.next[c - 'a'];
        }
        n.word = w;
    }
    List<String> out = new ArrayList<>();
    for (int r = 0; r < board.length; r++)
        for (int c = 0; c < board[0].length; c++) dfs(board, r, c, root, out);
    return out;
}
void dfs(char[][] b, int r, int c, Node node, List<String> out) {
    if (r < 0 || c < 0 || r >= b.length || c >= b[0].length) return;
    char ch = b[r][c];
    if (ch == '#' || node.next[ch - 'a'] == null) return;
    node = node.next[ch - 'a'];
    if (node.word != null) { out.add(node.word); node.word = null; }
    b[r][c] = '#';
    dfs(b, r + 1, c, node, out); dfs(b, r - 1, c, node, out);
    dfs(b, r, c + 1, node, out); dfs(b, r, c - 1, node, out);
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. Words should be stored in a `Set` · B. Cells are marked `'#'` while visited but never changed back, so later searches from other starting cells can't use them · C. `node.word = null` loses answers · D. The bounds check is wrong | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Graphs — Number of Islands with an off-by-one bounds check

Pattern: **Graphs**. Bug themes for this pattern: no visited set, grid bounds, cycle colours.

```java
int numIslands(char[][] g) {
    int count = 0;
    for (int r = 0; r < g.length; r++)
        for (int c = 0; c < g[0].length; c++)
            if (g[r][c] == '1') { count++; sink(g, r, c); }
    return count;
}
void sink(char[][] g, int r, int c) {
    if (r < 0 || c < 0 || r > g.length || c > g[0].length || g[r][c] != '1') return;
    g[r][c] = '0';
    sink(g, r + 1, c); sink(g, r - 1, c); sink(g, r, c + 1); sink(g, r, c - 1);
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. It should mark cells `'2'` · B. The bounds check uses `>` instead of `>=`, so `r == g.length` (or `c == g[0].length`) gets through and is used as an index · C. Diagonals are missing · D. `count++` is in the wrong place | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Graphs — Reachability without a visited set

Pattern: **Graphs**. Bug themes for this pattern: no visited set, grid bounds, cycle colours.

```java
// Directed graph as adjacency lists. Is dst reachable from src?
boolean canReach(List<List<Integer>> adj, int src, int dst) {
    if (src == dst) return true;
    for (int nb : adj.get(src))
        if (canReach(adj, nb, dst)) return true;
    return false;
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. It should use BFS · B. Nothing records visited nodes, so on any cycle the recursion goes round forever · C. `src == dst` should return false · D. The graph should be undirected | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Graphs — Course Schedule cycle check with one boolean

Pattern: **Graphs**. Bug themes for this pattern: no visited set, grid bounds, cycle colours.

```java
// prereq[i] = {a, b} means take b before a.
boolean canFinish(int n, int[][] prereq) {
    List<List<Integer>> adj = new ArrayList<>();
    for (int i = 0; i < n; i++) adj.add(new ArrayList<>());
    for (int[] p : prereq) adj.get(p[1]).add(p[0]);
    boolean[] visited = new boolean[n];
    for (int i = 0; i < n; i++) if (hasCycle(adj, i, visited)) return false;
    return true;
}
boolean hasCycle(List<List<Integer>> adj, int u, boolean[] visited) {
    if (visited[u]) return true;
    visited[u] = true;
    for (int v : adj.get(u)) if (hasCycle(adj, v, visited)) return true;
    return false;
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. The edges point the wrong way · B. A single `visited` flag can't tell "on the current path" (a real cycle) from "already finished earlier" (safe), so any node reached a second time is reported as a cycle · C. It should start only from node 0 · D. Self-loops aren't handled | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### 1-D Dynamic Programming — House Robber with the wrong second base case

Pattern: **1-D Dynamic Programming**. Bug themes for this pattern: base cases, `dp` size off by one, `MAX_VALUE + 1` overflow.

```java
int rob(int[] nums) {
    int[] dp = new int[nums.length];
    dp[0] = nums[0];
    dp[1] = nums[1];
    for (int i = 2; i < nums.length; i++)
        dp[i] = Math.max(dp[i - 1], dp[i - 2] + nums[i]);
    return dp[nums.length - 1];
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. The recurrence should use `dp[i - 3]` · B. `dp[1]` means the best of the first **two** houses, which is `max(nums[0], nums[1])`, not `nums[1]` (and a 1-house input crashes on `dp[1]`) · C. It should return `dp[0]` · D. It needs a 2-D table | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### 1-D Dynamic Programming — Coin Change table one slot short

Pattern: **1-D Dynamic Programming**. Bug themes for this pattern: base cases, `dp` size off by one, `MAX_VALUE + 1` overflow.

```java
int coinChange(int[] coins, int amount) {
    int[] dp = new int[amount];
    Arrays.fill(dp, amount + 1);
    dp[0] = 0;
    for (int a = 1; a < amount; a++)
        for (int c : coins)
            if (c <= a) dp[a] = Math.min(dp[a], dp[a - c] + 1);
    return dp[amount - 1] > amount ? -1 : dp[amount - 1];
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. The fill value should be `Integer.MAX_VALUE` · B. `dp[a]` is the answer for amount `a`, so the table needs `amount + 1` slots; this one stops at `amount - 1` and returns the answer for the wrong amount · C. The coins must be sorted · D. `dp[0]` should be 1 | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### 1-D Dynamic Programming — Coin Change with Integer.MAX_VALUE as infinity

Pattern: **1-D Dynamic Programming**. Bug themes for this pattern: base cases, `dp` size off by one, `MAX_VALUE + 1` overflow.

```java
int coinChange(int[] coins, int amount) {
    int[] dp = new int[amount + 1];
    Arrays.fill(dp, Integer.MAX_VALUE);
    dp[0] = 0;
    for (int a = 1; a <= amount; a++)
        for (int c : coins)
            if (c <= a) dp[a] = Math.min(dp[a], dp[a - c] + 1);
    return dp[amount] == Integer.MAX_VALUE ? -1 : dp[amount];
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. The table is one slot short · B. When `dp[a - c]` is still "impossible" (`MAX_VALUE`), `+ 1` overflows to `Integer.MIN_VALUE`, which then wins the `min` · C. `dp[0]` should be `MAX_VALUE` · D. The loops are in the wrong order | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### 1-D Dynamic Programming — LIS with dp never initialised

Pattern: **1-D Dynamic Programming**. Bug themes for this pattern: base cases, `dp` size off by one, `MAX_VALUE + 1` overflow.

```java
int lengthOfLIS(int[] nums) {
    int[] dp = new int[nums.length];
    for (int i = 0; i < nums.length; i++)
        for (int j = 0; j < i; j++)
            if (nums[j] < nums[i]) dp[i] = Math.max(dp[i], dp[j] + 1);
    int best = 0;
    for (int d : dp) best = Math.max(best, d);
    return best;
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. It should return `dp[n - 1]` · B. Every `dp[i]` must start at **1** (the element alone); Java's default 0 makes every length one too short · C. The inner loop should go to `n` · D. It should use `<=` | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### 2-D Dynamic Programming — Unique Paths returns dp[n-1][m-1]

Pattern: **2-D Dynamic Programming**. Bug themes for this pattern: row/column swaps, first row/column init, loop order.

```java
int uniquePaths(int m, int n) {      // m rows, n columns
    int[][] dp = new int[m][n];
    for (int r = 0; r < m; r++) dp[r][0] = 1;
    for (int c = 0; c < n; c++) dp[0][c] = 1;
    for (int r = 1; r < m; r++)
        for (int c = 1; c < n; c++)
            dp[r][c] = dp[r - 1][c] + dp[r][c - 1];
    return dp[n - 1][m - 1];
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. The first row should be 0 · B. The return swaps rows and columns: `dp` is `m × n`, so the bottom-right cell is `dp[m - 1][n - 1]` · C. The transition should subtract · D. It overflows for 3 × 7 | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### 2-D Dynamic Programming — Unique Paths II first row ignores earlier obstacles

Pattern: **2-D Dynamic Programming**. Bug themes for this pattern: row/column swaps, first row/column init, loop order.

```java
// grid[r][c] == 1 is an obstacle. Move only right or down from top-left to bottom-right.
int uniquePathsWithObstacles(int[][] grid) {
    int m = grid.length, n = grid[0].length;
    int[][] dp = new int[m][n];
    for (int r = 0; r < m; r++) dp[r][0] = grid[r][0] == 1 ? 0 : 1;
    for (int c = 0; c < n; c++) dp[0][c] = grid[0][c] == 1 ? 0 : 1;
    for (int r = 1; r < m; r++)
        for (int c = 1; c < n; c++)
            dp[r][c] = grid[r][c] == 1 ? 0 : dp[r - 1][c] + dp[r][c - 1];
    return dp[m - 1][n - 1];
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. The obstacle check in the main loop is wrong · B. In the first row and column, a cell **after** an obstacle can't be reached either, but the code sets it to 1 · C. The answer should be `dp[0][0]` · D. Obstacles should be -1 | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### 2-D Dynamic Programming — 0/1 knapsack loops capacity upward

Pattern: **2-D Dynamic Programming**. Bug themes for this pattern: row/column swaps, first row/column init, loop order.

```java
// 0/1 knapsack: each item can be taken AT MOST ONCE. Return the best total value within capacity W.
int knapsack(int[] wt, int[] val, int W) {
    int[] dp = new int[W + 1];
    for (int i = 0; i < wt.length; i++)
        for (int w = wt[i]; w <= W; w++)
            dp[w] = Math.max(dp[w], dp[w - wt[i]] + val[i]);
    return dp[W];
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. `dp` should be 2-D, a 1-D array can't work · B. Looping `w` **upward** lets `dp[w - wt[i]]` already include item i from this same round, so an item can be taken many times · C. It should be `min` · D. `dp[0]` must be -1 | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Greedy — Kadane that assumes an empty subarray

Pattern: **Greedy**. Bug themes for this pattern: running-sum resets, all-negative input, the wrong greedy choice.

```java
// Maximum sum of a NON-EMPTY contiguous subarray.
int maxSubArray(int[] nums) {
    int best = 0, cur = 0;
    for (int x : nums) {
        cur = Math.max(0, cur + x);
        best = Math.max(best, cur);
    }
    return best;
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. It should reset when `cur` is positive · B. Starting `best` at 0 and clamping `cur` at 0 treats the **empty** subarray (sum 0) as allowed, so all-negative input returns 0 · C. It needs a prefix-sum array · D. `best` should be updated before `cur` | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Greedy — Gas Station never resets the tank

Pattern: **Greedy**. Bug themes for this pattern: running-sum resets, all-negative input, the wrong greedy choice.

```java
int canCompleteCircuit(int[] gas, int[] cost) {
    int total = 0, tank = 0, start = 0;
    for (int i = 0; i < gas.length; i++) {
        total += gas[i] - cost[i];
        tank += gas[i] - cost[i];
        if (tank < 0) start = i + 1;
    }
    return total >= 0 ? start : -1;
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. `total` should reset too · B. When the tank goes negative, the start moves but the **tank keeps its old deficit**, so later stations still look like failures · C. It should return `start - 1` · D. It needs two passes | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Greedy — Jump Game II jumps as far as possible

Pattern: **Greedy**. Bug themes for this pattern: running-sum resets, all-negative input, the wrong greedy choice.

```java
// Minimum number of jumps to reach the last index (it is always reachable).
int jump(int[] nums) {
    int i = 0, jumps = 0;
    while (i < nums.length - 1) {
        i += nums[i];          // greedy: always take the longest jump
        jumps++;
    }
    return jumps;
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. `jumps` should start at 1 · B. The greedy choice is wrong: the longest jump from **here** can land somewhere with a short reach; you should pick, among the reachable cells, the one that reaches furthest next · C. It should loop backwards · D. It needs a `while (true)` | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Greedy — Non-overlapping intervals sorted by start

Pattern: **Greedy**. Bug themes for this pattern: running-sum resets, all-negative input, the wrong greedy choice.

```java
// Minimum number of intervals to remove so the rest don't overlap (touching ends are fine).
int eraseOverlapIntervals(int[][] in) {
    Arrays.sort(in, (a, b) -> Integer.compare(a[0], b[0]));
    int removed = 0, end = Integer.MIN_VALUE;
    for (int[] iv : in) {
        if (iv[0] >= end) end = iv[1];
        else removed++;
    }
    return removed;
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. Touching intervals should be removed · B. The greedy keeps the interval that **starts** first, but it should keep the one that **ends** first, which leaves the most room for the rest · C. `end` should start at 0 · D. It should count kept intervals | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Intervals — Merge Intervals without sorting

Pattern: **Intervals**. Bug themes for this pattern: not sorting, `<` vs `<=` for touching intervals, mutating the input.

```java
int[][] merge(int[][] intervals) {
    List<int[]> out = new ArrayList<>();
    for (int[] iv : intervals) {
        if (!out.isEmpty() && iv[0] <= out.get(out.size() - 1)[1]) {
            int[] last = out.get(out.size() - 1);
            last[1] = Math.max(last[1], iv[1]);
        } else {
            out.add(new int[]{iv[0], iv[1]});
        }
    }
    return out.toArray(new int[0][]);
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. It should use `<` for touching intervals · B. It assumes the input is sorted by start; it only ever compares with the **last** output interval, which is only safe on sorted input · C. `Math.max` should be `Math.min` · D. The output needs a `Set` | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Intervals — Merge Intervals with < for touching

Pattern: **Intervals**. Bug themes for this pattern: not sorting, `<` vs `<=` for touching intervals, mutating the input.

```java
// Intervals that touch (one ends where the next starts) must be merged.
int[][] merge(int[][] intervals) {
    int[][] a = intervals.clone();
    Arrays.sort(a, (x, y) -> Integer.compare(x[0], y[0]));
    List<int[]> out = new ArrayList<>();
    for (int[] iv : a) {
        if (!out.isEmpty() && iv[0] < out.get(out.size() - 1)[1]) {
            int[] last = out.get(out.size() - 1);
            last[1] = Math.max(last[1], iv[1]);
        } else {
            out.add(new int[]{iv[0], iv[1]});
        }
    }
    return out.toArray(new int[0][]);
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. The sort is wrong · B. `iv[0] < last[1]` treats intervals that touch (`[1, 4]` and `[4, 5]`) as separate, but the spec says they merge · C. `clone()` is a deep copy · D. `Math.max` is wrong | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Intervals — Merge Intervals that changes the caller's data

Pattern: **Intervals**. Bug themes for this pattern: not sorting, `<` vs `<=` for touching intervals, mutating the input.

```java
int[][] merge(int[][] intervals) {
    Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
    List<int[]> out = new ArrayList<>();
    for (int[] iv : intervals) {
        if (!out.isEmpty() && iv[0] <= out.get(out.size() - 1)[1]) {
            int[] last = out.get(out.size() - 1);
            last[1] = Math.max(last[1], iv[1]);
        } else {
            out.add(iv);
        }
    }
    return out.toArray(new int[0][]);
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. The merged result is wrong · B. It sorts the caller's array in place **and** puts the caller's own `int[]` objects into the output, then changes them (`last[1] = …`), so the input is silently modified · C. It should use `LinkedList` · D. Nothing is wrong | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Intervals — Meeting Rooms II frees a room too late

Pattern: **Intervals**. Bug themes for this pattern: not sorting, `<` vs `<=` for touching intervals, mutating the input.

```java
// Minimum rooms. A meeting ending at t frees its room for one starting at t.
int minMeetingRooms(int[][] meetings) {
    int[][] m = meetings.clone();
    Arrays.sort(m, (a, b) -> Integer.compare(a[0], b[0]));
    PriorityQueue<Integer> ends = new PriorityQueue<>();
    for (int[] mt : m) {
        if (!ends.isEmpty() && ends.peek() < mt[0]) ends.poll();
        ends.offer(mt[1]);
    }
    return ends.size();
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. It should sort by end · B. A room whose meeting ends exactly when the next starts isn't reused (`<` instead of `<=`) · C. The heap should be a max-heap · D. It should return the number of polls | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Bit Manipulation — Counting set bits with >>

Pattern: **Bit Manipulation**. Bug themes for this pattern: `>>` vs `>>>`, `&` precedence, `int` vs `long` masks.

```java
// Number of 1 bits in n, treating n as 32 unsigned bits.
int hammingWeight(int n) {
    int count = 0;
    while (n != 0) {
        count += n & 1;
        n >>= 1;
    }
    return count;
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. `n & 1` should be `n \| 1` · B. `>>` is an **arithmetic** shift: for negative `n` it copies the sign bit in from the left, so `n` never reaches 0 · C. The loop should run while `n > 0` · D. `count` should be `long` | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Bit Manipulation — Counting Bits with + and & precedence

Pattern: **Bit Manipulation**. Bug themes for this pattern: `>>` vs `>>>`, `&` precedence, `int` vs `long` masks.

```java
// bits[i] = number of 1 bits in i, for 0 <= i <= n.
int[] countBits(int n) {
    int[] bits = new int[n + 1];
    for (int i = 1; i <= n; i++) bits[i] = bits[i >> 1] + i & 1;
    return bits;
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. `i >> 1` should be `i >>> 1` · B. In Java, `+` binds tighter than `&`, so this computes `(bits[i >> 1] + i) & 1`, which is always 0 or 1 · C. The array is one too short · D. `bits[0]` must be set to 1 | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Bit Manipulation — Long bit count with an int mask

Pattern: **Bit Manipulation**. Bug themes for this pattern: `>>` vs `>>>`, `&` precedence, `int` vs `long` masks.

```java
// Count the 1 bits in a long.
int bitCountLong(long x) {
    int count = 0;
    for (int i = 0; i < 64; i++)
        if ((x & (1 << i)) != 0) count++;
    return count;
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. The loop should go to 63 · B. `1 << i` is an `int` shift: Java masks the distance to 5 bits (`1 << 32 == 1`), and `1 << 31` is negative, so it sign-extends to a long with bits 31–63 set · C. `!= 0` should be `> 0` · D. `count` overflows | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

### Bit Manipulation — Midpoint with + and >> precedence

Pattern: **Bit Manipulation**. Bug themes for this pattern: `>>` vs `>>>`, `&` precedence, `int` vs `long` masks.

```java
// Return the index of target in sorted nums, or -1.
int search(int[] nums, int target) {
    int lo = 0, hi = nums.length - 1;
    while (lo <= hi) {
        int mid = lo + (hi - lo) >> 1;
        if (nums[mid] == target) return mid;
        if (nums[mid] < target) lo = mid + 1; else hi = mid - 1;
    }
    return -1;
}
```

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| B1 | What is the bug in this snippet? A. The loop should be `lo < hi` · B. `+` binds tighter than `>>`, so this is `(lo + (hi - lo)) >> 1` = `hi >> 1`, which ignores `lo` · C. `>>` should be `>>>` · D. `hi` should start at `nums.length` | Pattern snippets (not asked yet) | | ⬜ |
| B2 | Give one test input that exposes the bug: what does this code return (or throw), and what should it return? | Pattern snippets (not asked yet) | | ⬜ |
| B3 | Write the smallest fix, and explain why it works. | Pattern snippets (not asked yet) | | ⬜ |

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

### Labs Chapter 4 — Dependency injection

From `chapters/04-dependency-injection/TASKS.md` (🎤 Interview task, ❓ letters-only checks) and `interview-answer.md`. Written into the labs, not asked in chat yet. Items that repeat a question already in this bank are left out.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| I1 | Why is constructor injection preferred over field injection? Give two reasons. | Labs Ch 4 TASKS (not asked yet) | | ⬜ |
| I2 | There are two FeePolicy beans. How does Spring decide which one to inject, and what happens if it cannot decide? | Labs Ch 4 TASKS (not asked yet) | | ⬜ |
| I3 | Two services need each other through their constructors. What happens at startup, and how do you fix it properly? | Labs Ch 4 TASKS (not asked yet) | | ⬜ |
| K1 | Two `FeePolicy` beans, no `@Primary`, no `@Qualifier`, parameter named `fees`. At startup: A. Spring picks the first one registered · B. startup fails with `NoUniqueBeanDefinitionException` · C. `null` is injected | Labs Ch 4 TASKS (not asked yet) | | ⬜ |
| K2 | A class has exactly one constructor. Does it need `@Autowired`? A. yes, always · B. no, Spring uses the only constructor · C. only if it has 2+ parameters | Labs Ch 4 TASKS (not asked yet) | | ⬜ |
| K3 | `List<Notifier>` with `@Order(2) Email`, `@Order(1) Sms`, and `Push` with no `@Order`. The list is: A. `[Email, Sms, Push]` · B. `[Sms, Email, Push]` · C. random | Labs Ch 4 TASKS (not asked yet) | | ⬜ |

### Labs Chapter 5 — Configuration and profiles

From `chapters/05-configuration-and-profiles/TASKS.md` (🎤 Interview task, ❓ letters-only checks) and `interview-answer.md`. Written into the labs, not asked in chat yet. Items that repeat a question already in this bank are left out.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| I1 | When do you use @Value and when @ConfigurationProperties? What does validation add? | Labs Ch 5 TASKS (not asked yet) | | ⬜ |
| I2 | How does the same jar use a different database in prod without a code change? Mention profiles and precedence. | Labs Ch 5 TASKS (not asked yet) | | ⬜ |
| I3 | What does an active profile add, and what does it NOT do? | Labs Ch 5 TASKS (not asked yet) | | ⬜ |
| K1 | `application.properties` has `ledgerly.transfer.daily-limit=200000`, `application-prod.properties` has `100000`, and you run with `--spring.profiles.active=prod --ledgerly.transfer.daily-limit=150000`. The limit is: A. 200000 · B. 100000 · C. 150000 | Labs Ch 5 TASKS (not asked yet) | | ⬜ |
| K2 | With `prod` active, a key only in `application.properties` is: A. ignored · B. still used · C. an error | Labs Ch 5 TASKS (not asked yet) | | ⬜ |
| K3 | `@Value("${ledgerly.bank-nmae:Ledgerly}")` (typo) at startup: A. fails · B. starts with `Ledgerly` and nobody notices · C. starts with `null` | Labs Ch 5 TASKS (not asked yet) | | ⬜ |

### Labs Chapter 6 — How auto-configuration works

From `chapters/06-how-auto-configuration-works/TASKS.md` (🎤 Interview task, ❓ letters-only checks) and `interview-answer.md`. Written into the labs, not asked in chat yet. Items that repeat a question already in this bank are left out.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| I1 | Where does Spring Boot find its auto-configuration classes? (Not component scanning: what then?) | Labs Ch 6 TASKS (not asked yet) | | ⬜ |
| I2 | Which conditions decide whether the DataSource bean is created? Name at least two. | Labs Ch 6 TASKS (not asked yet) | | ⬜ |
| I3 | What happens when you define your own DataSource bean, and how would you check why a default did or did not apply? | Labs Ch 6 TASKS (not asked yet) | | ⬜ |
| K1 | You add your own `AuditSink` bean. The starter's `auditSink()`: A. is created too, and startup fails with "found 2" · B. backs off · C. replaces yours | Labs Ch 6 TASKS (not asked yet) | | ⬜ |
| K2 | Auto-configuration classes are found by: A. component scanning from the main class · B. the `AutoConfiguration.imports` files · C. `application.properties` | Labs Ch 6 TASKS (not asked yet) | | ⬜ |
| K3 | The config class "did not match". Its `@Bean` methods are: A. matched · B. did not match · C. not evaluated | Labs Ch 6 TASKS (not asked yet) | | ⬜ |

### Labs Chapter 7 — The bean lifecycle

From `chapters/07-the-bean-lifecycle/TASKS.md` (🎤 Interview task, ❓ letters-only checks) and `interview-answer.md`. Written into the labs, not asked in chat yet. Items that repeat a question already in this bank are left out.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| I1 | Walk through a singleton bean's life, from creation to destruction. Where do @PostConstruct and @PreDestroy fit, and why not do setup in the constructor? | Labs Ch 7 TASKS (not asked yet) | | ⬜ |
| I2 | What is a BeanPostProcessor, and how does Spring use one to give you a proxy? Why does calling a proxied method from inside the same class skip the proxy? | Labs Ch 7 TASKS (not asked yet) | | ⬜ |
| I3 | Does Spring destroy prototype beans? | Labs Ch 7 TASKS (not asked yet) | | ⬜ |
| K1 | Which runs first? A. `afterPropertiesSet` · B. `@PostConstruct` · C. `initMethod` | Labs Ch 7 TASKS (not asked yet) | | ⬜ |
| K2 | A prototype bean has a `@PreDestroy` method. On `context.close()` Spring: A. calls it once per instance · B. does not call it · C. calls it once | Labs Ch 7 TASKS (not asked yet) | | ⬜ |
| K3 | `@Transactional save()` is called from `saveAll()` in the **same** class. The transaction for `save()`: A. starts · B. does not start, the call skips the proxy | Labs Ch 7 TASKS (not asked yet) | | ⬜ |

### Labs Chapter 8 — How Spring handles requests

From `chapters/08-how-spring-handles-requests/TASKS.md` (🎤 Interview task, ❓ letters-only checks) and `interview-answer.md`. Written into the labs, not asked in chat yet. Items that repeat a question already in this bank are left out.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| I1 | Walk through what the DispatcherServlet does with one request, from handler mapping to the response body. | Labs Ch 8 TASKS (not asked yet) | | ⬜ |
| I2 | When several mappings match one URL, how does Spring choose? What do produces, consumes, params and headers add? | Labs Ch 8 TASKS (not asked yet) | | ⬜ |
| I3 | What do 404, 405, 406 and 415 each tell you, and which one means the path exists? | Labs Ch 8 TASKS (not asked yet) | | ⬜ |
| K1 | `POST /fee` where only `@GetMapping("/fee")` exists: A. 404 · B. 405 · C. 400 | Labs Ch 8 TASKS (not asked yet) | | ⬜ |
| K2 | `GET /accounts/dormant` with mappings `/accounts/{number}` and `/accounts/dormant`: A. `{number}` wins, it was declared first · B. `/accounts/dormant` wins, it is more specific · C. startup fails | Labs Ch 8 TASKS (not asked yet) | | ⬜ |
| K3 | `POST /transfers` with `Content-Type: text/plain` and `consumes = "application/json"`: A. 400 · B. 406 · C. 415 | Labs Ch 8 TASKS (not asked yet) | | ⬜ |

### Labs Chapter 9 — Requests and responses

From `chapters/09-requests-and-responses/TASKS.md` (🎤 Interview task, ❓ letters-only checks) and `interview-answer.md`. Written into the labs, not asked in chat yet. Items that repeat a question already in this bank are left out.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| I2 | Which status and headers should 'create', 'delete' and 'read' answer, and why is ResponseEntity useful? | Labs Ch 9 TASKS (not asked yet) | | ⬜ |
| I3 | What decides whether the request and response are JSON, and what happens when a client sends text/plain or an unknown field? | Labs Ch 9 TASKS (not asked yet) | | ⬜ |
| K1 | A successful `POST /accounts` should answer: A. 200 + body · B. 201 + `Location` + body · C. 204 | Labs Ch 9 TASKS (not asked yet) | | ⬜ |
| K3 | A record field `internalRef` with `@JsonIgnore`: A. written as `null` · B. not written at all · C. written as `"***"` | Labs Ch 9 TASKS (not asked yet) | | ⬜ |

### Labs Chapter 10 — Layers and DTOs

From `chapters/10-layers-and-dtos/TASKS.md` (🎤 Interview task, ❓ letters-only checks) and `interview-answer.md`. Written into the labs, not asked in chat yet. Items that repeat a question already in this bank are left out.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| I1 | What is each layer's one job: controller, service, repository? | Labs Ch 10 TASKS (not asked yet) | | ⬜ |
| I3 | Why should a business rule like the PAN check live in the service, and how does that change your tests? | Labs Ch 10 TASKS (not asked yet) | | ⬜ |
| K1 | A new field `kycScore` is added to `Customer`. With a DTO, the JSON: A. gains `kycScore` · B. stays the same | Labs Ch 10 TASKS (not asked yet) | | ⬜ |
| K2 | The best place for "PAN must match `[A-Z]{5}[0-9]{4}[A-Z]`": A. controller · B. service · C. repository | Labs Ch 10 TASKS (not asked yet) | | ⬜ |
| K3 | Testing the duplicate-PAN rule with the rule in the service needs: A. MockMvc · B. a running server · C. plain `new CustomerService(...)` | Labs Ch 10 TASKS (not asked yet) | | ⬜ |

### Labs Chapter 11 — Updating and deleting

From `chapters/11-updating-and-deleting/TASKS.md` (🎤 Interview task, ❓ letters-only checks) and `interview-answer.md`. Written into the labs, not asked in chat yet. Items that repeat a question already in this bank are left out.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| I3 | How do you stop one person's update from silently overwriting another's? | Labs Ch 11 TASKS (not asked yet) | | ⬜ |
| K1 | `PUT /payees/1` with no `nickname` when it was "Landlord": A. stays "Landlord" · B. becomes `null` · C. 400 | Labs Ch 11 TASKS (not asked yet) | | ⬜ |
| K2 | Which is **not** idempotent? A. PUT · B. DELETE · C. POST | Labs Ch 11 TASKS (not asked yet) | | ⬜ |
| K3 | The client sends `If-Match: "1"` but the payee is at version 2: A. 409 · B. 412 · C. 200 and overwrite | Labs Ch 11 TASKS (not asked yet) | | ⬜ |

### Labs Chapter 12 — Validating input

From `chapters/12-validating-input/TASKS.md` (🎤 Interview task, ❓ letters-only checks) and `interview-answer.md`. Written into the labs, not asked in chat yet. Items that repeat a question already in this bank are left out.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| I2 | Why does a rule inside a nested object (the beneficiary) not run by default, and how do you fix it? | Labs Ch 12 TASKS (not asked yet) | | ⬜ |
| I3 | How do you validate a path variable or query parameter, and why does a custom validator return true for null? | Labs Ch 12 TASKS (not asked yet) | | ⬜ |
| K1 | `@Positive long amount` but the parameter has no `@Valid`. `amount: 0` gives: A. 400 · B. the method runs with 0 | Labs Ch 12 TASKS (not asked yet) | | ⬜ |
| K2 | `@Max(200_000)` and `amount: 200000`: A. valid · B. 400 | Labs Ch 12 TASKS (not asked yet) | | ⬜ |
| K3 | A body error and a `@RequestParam` error throw: A. the same exception · B. `MethodArgumentNotValidException` vs `HandlerMethodValidationException` | Labs Ch 12 TASKS (not asked yet) | | ⬜ |

### Labs Chapter 13 — Handling errors

From `chapters/13-handling-errors/TASKS.md` (🎤 Interview task, ❓ letters-only checks) and `interview-answer.md`. Written into the labs, not asked in chat yet. Items that repeat a question already in this bank are left out.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| I1 | How do you give every failure one error body in Spring, and which status do you use for an unknown account and for insufficient funds? | Labs Ch 13 TASKS (not asked yet) | | ⬜ |
| I3 | When two handlers could match, which one runs? | Labs Ch 13 TASKS (not asked yet) | | ⬜ |
| K1 | Handlers exist for `RuntimeException` and `InsufficientFundsException`. Insufficient funds runs: A. `RuntimeException` · B. `InsufficientFundsException` · C. both | Labs Ch 13 TASKS (not asked yet) | | ⬜ |
| K3 | Valid JSON, but the account is short by ₹8,000. Best status: A. 400 · B. 422 · C. 500 | Labs Ch 13 TASKS (not asked yet) | | ⬜ |

### Labs Chapter 14 — Filters and interceptors

From `chapters/14-filters-and-interceptors/TASKS.md` (🎤 Interview task, ❓ letters-only checks) and `interview-answer.md`. Written into the labs, not asked in chat yet. Items that repeat a question already in this bank are left out.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| I1 | Where does a servlet Filter run, where does a HandlerInterceptor run, and which would you use for a correlation id and for a per-endpoint check? | Labs Ch 14 TASKS (not asked yet) | | ⬜ |
| I2 | How do you put a correlation id on every log line, and why must you clear it? | Labs Ch 14 TASKS (not asked yet) | | ⬜ |
| I3 | How do you control which filter runs first, and why can't a @RestControllerAdvice handle an exception thrown in a filter? | Labs Ch 14 TASKS (not asked yet) | | ⬜ |
| K1 | You need the name of the controller method that will run. Use: A. a servlet filter · B. a `HandlerInterceptor` | Labs Ch 14 TASKS (not asked yet) | | ⬜ |
| K2 | `CorrelationIdFilter` has order 5, `AccessLogFilter` order 2. The access log line shows: A. `cid=r-77` · B. `cid=null` | Labs Ch 14 TASKS (not asked yet) | | ⬜ |
| K3 | A filter throws `IllegalStateException`. Your `@RestControllerAdvice` catch-all: A. handles it · B. never sees it | Labs Ch 14 TASKS (not asked yet) | | ⬜ |

### Labs Chapter 15 — Plain SQL with JdbcClient

From `chapters/15-plain-sql-with-jdbcclient/TASKS.md` (🎤 Interview task, ❓ letters-only checks) and `interview-answer.md`. Written into the labs, not asked in chat yet. Items that repeat a question already in this bank are left out.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| I1 | How do you run a select, an insert and an update with JdbcClient, and how do you get the generated id back? | Labs Ch 15 TASKS (not asked yet) | | ⬜ |
| I2 | Why is concatenating input into SQL dangerous, and what does a named parameter change? | Labs Ch 15 TASKS (not asked yet) | | ⬜ |
| I3 | Why check the update count, and how do you make a withdrawal that never overdraws? | Labs Ch 15 TASKS (not asked yet) | | ⬜ |
| K1 | `update account set balance = balance + 500 where number = 'ACC-9'` (no such row) returns: A. 1 · B. 0 · C. an exception | Labs Ch 15 TASKS (not asked yet) | | ⬜ |
| K2 | `where owner like '%:pattern%'` with `.param("pattern", "Asha")` finds: A. ACC-1 and ACC-3 · B. nothing | Labs Ch 15 TASKS (not asked yet) | | ⬜ |
| K3 | Which is safe? A. `"where number = '" + n + "'"` · B. `"where number = :n"` + `.param("n", n)` | Labs Ch 15 TASKS (not asked yet) | | ⬜ |

### Labs Chapter 16 — JPA entities

From `chapters/16-jpa-entities/TASKS.md` (🎤 Interview task, ❓ letters-only checks) and `interview-answer.md`. Written into the labs, not asked in chat yet. Items that repeat a question already in this bank are left out.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| I1 | What makes a class a JPA entity, and why does it need a no-arg constructor? | Labs Ch 16 TASKS (not asked yet) | | ⬜ |
| I2 | Why store an enum with EnumType.STRING and money as BigDecimal? | Labs Ch 16 TASKS (not asked yet) | | ⬜ |
| I3 | How do you write equals and hashCode for an entity with a generated id? | Labs Ch 16 TASKS (not asked yet) | | ⬜ |
| K1 | `AccountType { SAVINGS, CURRENT }` with no `@Enumerated`. A CURRENT account's column holds: A. `CURRENT` · B. `1` | Labs Ch 16 TASKS (not asked yet) | | ⬜ |
| K2 | `hashCode()` returns `Objects.hash(id)`. New account in a `HashSet`, then `persist`. `set.contains(account)`: A. true · B. false | Labs Ch 16 TASKS (not asked yet) | | ⬜ |
| K3 | Which survives `0.10 + 0.20 == 0.30`? A. `double` · B. `BigDecimal` with `add` | Labs Ch 16 TASKS (not asked yet) | | ⬜ |

### Labs Chapter 17 — Repositories and query methods

From `chapters/17-repositories-and-query-methods/TASKS.md` (🎤 Interview task, ❓ letters-only checks) and `interview-answer.md`. Written into the labs, not asked in chat yet. Items that repeat a question already in this bank are left out.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| I1 | What does JpaRepository give you, and how does a derived query method like findByCustomerIdAndBalanceGreaterThan work? | Labs Ch 17 TASKS (not asked yet) | | ⬜ |
| I2 | When do you switch to @Query, and how is JPQL different from SQL? | Labs Ch 17 TASKS (not asked yet) | | ⬜ |
| I3 | What do @Modifying and clearAutomatically do for a bulk update? | Labs Ch 17 TASKS (not asked yet) | | ⬜ |
| K1 | `findByCustomerIdAndBalanceGreaterThan(7, 15000)` with balances 52000, 15000, 900: A. 1 account · B. 2 accounts | Labs Ch 17 TASKS (not asked yet) | | ⬜ |
| K2 | `@Query("select a from accounts a")`: A. works · B. fails at startup (no entity named `accounts`) | Labs Ch 17 TASKS (not asked yet) | | ⬜ |
| K3 | ACC-1 is loaded, then `freezeAllOfCustomer(7)` runs with plain `@Modifying`. `findByNumber("ACC-1")` in the same transaction says: A. FROZEN · B. ACTIVE | Labs Ch 17 TASKS (not asked yet) | | ⬜ |

### Labs Chapter 18 — Pagination and sorting

From `chapters/18-pagination-and-sorting/TASKS.md` (🎤 Interview task, ❓ letters-only checks) and `interview-answer.md`. Written into the labs, not asked in chat yet. Items that repeat a question already in this bank are left out.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| I1 | How do you page and sort a query in Spring Data, and what do Page and Pageable give you? | Labs Ch 18 TASKS (not asked yet) | | ⬜ |
| I2 | When is a Slice better than a Page? | Labs Ch 18 TASKS (not asked yet) | | ⬜ |
| I3 | Why must a user-supplied sort property be checked, and what else do you limit? | Labs Ch 18 TASKS (not asked yet) | | ⬜ |
| K1 | 45 rows, size 20. `?page=2` returns: A. rows 21–40 · B. rows 41–45 | Labs Ch 18 TASKS (not asked yet) | | ⬜ |
| K2 | Which runs a `count` query? A. `Page` · B. `Slice` · C. both | Labs Ch 18 TASKS (not asked yet) | | ⬜ |
| K3 | `?sort=password,asc` on an entity without that field, no whitelist: A. 400 · B. 500 with a "No property" message | Labs Ch 18 TASKS (not asked yet) | | ⬜ |

### Labs Chapter 19 — Projections and aggregations

From `chapters/19-projections-and-aggregations/TASKS.md` (🎤 Interview task, ❓ letters-only checks) and `interview-answer.md`. Written into the labs, not asked in chat yet. Items that repeat a question already in this bank are left out.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| I1 | How do you read only a few columns with Spring Data, and what kinds of projections are there? | Labs Ch 19 TASKS (not asked yet) | | ⬜ |
| I2 | How do you compute totals per category in the database, and what happens with SUM over no rows? | Labs Ch 19 TASKS (not asked yet) | | ⬜ |
| I3 | When would you use a native query instead of JPQL, and what do you give up? | Labs Ch 19 TASKS (not asked yet) | | ⬜ |
| K1 | `select sum(t.amount) from Txn t where t.accountNumber = 'ACC-9'` (no rows) returns: A. 0 · B. null | Labs Ch 19 TASKS (not asked yet) | | ⬜ |
| K2 | `List<TxnLine> findByAccountNumber(...)` selects: A. every column · B. only the getters' columns | Labs Ch 19 TASKS (not asked yet) | | ⬜ |
| K3 | In a native query you write: A. `Txn` and `accountNumber` · B. `txn` and `account_number` | Labs Ch 19 TASKS (not asked yet) | | ⬜ |

### Labs Chapter 20 — Entity relationships

From `chapters/20-entity-relationships/TASKS.md` (🎤 Interview task, ❓ letters-only checks) and `interview-answer.md`. Written into the labs, not asked in chat yet. Items that repeat a question already in this bank are left out.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| I1 | How do you map one customer with many accounts in JPA, and which side owns the relationship? | Labs Ch 20 TASKS (not asked yet) | | ⬜ |
| I2 | What does mappedBy do, and why do you need a helper method like addAccount? | Labs Ch 20 TASKS (not asked yet) | | ⬜ |
| I3 | Why does serialising a bidirectional relationship loop, and how do you stop it? | Labs Ch 20 TASKS (not asked yet) | | ⬜ |
| K1 | Which table holds `customer_id`? A. `customer` · B. `account` | Labs Ch 20 TASKS (not asked yet) | | ⬜ |
| K2 | `customer.getAccounts().add(acc)` only, then persist `acc`. `customer_id` is: A. set · B. null | Labs Ch 20 TASKS (not asked yet) | | ⬜ |
| K3 | `@OneToMany` without `mappedBy` next to a `@ManyToOne`: A. one relationship · B. two, plus a join table | Labs Ch 20 TASKS (not asked yet) | | ⬜ |

### Labs Chapter 21 — Cascading and transactions

From `chapters/21-cascading-and-transactions/TASKS.md` (🎤 Interview task, ❓ letters-only checks) and `interview-answer.md`. Written into the labs, not asked in chat yet. Items that repeat a question already in this bank are left out.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| I1 | How do cascade and orphanRemoval work on a parent like Customer with its payees? | Labs Ch 21 TASKS (not asked yet) | | ⬜ |
| I2 | What does @Transactional do for a transfer, and which exceptions roll it back by default? | Labs Ch 21 TASKS (not asked yet) | | ⬜ |
| I3 | Why does @Transactional on a method called from the same class do nothing, and how do you fix it? | Labs Ch 21 TASKS (not asked yet) | | ⬜ |
| K1 | `@Transactional` method debits, then throws `IOException` (checked). The debit is: A. rolled back · B. committed | Labs Ch 21 TASKS (not asked yet) | | ⬜ |
| K2 | `payAll` calls `this.payOne(p)`, and `payOne` is `@Transactional`. `payOne` runs: A. in a new transaction · B. with no transaction | Labs Ch 21 TASKS (not asked yet) | | ⬜ |
| K3 | A payee is removed from `customer.getPayees()` with `orphanRemoval = true`. At commit the row is: A. deleted · B. kept with `customer_id` null | Labs Ch 21 TASKS (not asked yet) | | ⬜ |

### Labs Chapter 22 — The persistence context

From `chapters/22-the-persistence-context/TASKS.md` (🎤 Interview task, ❓ letters-only checks) and `interview-answer.md`. Written into the labs, not asked in chat yet. Items that repeat a question already in this bank are left out.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| I1 | What are the entity states, and why does changing a managed entity update the database without save? | Labs Ch 22 TASKS (not asked yet) | | ⬜ |
| I2 | What is the first-level cache? | Labs Ch 22 TASKS (not asked yet) | | ⬜ |
| I3 | What is a detached entity, how do merge and save treat it, and when does a flush happen? | Labs Ch 22 TASKS (not asked yet) | | ⬜ |
| K1 | In a `@Transactional` method you load ACC-1 and call `setOwner("X")`, no `save`. At commit: A. nothing · B. one `UPDATE` | Labs Ch 22 TASKS (not asked yet) | | ⬜ |
| K2 | `findById(1)` twice in one transaction sends: A. 1 select · B. 2 selects | Labs Ch 22 TASKS (not asked yet) | | ⬜ |
| K3 | `Account m = repo.save(detached); detached.setOwner("Y");` in the same transaction. "Y" is: A. saved · B. not saved | Labs Ch 22 TASKS (not asked yet) | | ⬜ |

### Labs Chapter 23 — Fetching and the N+1 problem

From `chapters/23-fetching-and-the-n-plus-1-problem/TASKS.md` (🎤 Interview task, ❓ letters-only checks) and `interview-answer.md`. Written into the labs, not asked in chat yet. Items that repeat a question already in this bank are left out.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| I1 | What is the N+1 problem, and how do you spot it? | Labs Ch 23 TASKS (not asked yet) | | ⬜ |
| I2 | How do JOIN FETCH, @EntityGraph and @BatchSize fix it, and when would you pick each? | Labs Ch 23 TASKS (not asked yet) | | ⬜ |
| I3 | Why do you get a LazyInitializationException, and why do many teams turn off open-session-in-view instead of relying on it? | Labs Ch 23 TASKS (not asked yet) | | ⬜ |
| K1 | 200 accounts, each shows its customer's name, no fetch plan. Selects: A. 1 · B. 201 (at most) | Labs Ch 23 TASKS (not asked yet) | | ⬜ |
| K2 | `@BatchSize(size = 50)`, 200 customers, touch every customer's accounts. Selects: A. 1 + 200 · B. 1 + 4 | Labs Ch 23 TASKS (not asked yet) | | ⬜ |
| K3 | `getAccounts().size()` after the repository call returned, outside a transaction, OSIV off: A. works · B. `LazyInitializationException` | Labs Ch 23 TASKS (not asked yet) | | ⬜ |

### Labs Chapter 24 — Spring Security basics

From `chapters/24-spring-security-basics/TASKS.md` (🎤 Interview task, ❓ letters-only checks) and `interview-answer.md`. Written into the labs, not asked in chat yet. Items that repeat a question already in this bank are left out.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| I1 | What is the difference between authentication and authorization, and between 401 and 403? | Labs Ch 24 TASKS (not asked yet) | | ⬜ |
| I2 | How do you configure which URLs need which role, and why does the order of requestMatchers matter? | Labs Ch 24 TASKS (not asked yet) | | ⬜ |
| I3 | Why do you disable CSRF for a stateless token or Basic-auth API, and when must you keep it? | Labs Ch 24 TASKS (not asked yet) | | ⬜ |
| K1 | asha (USER) calls `/admin/audit`: A. 401 · B. 403 | Labs Ch 24 TASKS (not asked yet) | | ⬜ |
| K2 | Rules: `/accounts/**` authenticated, then `/accounts/rates` permitAll. Anonymous `/accounts/rates`: A. 200 · B. 401 | Labs Ch 24 TASKS (not asked yet) | | ⬜ |
| K3 | `hasRole("ADMIN")` matches the authority: A. `ADMIN` · B. `ROLE_ADMIN` | Labs Ch 24 TASKS (not asked yet) | | ⬜ |

### Labs Chapter 25 — Users from the database

From `chapters/25-users-from-the-database/TASKS.md` (🎤 Interview task, ❓ letters-only checks) and `interview-answer.md`. Written into the labs, not asked in chat yet. Items that repeat a question already in this bank are left out.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| I1 | How does Spring Security load a user from your database during login? | Labs Ch 25 TASKS (not asked yet) | | ⬜ |
| I2 | How should passwords be stored, and why BCrypt rather than SHA-256 or plain text? | Labs Ch 25 TASKS (not asked yet) | | ⬜ |
| I3 | Why is the error for an unknown user the same as for a wrong password, and what must never appear in logs? | Labs Ch 25 TASKS (not asked yet) | | ⬜ |
| K1 | `encoder.encode("asha-pass")` called twice gives: A. the same string · B. two different strings | Labs Ch 25 TASKS (not asked yet) | | ⬜ |
| K2 | Unknown username at login, default `DaoAuthenticationProvider`. The caller sees: A. `UsernameNotFoundException` · B. `Bad credentials` | Labs Ch 25 TASKS (not asked yet) | | ⬜ |
| K3 | Why BCrypt over SHA-256? A. shorter output · B. salted and deliberately slow | Labs Ch 25 TASKS (not asked yet) | | ⬜ |

### Labs Chapter 26 — JWT fundamentals

From `chapters/26-jwt-fundamentals/TASKS.md` (🎤 Interview task, ❓ letters-only checks) and `interview-answer.md`. Written into the labs, not asked in chat yet. Items that repeat a question already in this bank are left out.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| I1 | What are the three parts of a JWT, and how is an HS256 token signed and verified? | Labs Ch 26 TASKS (not asked yet) | | ⬜ |
| I2 | Is a JWT encrypted? What may and may not go in the payload? | Labs Ch 26 TASKS (not asked yet) | | ⬜ |
| I3 | Which checks must a server always do when it receives a JWT? | Labs Ch 26 TASKS (not asked yet) | | ⬜ |
| K1 | Someone copies a Ledgerly JWT from a log. Without the secret they can: A. read the claims · B. nothing | Labs Ch 26 TASKS (not asked yet) | | ⬜ |
| K2 | They change `"sub":"asha"` to `"sub":"ops"` and keep the signature. The server: A. accepts · B. rejects (bad signature) | Labs Ch 26 TASKS (not asked yet) | | ⬜ |
| K3 | `exp` = 1795515300, now = 1795515300. The token is: A. valid · B. expired | Labs Ch 26 TASKS (not asked yet) | | ⬜ |

### Labs Chapter 27 — JWT login and the JWT filter

From `chapters/27-jwt-login-and-the-jwt-filter/TASKS.md` (🎤 Interview task, ❓ letters-only checks) and `interview-answer.md`. Written into the labs, not asked in chat yet. Items that repeat a question already in this bank are left out.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| I1 | Walk through a JWT login: what does /auth/login do, and what does every later request do? | Labs Ch 27 TASKS (not asked yet) | | ⬜ |
| I2 | Where does the JWT filter go in the security chain, and what does it put in the SecurityContext? | Labs Ch 27 TASKS (not asked yet) | | ⬜ |
| I3 | How should the filter react to a missing, expired or forged token, and why can't it just throw? | Labs Ch 27 TASKS (not asked yet) | | ⬜ |
| K1 | Request without `Authorization` reaches the JWT filter. It should: A. answer 401 · B. continue; the rules decide | Labs Ch 27 TASKS (not asked yet) | | ⬜ |
| K2 | The filter is not in the chain (no `addFilterBefore`), but the token is valid. `/me` returns: A. 200 · B. 401 | Labs Ch 27 TASKS (not asked yet) | | ⬜ |
| K3 | Where does the user live during a request? A. the HTTP session · B. `SecurityContextHolder` (per request, stateless) | Labs Ch 27 TASKS (not asked yet) | | ⬜ |

### Labs Chapter 28 — Roles and authorities

From `chapters/28-roles-and-authorities/TASKS.md` (🎤 Interview task, ❓ letters-only checks) and `interview-answer.md`. Written into the labs, not asked in chat yet. Items that repeat a question already in this bank are left out.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| I1 | What is the difference between a role and an authority in Spring Security, and what does the ROLE_ prefix do? | Labs Ch 28 TASKS (not asked yet) | | ⬜ |
| I2 | When would you use hasAuthority instead of hasRole? | Labs Ch 28 TASKS (not asked yet) | | ⬜ |
| I3 | What do you gain and lose by putting authorities into the JWT, and what does a role hierarchy do? | Labs Ch 28 TASKS (not asked yet) | | ⬜ |
| K1 | User has `ROLE_TELLER`. Which rule lets them in? A. `hasAuthority("TELLER")` · B. `hasRole("TELLER")` | Labs Ch 28 TASKS (not asked yet) | | ⬜ |
| K2 | Ops (only `ROLE_ADMIN`, hierarchy ADMIN > TELLER) calls a `hasAuthority("report:read")` endpoint: A. 200 · B. 403 | Labs Ch 28 TASKS (not asked yet) | | ⬜ |
| K3 | You remove `transfer:write` from asha in the database. Her 15-minute token issued a minute ago: A. stops working at once · B. still works until it expires | Labs Ch 28 TASKS (not asked yet) | | ⬜ |

### Labs Chapter 29 — Method security

From `chapters/29-method-security/TASKS.md` (🎤 Interview task, ❓ letters-only checks) and `interview-answer.md`. Written into the labs, not asked in chat yet. Items that repeat a question already in this bank are left out.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| I1 | How does method security work in Spring, and what do @PreAuthorize and @PostAuthorize each do? | Labs Ch 29 TASKS (not asked yet) | | ⬜ |
| I2 | How do you write an ownership rule or a custom permission check, and how do you test it? | Labs Ch 29 TASKS (not asked yet) | | ⬜ |
| I3 | Why can a @PreAuthorize check be skipped, and how do you avoid that? | Labs Ch 29 TASKS (not asked yet) | | ⬜ |
| K1 | `@PreAuthorize` is on `close`, but `closeEmptyAccounts()` in the same class calls `this.close(3)` as a USER. Result: A. AccessDeniedException · B. account closed | Labs Ch 29 TASKS (not asked yet) | | ⬜ |
| K2 | The owner of an account is only known after loading it. Use: A. `@PreAuthorize` · B. `@PostAuthorize` | Labs Ch 29 TASKS (not asked yet) | | ⬜ |
| K3 | Method security denies a call made from a controller. The client gets: A. 500 · B. 403 | Labs Ch 29 TASKS (not asked yet) | | ⬜ |

### Labs Chapter 30 — Access and refresh tokens

From `chapters/30-access-and-refresh-tokens/TASKS.md` (🎤 Interview task, ❓ letters-only checks) and `interview-answer.md`. Written into the labs, not asked in chat yet. Items that repeat a question already in this bank are left out.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| I1 | Why use a short-lived access token together with a refresh token? | Labs Ch 30 TASKS (not asked yet) | | ⬜ |
| I2 | How do refresh-token rotation and reuse detection work, and how do you store refresh tokens? | Labs Ch 30 TASKS (not asked yet) | | ⬜ |
| I3 | What does logout mean for a stateless JWT, and how would you cut off a stolen access token? | Labs Ch 30 TASKS (not asked yet) | | ⬜ |
| K1 | Which token travels with every API call? A. access token · B. refresh token | Labs Ch 30 TASKS (not asked yet) | | ⬜ |
| K2 | A refresh token that was already used comes in again. Best reaction: A. issue a new pair anyway · B. revoke all the user's refresh tokens | Labs Ch 30 TASKS (not asked yet) | | ⬜ |
| K3 | After `/auth/logout`, the user's 15-minute access token: A. stops at once · B. works until it expires | Labs Ch 30 TASKS (not asked yet) | | ⬜ |

### Labs Chapter 31 — Security errors

From `chapters/31-security-errors/TASKS.md` (🎤 Interview task, ❓ letters-only checks) and `interview-answer.md`. Written into the labs, not asked in chat yet. Items that repeat a question already in this bank are left out.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| I1 | What is the difference between a 401 and a 403, and which Spring Security components produce each? | Labs Ch 31 TASKS (not asked yet) | | ⬜ |
| I2 | Why does @ControllerAdvice not handle authentication failures, and how do you customise those responses? | Labs Ch 31 TASKS (not asked yet) | | ⬜ |
| I3 | What goes wrong when a catch-all @ExceptionHandler meets method security, and how do you fix it? | Labs Ch 31 TASKS (not asked yet) | | ⬜ |
| K1 | A request with no credentials to a protected URL is answered by: A. `@ControllerAdvice` · B. the `AuthenticationEntryPoint` | Labs Ch 31 TASKS (not asked yet) | | ⬜ |
| K2 | A logged-in user without the role: A. 401 · B. 403 | Labs Ch 31 TASKS (not asked yet) | | ⬜ |
| K3 | A `@PreAuthorize` denial with a `@ExceptionHandler(Exception.class)` returning 500 and no other handler gives: A. 403 · B. 500 | Labs Ch 31 TASKS (not asked yet) | | ⬜ |

### Labs Chapter 32 — Caching

From `chapters/32-caching/TASKS.md` (🎤 Interview task, ❓ letters-only checks) and `interview-answer.md`. Written into the labs, not asked in chat yet. Items that repeat a question already in this bank are left out.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| I1 | How does Spring's cache abstraction work, and what do @Cacheable, @CachePut and @CacheEvict do? | Labs Ch 32 TASKS (not asked yet) | | ⬜ |
| I2 | How do you choose cache keys and conditions, and what goes wrong with them? | Labs Ch 32 TASKS (not asked yet) | | ⬜ |
| I3 | How do you keep cached data from going stale, and what are the common caching traps? | Labs Ch 32 TASKS (not asked yet) | | ⬜ |
| K1 | `rate("USD")` is called 3 times with `@Cacheable`. Upstream calls: A. 3 · B. 1 | Labs Ch 32 TASKS (not asked yet) | | ⬜ |
| K2 | Which annotation ALWAYS runs the method and stores its result? A. `@Cacheable` · B. `@CachePut` | Labs Ch 32 TASKS (not asked yet) | | ⬜ |
| K3 | `statement(1, lastMonth, "pdf")` then `("csv")` with the default key: A. one build · B. two builds | Labs Ch 32 TASKS (not asked yet) | | ⬜ |

### Labs Chapter 33 — Transactions and locking

From `chapters/33-transactions-and-locking/TASKS.md` (🎤 Interview task, ❓ letters-only checks) and `interview-answer.md`. Written into the labs, not asked in chat yet. Items that repeat a question already in this bank are left out.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| I1 | What is a lost update, and how do optimistic and pessimistic locking each prevent it? | Labs Ch 33 TASKS (not asked yet) | | ⬜ |
| I2 | When would you choose optimistic over pessimistic locking, and how do you handle an optimistic conflict? | Labs Ch 33 TASKS (not asked yet) | | ⬜ |
| I3 | Explain isolation levels and propagation, especially REQUIRES_NEW, in plain words. | Labs Ch 33 TASKS (not asked yet) | | ⬜ |
| K1 | Two transactions read version 3 and both update. With `@Version`: A. both succeed · B. the second gets an optimistic locking exception | Labs Ch 33 TASKS (not asked yet) | | ⬜ |
| K2 | The busiest account gets 50 updates a second. Better: A. optimistic + retry · B. pessimistic lock | Labs Ch 33 TASKS (not asked yet) | | ⬜ |
| K3 | The outer transaction rolls back after calling a `REQUIRES_NEW` method that committed. Its work: A. is rolled back too · B. stays | Labs Ch 33 TASKS (not asked yet) | | ⬜ |

### Labs Chapter 34 — AOP

From `chapters/34-aop/TASKS.md` (🎤 Interview task, ❓ letters-only checks) and `interview-answer.md`. Written into the labs, not asked in chat yet. Items that repeat a question already in this bank are left out.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| I1 | What are aspects, pointcuts and advice, and when would you use @Around instead of @Before or @AfterReturning? | Labs Ch 34 TASKS (not asked yet) | | ⬜ |
| I2 | How does Spring AOP apply an aspect at runtime, and what is the difference between JDK and CGLIB proxies? | Labs Ch 34 TASKS (not asked yet) | | ⬜ |
| I3 | Why does self-invocation or a final method skip the aspect, and which other Spring features have the same limits? | Labs Ch 34 TASKS (not asked yet) | | ⬜ |
| K1 | Which advice can change the return value or skip the method? A. `@AfterReturning` · B. `@Around` | Labs Ch 34 TASKS (not asked yet) | | ⬜ |
| K2 | `payroll` calls `this.transfer(...)` and `transfer` is `@Audited`. Audit lines written: A. one per transfer · B. none | Labs Ch 34 TASKS (not asked yet) | | ⬜ |
| K3 | Spring Boot advises a class with no interface using: A. a CGLIB subclass · B. a JDK dynamic proxy | Labs Ch 34 TASKS (not asked yet) | | ⬜ |

### Labs Chapter 35 — Calling other services with RestClient

From `chapters/35-calling-other-services-with-restclient/TASKS.md` (🎤 Interview task, ❓ letters-only checks) and `interview-answer.md`. Written into the labs, not asked in chat yet. Items that repeat a question already in this bank are left out.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| I1 | How do you call another service with RestClient, and how do you turn its error statuses into your own exceptions? | Labs Ch 35 TASKS (not asked yet) | | ⬜ |
| I2 | Why do timeouts matter, and which calls is it safe to retry? | Labs Ch 35 TASKS (not asked yet) | | ⬜ |
| I3 | How do you test a client like this without the real partner? | Labs Ch 35 TASKS (not asked yet) | | ⬜ |
| K1 | The partner answers 503 to a GET `/screen`. Reasonable: A. retry a few times · B. never retry | Labs Ch 35 TASKS (not asked yet) | | ⬜ |
| K2 | A POST `/reports` times out. Should Ledgerly resend it straight away without a key? A. yes · B. no, it may already have arrived | Labs Ch 35 TASKS (not asked yet) | | ⬜ |
| K3 | Which test tool fakes the partner without opening a port? A. `MockRestServiceServer` · B. `FakeSanctions` | Labs Ch 35 TASKS (not asked yet) | | ⬜ |

### Labs Chapter 36 — Actuator

From `chapters/36-actuator/TASKS.md` (🎤 Interview task, ❓ letters-only checks) and `interview-answer.md`. Written into the labs, not asked in chat yet. Items that repeat a question already in this bank are left out.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| I1 | What does Spring Boot Actuator give you, and how do you expose its endpoints safely? | Labs Ch 36 TASKS (not asked yet) | | ⬜ |
| I2 | How do you add a custom health check, and what is the difference between liveness and readiness? | Labs Ch 36 TASKS (not asked yet) | | ⬜ |
| I3 | How do you add your own business metrics with Micrometer? | Labs Ch 36 TASKS (not asked yet) | | ⬜ |
| K1 | The payments gateway is down. Kubernetes should: A. restart Ledgerly's pods · B. stop sending them traffic until it's back | Labs Ch 36 TASKS (not asked yet) | | ⬜ |
| K2 | Which endpoint is safe to expose publicly? A. `/actuator/health` (status only) · B. `/actuator/env` | Labs Ch 36 TASKS (not asked yet) | | ⬜ |
| K3 | Counting transfers by result: A. one counter `ledgerly.transfers` with tag `outcome` · B. a counter per account id | Labs Ch 36 TASKS (not asked yet) | | ⬜ |

### Labs Chapter 37 — Events and scheduling

From `chapters/37-events-and-scheduling/TASKS.md` (🎤 Interview task, ❓ letters-only checks) and `interview-answer.md`. Written into the labs, not asked in chat yet. Items that repeat a question already in this bank are left out.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| I1 | How do application events work in Spring, and why would you use @TransactionalEventListener(AFTER_COMMIT) instead of @EventListener? | Labs Ch 37 TASKS (not asked yet) | | ⬜ |
| I2 | What does @Async do, and what should you watch out for with its thread pool? | Labs Ch 37 TASKS (not asked yet) | | ⬜ |
| I3 | How do you schedule work with @Scheduled, and what goes wrong when the app runs on several instances? | Labs Ch 37 TASKS (not asked yet) | | ⬜ |
| K1 | The ledger rolls back after the event was published. With a plain `@EventListener` the SMS: A. is sent anyway · B. is not sent | Labs Ch 37 TASKS (not asked yet) | | ⬜ |
| K2 | Which waits for the previous run to finish before counting? A. `fixedRate` · B. `fixedDelay` | Labs Ch 37 TASKS (not asked yet) | | ⬜ |
| K3 | Ledgerly runs 3 pods with a nightly `@Scheduled` interest job. Interest is posted: A. once · B. three times | Labs Ch 37 TASKS (not asked yet) | | ⬜ |

### Labs Chapter 38 — Project: the transfers service

From `chapters/38-project-the-transfers-service/TASKS.md` (🎤 Interview task, ❓ letters-only checks) and `interview-answer.md`. Written into the labs, not asked in chat yet. Items that repeat a question already in this bank are left out.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| I1 | How did you design the endpoint, its request and response, and its error statuses? | Labs Ch 38 TASKS (not asked yet) | | ⬜ |
| I2 | How do you keep a transfer correct when two requests touch the same accounts at once, or when the credit fails after the debit? | Labs Ch 38 TASKS (not asked yet) | | ⬜ |
| I3 | How do you stop a double-submit from moving the money twice, and how did you test all of this? | Labs Ch 38 TASKS (not asked yet) | | ⬜ |
| K1 | The credit to ACC-3 throws after ACC-1 was debited, inside one `@Transactional` method. ACC-1 ends at: A. 1000.00 · B. 990.00 | Labs Ch 38 TASKS (not asked yet) | | ⬜ |
| K2 | Same `Idempotency-Key`, same body, sent twice. The second answer: A. 201, a new transfer · B. 200, the original transfer | Labs Ch 38 TASKS (not asked yet) | | ⬜ |
| K3 | Transfer A→B locks A then B; B→A locks B then A; under load this can: A. deadlock · B. never deadlock | Labs Ch 38 TASKS (not asked yet) | | ⬜ |

### Labs Chapter 39 — Project: secure transfers

From `chapters/39-project-secure-transfers/TASKS.md` (🎤 Interview task, ❓ letters-only checks) and `interview-answer.md`. Written into the labs, not asked in chat yet. Items that repeat a question already in this bank are left out.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| I1 | How do you add JWT login and roles to a REST API like this, and where do you put URL rules versus method security? | Labs Ch 39 TASKS (not asked yet) | | ⬜ |
| I2 | How do you make sure a customer can only use their own accounts, and why can't you trust the account id in the request? | Labs Ch 39 TASKS (not asked yet) | | ⬜ |
| I3 | How do you test the security, and what does a 401 mean compared with a 403? | Labs Ch 39 TASKS (not asked yet) | | ⬜ |
| K1 | Ravi is logged in and sends `"from":"ACC-1"` (Asha's). Without an ownership check: A. 403 · B. the money moves | Labs Ch 39 TASKS (not asked yet) | | ⬜ |
| K2 | "Only auditors under `/audit/**`" belongs in: A. the URL rules · B. an ownership bean | Labs Ch 39 TASKS (not asked yet) | | ⬜ |
| K3 | Meera asks for a transfer between Asha and Ravi. Which annotation can decide using the loaded transfer? A. `@PreAuthorize` · B. `@PostAuthorize` | Labs Ch 39 TASKS (not asked yet) | | ⬜ |

### Labs Chapter 40 — Interview: Spring core

From `chapters/40-interview-spring-core/TASKS.md` (🎤 Interview task, ❓ letters-only checks) and `interview-answer.md`. Written into the labs, not asked in chat yet. Items that repeat a question already in this bank are left out.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| I2 | How does Spring Boot auto-configuration decide which beans to create, and how do you override them? | Labs Ch 40 TASKS (not asked yet) | | ⬜ |
| I3 | How do profiles and @ConfigurationProperties work together? | Labs Ch 40 TASKS (not asked yet) | | ⬜ |
| I4 | In 90 seconds: how does @Transactional work in a transfer, and name two ways it silently doesn't apply. | Labs Ch 40 TASKS (not asked yet) | | ⬜ |
| K1 | A strong answer starts with: A. a textbook definition · B. the default behaviour plus a concrete example | Labs Ch 40 TASKS (not asked yet) | | ⬜ |
| K2 | Two ways `@Transactional` silently doesn't apply: A. self-invocation; a checked exception doesn't roll back · B. a public method; an unchecked exception | Labs Ch 40 TASKS (not asked yet) | | ⬜ |
| K3 | The app defines its own `FxRates` bean and the starter has `@ConditionalOnMissingBean FxRates`. Beans of type `FxRates`: A. 1 · B. 2 | Labs Ch 40 TASKS (not asked yet) | | ⬜ |

### Labs Chapter 41 — Interview: data and web

From `chapters/41-interview-data-and-web/TASKS.md` (🎤 Interview task, ❓ letters-only checks) and `interview-answer.md`. Written into the labs, not asked in chat yet. Items that repeat a question already in this bank are left out.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| I1 | Walk me through what happens to a request from the client to the database and back, and how you choose status codes and error bodies. | Labs Ch 41 TASKS (not asked yet) | | ⬜ |
| I2 | What are JPA entity states, what is the N+1 problem, and how do transactions and locking fit in? | Labs Ch 41 TASKS (not asked yet) | | ⬜ |
| I3 | How do you validate input, and how do you test the web layer? | Labs Ch 41 TASKS (not asked yet) | | ⬜ |
| I4 | Describe JWT login and method security end to end, including the difference between 401 and 403. | Labs Ch 41 TASKS (not asked yet) | | ⬜ |
| K3 | Asha is logged in and asks for Ravi's customer record: A. 401 · B. 403 | Labs Ch 41 TASKS (not asked yet) | | ⬜ |

### Banking app — Task 1.1 auth tables (first asked Day 33)

Day 33 numbered these Q8–Q11. From Day 34 they were Q4–Q7. Graded **27 Nov**, all correct. Tasks 1.2–1.8 interview questions have not been assigned yet.

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q4 | Why a unique index on `lower(username)`, and not an `existsByUsername` check in the service? (60 s out loud, or 3 lines) | Day 33 | Day 34–36 | ✅ |
| Q5 | Why not `UNIQUE (username)`? A. slower · B. `Teller01` and `teller01` would both get in · C. Postgres forbids it | Day 33 | Day 34–36 | ✅ |
| Q6 | Two requests register `teller01` at the same moment and both pass `existsByUsername`. What stops the second one? A. `@Transactional` · B. the unique index · C. nothing | Day 33 | Day 34–36 | ✅ |
| Q7 | V2 ran yesterday; today you need a new column. A. edit V2 · B. add V3 · C. `ddl-auto=update` | Day 33 | Day 34–36 | ✅ |

---

## 🐘 PostgreSQL

A 32-chapter path from beginner to advanced, plus backend integration with Spring Boot (written **29 Nov 2026**, not asked yet). Levels: **Beginner** Ch 1–7 · **Intermediate** Ch 8–15 · **Advanced** Ch 16–27 · **Backend integration** Ch 28–32. Topics that the Spring labs already cover (N+1 basics, `@Version`, self-invocation, adding V3 vs editing V2) are asked from a different angle here.

The last table (`General`) holds the 8 practice problems from the old SQL track (retired 31 Oct 2026; `archive/sql/day01-test.sql`–`day04.sql`, never graded, so all `⬜`). Their keys are unchanged; the app files them under the matching chapters (01.Q1 → Ch 9, 02.Q1 → Ch 8, 03.Q2 → Ch 12, 04.Q1 → Ch 7, 01.Q2 → Ch 16, 02.Q2 → Ch 16, 03.Q1 → Ch 16, 04.Q2 → Ch 10).

### PG Ch 1 — Setup & tools

Level: **Beginner**. PostgreSQL syllabus chapter 1 of 32 (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | What is the difference between a PostgreSQL cluster, a database and a schema, and what is the `public` schema? | PG syllabus (not asked yet) | | ⬜ |
| Q2 | In `psql`, which meta-command lists the tables you can see? A. `\l` · B. `\dt` · C. `\du` · D. `\c` | PG syllabus (not asked yet) | | ⬜ |
| Q3 | What is a role in PostgreSQL, and how are a "user" and a "group" both just roles? | PG syllabus (not asked yet) | | ⬜ |
| Q4 | What goes wrong if your Spring Boot app connects to production as the `postgres` superuser, and what should it use instead? | PG syllabus (not asked yet) | | ⬜ |
| Q5 | Which file decides which hosts and users may connect and with which authentication method, and what must you do after editing it? | PG syllabus (not asked yet) | | ⬜ |

### PG Ch 2 — Data types

Level: **Beginner**. PostgreSQL syllabus chapter 2 of 32 (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | For account balances, why use `numeric(19,2)` and not `double precision` (or the `money` type)? | PG syllabus (not asked yet) | | ⬜ |
| Q2 | Which is true about `timestamp` and `timestamptz`? A. `timestamptz` stores the client's time zone next to each value · B. `timestamptz` stores an absolute instant (UTC internally) and shows it in the session's `TimeZone` · C. `timestamp` converts input to UTC · D. They are identical | PG syllabus (not asked yet) | | ⬜ |
| Q3 | What does `SELECT 7 / 2, 7 / 2.0, 7::numeric / 2;` return? | PG syllabus (not asked yet) | | ⬜ |
| Q4 | In PostgreSQL, what is the real difference between `varchar(n)`, `text` and `char(n)`? | PG syllabus (not asked yet) | | ⬜ |
| Q5 | What does `SELECT DATE '2026-03-31' + INTERVAL '1 month';` return, and what is the type of the result? | PG syllabus (not asked yet) | | ⬜ |
| Q6 | `bigint` identity or `uuid` as a primary key: give one advantage of each, and the catch with random UUIDs. | PG syllabus (not asked yet) | | ⬜ |

### PG Ch 3 — Creating tables

Level: **Beginner**. PostgreSQL syllabus chapter 3 of 32 (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Why prefer `GENERATED ALWAYS AS IDENTITY` over `serial` for a new table? | PG syllabus (not asked yet) | | ⬜ |
| Q2 | Table `t (id int GENERATED ALWAYS AS IDENTITY, name text)`. What does `INSERT INTO t (id, name) VALUES (5, 'x');` do? A. Inserts id 5 · B. Fails unless you add `OVERRIDING SYSTEM VALUE` · C. Ignores 5 and uses the next sequence value · D. Inserts 5 and moves the sequence to 6 | PG syllabus (not asked yet) | | ⬜ |
| Q3 | On a 50-million-row table, is `ALTER TABLE accounts ADD COLUMN status text NOT NULL DEFAULT 'ACTIVE';` fast or slow in PostgreSQL 11+? When would it be slow? | PG syllabus (not asked yet) | | ⬜ |
| Q4 | `DROP TABLE customers;` fails with "cannot drop table customers because other objects depend on it". Why, and what does `DROP TABLE customers CASCADE` actually remove? | PG syllabus (not asked yet) | | ⬜ |
| Q5 | Why do many schemas use a surrogate primary key (`id bigint`) *and* a `UNIQUE` constraint on the natural key, such as `account_number`? | PG syllabus (not asked yet) | | ⬜ |

### PG Ch 4 — Constraints

Level: **Beginner**. PostgreSQL syllabus chapter 4 of 32 (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Name the five main constraint types in PostgreSQL and what each one guarantees. | PG syllabus (not asked yet) | | ⬜ |
| Q2 | Table `users (email text UNIQUE)`. You insert two rows whose `email` is NULL. What happens? A. The second insert fails · B. Both succeed, because NULLs are not equal to each other · C. Both succeed only if the column is `NOT NULL` · D. PostgreSQL forbids NULL in a UNIQUE column | PG syllabus (not asked yet) | | ⬜ |
| Q3 | Explain `ON DELETE CASCADE`, `SET NULL`, `RESTRICT` and `NO ACTION`. Which would you use from `accounts` to `transactions` in a bank, and why? | PG syllabus (not asked yet) | | ⬜ |
| Q4 | `orders.customer_id` references `customers(id)` but has no index. Deleting one customer takes seconds and blocks other work. Why? | PG syllabus (not asked yet) | | ⬜ |
| Q5 | Two withdrawals run at the same moment on an account with balance 100, each taking 80. With `CHECK (balance >= 0)` and `UPDATE accounts SET balance = balance - 80 WHERE id = 1`, what happens? | PG syllabus (not asked yet) | | ⬜ |
| Q6 | How do you add a foreign key to a huge existing table without blocking writes for the whole validation? | PG syllabus (not asked yet) | | ⬜ |

### PG Ch 5 — CRUD & RETURNING

Level: **Beginner**. PostgreSQL syllabus chapter 5 of 32 (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | What does `RETURNING` do, and why is it handy from Java? | PG syllabus (not asked yet) | | ⬜ |
| Q2 | `accounts (id, balance)` has rows (1, 100) and (2, 50). What does `UPDATE accounts SET balance = balance - 30 WHERE balance >= 60 RETURNING id, balance;` return? | PG syllabus (not asked yet) | | ⬜ |
| Q3 | In `psql` you run `UPDATE accounts SET status = 'CLOSED';` and forget the `WHERE`. What happens? A. `psql` asks you to confirm · B. Every row is updated and committed at once (autocommit) · C. PostgreSQL rejects an `UPDATE` without `WHERE` · D. Only the first row changes | PG syllabus (not asked yet) | | ⬜ |
| Q4 | `DELETE FROM audit_log;` vs `TRUNCATE audit_log;`: give three differences. | PG syllabus (not asked yet) | | ⬜ |
| Q5 | You need to load 100,000 rows. Rank these from slowest to fastest and say why: 100,000 single `INSERT`s in autocommit; one transaction of batched multi-row `INSERT`s; `COPY`. | PG syllabus (not asked yet) | | ⬜ |

### PG Ch 6 — Filtering & sorting

Level: **Beginner**. PostgreSQL syllabus chapter 6 of 32 (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | What do `LIKE`, `ILIKE`, `%` and `_` do? Does `name LIKE 'a%'` match `Asha`? | PG syllabus (not asked yet) | | ⬜ |
| Q2 | Which rows does `WHERE status = 'ACTIVE' OR status = 'FROZEN' AND balance > 1000` return? A. ACTIVE or FROZEN accounts with balance over 1000 · B. All ACTIVE accounts, plus FROZEN ones with balance over 1000 · C. An error · D. No rows | PG syllabus (not asked yet) | | ⬜ |
| Q3 | What goes wrong with `WHERE created_at BETWEEN '2026-10-01' AND '2026-10-31'` on a `timestamptz` column, and what is the fix? | PG syllabus (not asked yet) | | ⬜ |
| Q4 | A query has `LIMIT 10` but no `ORDER BY`. What order do you get? And where do NULLs go in `ORDER BY balance DESC`? | PG syllabus (not asked yet) | | ⬜ |
| Q5 | Why does `ORDER BY created_at DESC LIMIT 20 OFFSET 100000` get slow, and what is keyset pagination? | PG syllabus (not asked yet) | | ⬜ |
| Q6 | "Top 3 balances" with `ORDER BY balance DESC LIMIT 3`, and the 3rd and 4th accounts tie. What do you get, and how do you include all tied rows? | PG syllabus (not asked yet) | | ⬜ |

### PG Ch 7 — NULL handling

Level: **Beginner**. PostgreSQL syllabus chapter 7 of 32 (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | What does `NULL = NULL` evaluate to, and which rows does a `WHERE` clause keep? | PG syllabus (not asked yet) | | ⬜ |
| Q2 | Table `t(x)` has rows 1, NULL, 3. What does `SELECT COUNT(*), COUNT(x), SUM(x), AVG(x) FROM t;` return? | PG syllabus (not asked yet) | | ⬜ |
| Q3 | With rows x = 1, NULL, 3, what does `SELECT x FROM t WHERE x <> 1;` return? A. NULL and 3 · B. Only 3 · C. All three rows · D. An error | PG syllabus (not asked yet) | | ⬜ |
| Q4 | What do `COALESCE` and `NULLIF` do? Write a safe "average amount per order" for a total and a count that may be 0. | PG syllabus (not asked yet) | | ⬜ |
| Q5 | `first_name` is 'Asha' and `middle_name` is NULL. What do `first_name \|\| ' ' \|\| middle_name` and `concat_ws(' ', first_name, middle_name)` return? | PG syllabus (not asked yet) | | ⬜ |

### PG Ch 8 — Joins

Level: **Intermediate**. PostgreSQL syllabus chapter 8 of 32 (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | In one sentence each: what do `INNER JOIN`, `LEFT JOIN`, `RIGHT JOIN` and `FULL JOIN` return? | PG syllabus (not asked yet) | | ⬜ |
| Q2 | `customers`: (1, Asha), (2, Ravi), (3, Meera). `orders (id, customer_id)`: (10, 1), (11, 1), (12, 3). What does `SELECT c.name, o.id FROM customers c LEFT JOIN orders o ON o.customer_id = c.id ORDER BY c.id, o.id;` return? | PG syllabus (not asked yet) | | ⬜ |
| Q3 | You write `customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE o.status = 'PAID'`. What happens? A. All customers are kept · B. It silently behaves like an inner join and drops customers without a paid order · C. A syntax error · D. Customers are duplicated | PG syllabus (not asked yet) | | ⬜ |
| Q4 | `employees (id, name, manager_id)`. Write a query that lists each employee with their manager's name, including the CEO, who has no manager. | PG syllabus (not asked yet) | | ⬜ |
| Q5 | `branches` has 3 rows and `months` has 12. How many rows does `branches CROSS JOIN months` return, what is it useful for, and how do you create one by accident? | PG syllabus (not asked yet) | | ⬜ |
| Q6 | An order has 3 items. `SELECT o.id, SUM(o.amount) FROM orders o JOIN order_items i ON i.order_id = o.id GROUP BY o.id` shows 3× the real amount. Why, and how do you fix it? | PG syllabus (not asked yet) | | ⬜ |

### PG Ch 9 — Aggregation

Level: **Intermediate**. PostgreSQL syllabus chapter 9 of 32 (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | What is the difference between `WHERE` and `HAVING`? | PG syllabus (not asked yet) | | ⬜ |
| Q2 | `orders (customer_id, amount)`: (1, 100), (1, 50), (2, 30), (3, NULL). What does `SELECT customer_id, SUM(amount) FROM orders GROUP BY customer_id HAVING SUM(amount) > 40 ORDER BY 1;` return? | PG syllabus (not asked yet) | | ⬜ |
| Q3 | In PostgreSQL, what does `SELECT dept_id, name, MAX(salary) FROM employees GROUP BY dept_id;` do? A. Returns the name of the top earner in each department · B. Raises an error: `name` must appear in `GROUP BY` or be used in an aggregate · C. Returns a random name per department · D. Works only on PostgreSQL 16+ | PG syllabus (not asked yet) | | ⬜ |
| Q4 | When do `COUNT(*)`, `COUNT(col)` and `COUNT(DISTINCT col)` give different numbers? | PG syllabus (not asked yet) | | ⬜ |
| Q5 | How do you get one row per customer with all their account numbers in a single comma-separated, sorted string? | PG syllabus (not asked yet) | | ⬜ |

### PG Ch 10 — Subqueries & EXISTS

Level: **Intermediate**. PostgreSQL syllabus chapter 10 of 32 (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | What is the difference between a scalar subquery, an `IN` subquery and a correlated `EXISTS` subquery? | PG syllabus (not asked yet) | | ⬜ |
| Q2 | `SELECT id FROM customers WHERE id NOT IN (SELECT customer_id FROM orders);` and one order has `customer_id` NULL. What do you get? A. Customers with no orders · B. No rows at all · C. An error · D. Every customer | PG syllabus (not asked yet) | | ⬜ |
| Q3 | Write "customers who have never placed an order" with `NOT EXISTS`, and say why it's the safe default for anti-joins. | PG syllabus (not asked yet) | | ⬜ |
| Q4 | A query uses `WHERE balance > (SELECT balance FROM accounts WHERE owner = 'Asha')` and suddenly fails with "more than one row returned by a subquery used as an expression". Why, and what are your options? | PG syllabus (not asked yet) | | ⬜ |
| Q5 | Does `EXISTS (SELECT * ...)` read more data than `EXISTS (SELECT 1 ...)`? And are `IN (subquery)` and `EXISTS` usually different in speed in PostgreSQL? | PG syllabus (not asked yet) | | ⬜ |

### PG Ch 11 — Set operations

Level: **Intermediate**. PostgreSQL syllabus chapter 11 of 32 (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | What is the difference between `UNION` and `UNION ALL`, and which should be your default? | PG syllabus (not asked yet) | | ⬜ |
| Q2 | `a(x)` has 1, 2, 2, 3 and `b(x)` has 2, 4. What do `a UNION b`, `a UNION ALL b`, `a EXCEPT b` and `a INTERSECT b` return (each as `SELECT x FROM ...`)? | PG syllabus (not asked yet) | | ⬜ |
| Q3 | How does PostgreSQL match columns in `SELECT ... UNION SELECT ...`? A. By column name · B. By position; the number of columns must match and the types must be compatible · C. Any number of columns is allowed · D. Only text columns can be combined | PG syllabus (not asked yet) | | ⬜ |
| Q4 | `a` has 2, 2, 5 and `b` has 2. What do `a EXCEPT b` and `a EXCEPT ALL b` return? | PG syllabus (not asked yet) | | ⬜ |
| Q5 | You want the 5 newest rows from `deposits` and the 5 newest from `withdrawals` in one result. Why does `SELECT ... FROM deposits ORDER BY created_at DESC LIMIT 5 UNION ALL SELECT ... FROM withdrawals ...` not do it, and how do you write it? | PG syllabus (not asked yet) | | ⬜ |

### PG Ch 12 — CASE & conditional aggregation

Level: **Intermediate**. PostgreSQL syllabus chapter 12 of 32 (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | How does a `CASE` expression pick its result, and what does it return when nothing matches and there is no `ELSE`? | PG syllabus (not asked yet) | | ⬜ |
| Q2 | What does `CASE WHEN score >= 50 THEN 'PASS' WHEN score >= 80 THEN 'DISTINCTION' END` return for a score of 90? A. DISTINCTION · B. PASS · C. NULL · D. An error | PG syllabus (not asked yet) | | ⬜ |
| Q3 | `tx (type, amount)`: ('CREDIT', 100), ('DEBIT', 30), ('CREDIT', NULL), ('DEBIT', 20). What does `SELECT SUM(amount) FILTER (WHERE type = 'CREDIT'), SUM(amount) FILTER (WHERE type = 'DEBIT'), COUNT(*) FILTER (WHERE type = 'CREDIT') FROM tx;` return? | PG syllabus (not asked yet) | | ⬜ |
| Q4 | Write one query that shows, per branch, how many accounts are ACTIVE, FROZEN and CLOSED as three columns (a pivot). | PG syllabus (not asked yet) | | ⬜ |
| Q5 | How do you sort tickets so that `URGENT` comes first, then `HIGH`, then everything else, newest first within each? | PG syllabus (not asked yet) | | ⬜ |

### PG Ch 13 — String, date & math functions

Level: **Intermediate**. PostgreSQL syllabus chapter 13 of 32 (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | What do `SELECT round(2.5), round(-2.5), round(2.345, 2), trunc(2.99), 7 % 3, ceil(1.1);` return? | PG syllabus (not asked yet) | | ⬜ |
| Q2 | You call `now()` at the start and at the end of a 10-second transaction. What do you get? A. Two different times · B. The same time, because `now()` is the transaction start time · C. An error · D. The server's boot time | PG syllabus (not asked yet) | | ⬜ |
| Q3 | How do you total transactions per calendar month, and why does the session time zone matter for a `timestamptz` column? | PG syllabus (not asked yet) | | ⬜ |
| Q4 | What do `SELECT length('café'), octet_length('café'), upper('café'), split_part('a,b,c', ',', 2);` return in a UTF-8 database? | PG syllabus (not asked yet) | | ⬜ |
| Q5 | What do `SELECT age(DATE '2026-11-29', DATE '2000-05-15');` and `SELECT TIMESTAMPTZ '2026-11-29 09:00+05:30' AT TIME ZONE 'UTC';` return? | PG syllabus (not asked yet) | | ⬜ |

### PG Ch 14 — CTEs & views

Level: **Intermediate**. PostgreSQL syllabus chapter 14 of 32 (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | What is a CTE (`WITH ... AS (...)`), and why use one instead of nested subqueries? | PG syllabus (not asked yet) | | ⬜ |
| Q2 | In PostgreSQL 12+, what happens to a CTE that is referenced once and has no side effects? A. It is always computed first and stored · B. It is inlined into the main query, so outer filters can be pushed into it; `AS MATERIALIZED` forces the old behaviour · C. It runs twice · D. It is cached for the whole session | PG syllabus (not asked yet) | | ⬜ |
| Q3 | View, materialized view, table: what does each store, and when is each one's data up to date? | PG syllabus (not asked yet) | | ⬜ |
| Q4 | You create `CREATE VIEW v AS SELECT * FROM accounts;`, then add a column to `accounts`. Does the view show it? And what happens if you try to drop a column the view uses? | PG syllabus (not asked yet) | | ⬜ |
| Q5 | Write one statement that moves processed rows from `outbox` into `outbox_archive` atomically. | PG syllabus (not asked yet) | | ⬜ |
| Q6 | `CREATE VIEW active_accounts AS SELECT * FROM accounts WHERE status = 'ACTIVE';` Can you `INSERT` through it, and what does `WITH CHECK OPTION` add? | PG syllabus (not asked yet) | | ⬜ |

### PG Ch 15 — Upsert (ON CONFLICT)

Level: **Intermediate**. PostgreSQL syllabus chapter 15 of 32 (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | What does `INSERT ... ON CONFLICT` do, what does it need on the table, and what is `EXCLUDED`? | PG syllabus (not asked yet) | | ⬜ |
| Q2 | `counters (key primary key, n)` has ('a', 1). What does `INSERT INTO counters VALUES ('a', 1), ('b', 1) ON CONFLICT (key) DO UPDATE SET n = counters.n + EXCLUDED.n RETURNING key, n;` return? | PG syllabus (not asked yet) | | ⬜ |
| Q3 | What does `INSERT INTO counters VALUES ('a', 1), ('a', 2) ON CONFLICT (key) DO UPDATE SET n = EXCLUDED.n;` do? A. The second row wins · B. It fails: ON CONFLICT DO UPDATE cannot affect the same row twice in one command · C. It adds them up · D. The first row wins | PG syllabus (not asked yet) | | ⬜ |
| Q4 | Why is "SELECT, and INSERT if it's missing" in Java not safe for creating a customer by email, and what does `ON CONFLICT` change? | PG syllabus (not asked yet) | | ⬜ |
| Q5 | You use `ON CONFLICT DO NOTHING RETURNING id` to store a payment by idempotency key. A retry hits the conflict. What does `RETURNING` give you, and how do you get the existing id? | PG syllabus (not asked yet) | | ⬜ |

### PG Ch 16 — Window functions

Level: **Advanced**. PostgreSQL syllabus chapter 16 of 32 (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | How is a window function (`... OVER (PARTITION BY ...)`) different from `GROUP BY`? | PG syllabus (not asked yet) | | ⬜ |
| Q2 | Scores: Asha 90, Ravi 90, Meera 80, Dev 70. What do `ROW_NUMBER()`, `RANK()` and `DENSE_RANK()` `OVER (ORDER BY score DESC)` give each person? | PG syllabus (not asked yet) | | ⬜ |
| Q3 | `daily_balance (account_id, day, balance)`. Write a query that shows each day's change from the previous day for the same account. What does the first day show? | PG syllabus (not asked yet) | | ⬜ |
| Q4 | A running balance uses `SUM(amount) OVER (PARTITION BY account_id ORDER BY created_at)`. Two transactions share the same `created_at`, and both rows show the same running total. Why, and how do you fix it? | PG syllabus (not asked yet) | | ⬜ |
| Q5 | Can you write `WHERE ROW_NUMBER() OVER (PARTITION BY dept_id ORDER BY salary DESC) = 1` to keep the top earner per department? A. Yes · B. No: window functions are computed after `WHERE`, so rank in a subquery or CTE and filter outside it · C. Only with `HAVING` · D. Only in PostgreSQL 17 | PG syllabus (not asked yet) | | ⬜ |

### PG Ch 17 — Recursive CTEs

Level: **Advanced**. PostgreSQL syllabus chapter 17 of 32 (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | What are the two parts of a `WITH RECURSIVE` query, and when does it stop? | PG syllabus (not asked yet) | | ⬜ |
| Q2 | What does `WITH RECURSIVE n(i) AS (SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 5) SELECT sum(i) FROM n;` return? | PG syllabus (not asked yet) | | ⬜ |
| Q3 | `employees (id, name, manager_id)`. Write a query that returns everyone who reports to manager 1, directly or indirectly, with their depth. | PG syllabus (not asked yet) | | ⬜ |
| Q4 | Bad data creates a cycle (A manages B, B manages A), and your recursive org-chart query never finishes. Give two ways to protect it. | PG syllabus (not asked yet) | | ⬜ |
| Q5 | You need a daily report for November that includes days with no transactions as 0. How do you generate the days and fill the gaps? | PG syllabus (not asked yet) | | ⬜ |

### PG Ch 18 — Indexes

Level: **Advanced**. PostgreSQL syllabus chapter 18 of 32 (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | What does a B-tree index speed up, and what does every extra index cost? | PG syllabus (not asked yet) | | ⬜ |
| Q2 | There is an index on `(customer_id, created_at)`. Which query can't use it as a normal index range scan? A. `WHERE customer_id = 5` · B. `WHERE customer_id = 5 AND created_at > '2026-11-01'` · C. `WHERE created_at > '2026-11-01'` alone · D. `WHERE customer_id = 5 ORDER BY created_at DESC LIMIT 10` | PG syllabus (not asked yet) | | ⬜ |
| Q3 | What is a partial index? Give one example for speed and one for enforcing a business rule. | PG syllabus (not asked yet) | | ⬜ |
| Q4 | Login runs `WHERE lower(email) = lower(:email)` and there is an index on `email`. Is the index used? What do you create instead? | PG syllabus (not asked yet) | | ⬜ |
| Q5 | Give five common reasons PostgreSQL ignores an index you expected it to use. | PG syllabus (not asked yet) | | ⬜ |
| Q6 | When do you reach for a GIN index and when for a GiST index? Give an example of each. | PG syllabus (not asked yet) | | ⬜ |

### PG Ch 19 — EXPLAIN & ANALYZE

Level: **Advanced**. PostgreSQL syllabus chapter 19 of 32 (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | What is the difference between `EXPLAIN` and `EXPLAIN ANALYZE`, and why be careful running `EXPLAIN ANALYZE` on an `UPDATE`? | PG syllabus (not asked yet) | | ⬜ |
| Q2 | Explain each number in `Seq Scan on orders (cost=0.00..1834.00 rows=100000 width=40) (actual time=0.010..12.300 rows=100000 loops=1)`. | PG syllabus (not asked yet) | | ⬜ |
| Q3 | A plan node shows `rows=1` estimated but `rows=50000` actual, and the planner chose a nested loop. What's the most likely cause and your first step? A. Add more RAM · B. The statistics are stale or misleading, so run `ANALYZE` (or create extended statistics for correlated columns) · C. Drop the index · D. Increase `work_mem` | PG syllabus (not asked yet) | | ⬜ |
| Q4 | Nested loop, hash join, merge join: when does the planner prefer each? | PG syllabus (not asked yet) | | ⬜ |
| Q5 | `EXPLAIN ANALYZE` shows `Sort Method: external merge  Disk: 120MB`. What does it mean, and what are two fixes? | PG syllabus (not asked yet) | | ⬜ |

### PG Ch 20 — Transactions & ACID

Level: **Advanced**. PostgreSQL syllabus chapter 20 of 32 (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | What do the four letters of ACID mean, and how does PostgreSQL provide the D? | PG syllabus (not asked yet) | | ⬜ |
| Q2 | In `psql`: `BEGIN; INSERT INTO t VALUES (1); SELECT 1/0; COMMIT;`. What happens to the insert? A. It is committed · B. After the error the transaction is aborted, and `COMMIT` actually rolls back · C. Only the SELECT is rolled back · D. `psql` retries automatically | PG syllabus (not asked yet) | | ⬜ |
| Q3 | `BEGIN; INSERT a; SAVEPOINT s1; INSERT b; (b fails on a unique key) ROLLBACK TO SAVEPOINT s1; INSERT c; COMMIT;` Which rows are saved? | PG syllabus (not asked yet) | | ⬜ |
| Q4 | Is DDL (`CREATE TABLE`, `ALTER TABLE`) transactional in PostgreSQL? Name a command that can't run inside a transaction block. | PG syllabus (not asked yet) | | ⬜ |
| Q5 | Monitoring shows sessions in state `idle in transaction` for 40 minutes. Why is that harmful, and what setting helps? | PG syllabus (not asked yet) | | ⬜ |

### PG Ch 21 — Isolation levels & MVCC

Level: **Advanced**. PostgreSQL syllabus chapter 21 of 32 (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | What is MVCC in PostgreSQL, and why don't readers block writers? | PG syllabus (not asked yet) | | ⬜ |
| Q2 | Which is true for PostgreSQL? A. The default is READ COMMITTED, and READ UNCOMMITTED behaves like READ COMMITTED, so dirty reads never happen · B. The default is SERIALIZABLE · C. READ UNCOMMITTED allows dirty reads · D. The default is REPEATABLE READ | PG syllabus (not asked yet) | | ⬜ |
| Q3 | T1: `BEGIN; SELECT balance FROM accounts WHERE id = 1;` (100). T2 then runs `UPDATE accounts SET balance = 50 WHERE id = 1;` and commits. T1 runs the same `SELECT` again. What does it see under READ COMMITTED, and under REPEATABLE READ? | PG syllabus (not asked yet) | | ⬜ |
| Q4 | Name the read anomalies (dirty read, non-repeatable read, phantom read, write skew) and say which PostgreSQL level first prevents each. | PG syllabus (not asked yet) | | ⬜ |
| Q5 | Rule: at least one doctor must stay on call. Asha and Ravi are on call. Each runs "if on-call count ≥ 2, set myself off call" at the same time under REPEATABLE READ. What happens, and what does SERIALIZABLE change? | PG syllabus (not asked yet) | | ⬜ |

### PG Ch 22 — Locking

Level: **Advanced**. PostgreSQL syllabus chapter 22 of 32 (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | What does `SELECT ... FOR UPDATE` do, and when is the lock released? | PG syllabus (not asked yet) | | ⬜ |
| Q2 | Several workers pull jobs from a `jobs` table. How do you make each worker grab different jobs without waiting on each other? | PG syllabus (not asked yet) | | ⬜ |
| Q3 | Two transactions each hold a row lock that the other one needs. What does PostgreSQL do? A. Both wait forever · B. After `deadlock_timeout` (1 s by default) the deadlock detector aborts one with SQLSTATE 40P01, and the other continues · C. Both are rolled back · D. PostgreSQL makes deadlocks impossible | PG syllabus (not asked yet) | | ⬜ |
| Q4 | A migration runs `ALTER TABLE accounts ADD COLUMN note text;`, which is normally instant, but the whole app freezes for minutes. What happened, and how do you protect against it? | PG syllabus (not asked yet) | | ⬜ |
| Q5 | Without JPA, how do you implement optimistic locking for an account update in plain SQL, and how does the app detect a conflict? | PG syllabus (not asked yet) | | ⬜ |
| Q6 | What is a PostgreSQL advisory lock, and when would you use `pg_advisory_xact_lock`? | PG syllabus (not asked yet) | | ⬜ |

### PG Ch 23 — JSONB

Level: **Advanced**. PostgreSQL syllabus chapter 23 of 32 (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | `json` vs `jsonb`: what is the difference, and which should you normally use? | PG syllabus (not asked yet) | | ⬜ |
| Q2 | What do `SELECT '{"a":{"b":[10,20]}}'::jsonb -> 'a' -> 'b' ->> 1;` and `... #>> '{a,b,0}'` return, and what is the type of each result? | PG syllabus (not asked yet) | | ⬜ |
| Q3 | Which operator tests "this JSON document contains this one" and can use a GIN index? A. `->>` · B. `@>` · C. `?` · D. `#-` | PG syllabus (not asked yet) | | ⬜ |
| Q4 | A team stores every customer field (name, email, kyc_status) in one `jsonb` column "for flexibility". What do they lose? | PG syllabus (not asked yet) | | ⬜ |
| Q5 | Queries filter on `WHERE data ->> 'status' = 'PAID'`. Which index helps, and how do you change only the nested `address.city` to Pune? | PG syllabus (not asked yet) | | ⬜ |

### PG Ch 24 — Functions, procedures & triggers

Level: **Advanced**. PostgreSQL syllabus chapter 24 of 32 (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | What is the difference between a function and a procedure in PostgreSQL 11+? | PG syllabus (not asked yet) | | ⬜ |
| Q2 | Write a trigger that sets `updated_at` to the current time on every update of `accounts`. | PG syllabus (not asked yet) | | ⬜ |
| Q3 | A `BEFORE INSERT ... FOR EACH ROW` trigger function returns `NULL`. What happens? A. The transaction is aborted · B. That row's insert is silently skipped · C. A row of NULLs is inserted · D. An error is raised | PG syllabus (not asked yet) | | ⬜ |
| Q4 | What do `IMMUTABLE`, `STABLE` and `VOLATILE` mean on a function, and what breaks if you wrongly mark a function `IMMUTABLE`? | PG syllabus (not asked yet) | | ⬜ |
| Q5 | Name one good use for a trigger and three downsides of putting business logic (e.g. "apply interest") in triggers. | PG syllabus (not asked yet) | | ⬜ |

### PG Ch 25 — Materialized views & partitioning

Level: **Advanced**. PostgreSQL syllabus chapter 25 of 32 (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | What is a materialized view, how do you update it, and what does `REFRESH ... CONCURRENTLY` need? | PG syllabus (not asked yet) | | ⬜ |
| Q2 | While users query `daily_totals`, you run `REFRESH MATERIALIZED VIEW daily_totals;` without `CONCURRENTLY`. What happens? A. Readers see old data and are never blocked · B. It takes an `ACCESS EXCLUSIVE` lock, so readers wait until the refresh finishes · C. The data is deleted for good · D. An error | PG syllabus (not asked yet) | | ⬜ |
| Q3 | `transactions` grows by 50 million rows a month and queries usually ask for one month. Show how you'd partition it, and name two benefits. | PG syllabus (not asked yet) | | ⬜ |
| Q4 | Why does `PRIMARY KEY (id)` fail on a table partitioned by `created_at`, and what is the usual fix? | PG syllabus (not asked yet) | | ⬜ |
| Q5 | Give two situations where partitioning makes things worse, not better. | PG syllabus (not asked yet) | | ⬜ |

### PG Ch 26 — Performance & maintenance

Level: **Advanced**. PostgreSQL syllabus chapter 26 of 32 (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Why does PostgreSQL need `VACUUM` at all? Name three things it does. | PG syllabus (not asked yet) | | ⬜ |
| Q2 | A table is 40 GB but holds only 5 GB of live data. Does a plain `VACUUM` give the 35 GB back to the operating system? A. Yes, always · B. No: it makes the space reusable inside the table, and only `VACUUM FULL` (exclusive lock, full rewrite) or a tool like `pg_repack` shrinks the files · C. Only on PostgreSQL 17 · D. Yes, if you run it twice | PG syllabus (not asked yet) | | ⬜ |
| Q3 | What does `ANALYZE` do, and when should you run it by hand even though autovacuum exists? | PG syllabus (not asked yet) | | ⬜ |
| Q4 | What does HikariCP do, what does PgBouncer do, and why might you use both? | PG syllabus (not asked yet) | | ⬜ |
| Q5 | 10 pods each run HikariCP with `maximumPoolSize = 50`, and Postgres has `max_connections = 200`. What goes wrong, and what's a better setup? | PG syllabus (not asked yet) | | ⬜ |
| Q6 | How do you find which queries are slowest or most expensive overall on a PostgreSQL server? | PG syllabus (not asked yet) | | ⬜ |

### PG Ch 27 — Security & row-level security

Level: **Advanced**. PostgreSQL syllabus chapter 27 of 32 (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Set up least privilege: the app role `bank_app` must read and write tables in schema `bank` but not create or drop anything. Which grants? | PG syllabus (not asked yet) | | ⬜ |
| Q2 | On PostgreSQL 15+, can a newly created, non-owner role create tables in the `public` schema of a new database by default? A. Yes, everyone can · B. No: PostgreSQL 15 removed the default `CREATE` privilege on `public` for everyone · C. Only superusers can read `public` · D. Only if the role has `LOGIN` | PG syllabus (not asked yet) | | ⬜ |
| Q3 | You ran `GRANT SELECT ON ALL TABLES IN SCHEMA bank TO reporting;`. Next week a migration creates a new table, and `reporting` can't read it. Why, and how do you fix it for the future? | PG syllabus (not asked yet) | | ⬜ |
| Q4 | What is row-level security? Write a policy so that each tenant only sees its own rows of `accounts`, and say who bypasses it. | PG syllabus (not asked yet) | | ⬜ |
| Q5 | A PL/pgSQL function runs `EXECUTE 'SELECT count(*) FROM ' \|\| tbl \|\| ' WHERE owner = ''' \|\| who \|\| '''';`. What's wrong, and how do you write it safely? | PG syllabus (not asked yet) | | ⬜ |

### PG Ch 28 — Flyway migrations

Level: **Backend integration**. PostgreSQL syllabus chapter 28 of 32 (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | How does Flyway know which migrations have already run on a database, and what does it check on every startup? | PG syllabus (not asked yet) | | ⬜ |
| Q2 | You fix a typo in a *comment* inside `V3__accounts.sql`, which was already applied on staging. What happens on the next staging deploy? A. Nothing, because Flyway ignores comments · B. Validation fails with a checksum mismatch; restore the original file (or, only if you're sure the schema is right, run `flyway repair` to realign the checksum) · C. V3 runs again · D. Flyway creates V3.1 automatically | PG syllabus (not asked yet) | | ⬜ |
| Q3 | Flyway Community has no `undo`. What is a realistic rollback strategy for a bad schema change in production? | PG syllabus (not asked yet) | | ⬜ |
| Q4 | A migration contains `CREATE INDEX CONCURRENTLY ...` and fails with "cannot run inside a transaction block". Why, and how do you run it with Flyway? | PG syllabus (not asked yet) | | ⬜ |
| Q5 | What are Flyway repeatable migrations (`R__...sql`), and what are they good for? | PG syllabus (not asked yet) | | ⬜ |

### PG Ch 29 — JPA/Hibernate with PostgreSQL

Level: **Backend integration**. PostgreSQL syllabus chapter 29 of 32 (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | `@GeneratedValue(strategy = IDENTITY)` vs `SEQUENCE` on PostgreSQL: why does the choice matter for bulk inserts? | PG syllabus (not asked yet) | | ⬜ |
| Q2 | An entity uses `@SequenceGenerator(name = "acc_seq", sequenceName = "acc_seq", allocationSize = 50)`, but the migration created the sequence with `INCREMENT BY 1`. What's the risk? A. None · B. Hibernate assumes each `nextval` reserves 50 ids, while the database hands out consecutive numbers, so different app instances can get overlapping id ranges and hit duplicate keys · C. Inserts become slower but stay correct · D. PostgreSQL rejects the sequence | PG syllabus (not asked yet) | | ⬜ |
| Q3 | Which settings turn on real JDBC batching for Hibernate on PostgreSQL, and how do you check it's working? | PG syllabus (not asked yet) | | ⬜ |
| Q4 | A paged repository query uses `JOIN FETCH c.accounts` with `Pageable`, and Hibernate logs a warning that it's applying pagination in memory (HHH90003004). What's happening, and how do you fix it? | PG syllabus (not asked yet) | | ⬜ |
| Q5 | What are the default fetch types of `@ManyToOne` and `@OneToMany`, why do many teams change one of them, and what is `spring.jpa.open-in-view`? | PG syllabus (not asked yet) | | ⬜ |

### PG Ch 30 — @Transactional, isolation & the transfer race

Level: **Backend integration**. PostgreSQL syllabus chapter 30 of 32 (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | A transfer service reads the balance with `findById`, checks `balance >= amount` in Java, then saves the new balance, all inside `@Transactional` at READ COMMITTED. Two transfers from the same account run at once. What can go wrong, and name three PostgreSQL-level fixes. | PG syllabus (not asked yet) | | ⬜ |
| Q2 | With `@Transactional(isolation = Isolation.REPEATABLE_READ)` on PostgreSQL, two transfers update the same account row at the same time. What happens to the second one? A. It silently overwrites the first · B. It waits for the first to commit, then fails with "could not serialize access due to concurrent update" (SQLSTATE 40001), and you must retry · C. Both always deadlock · D. It reads uncommitted data | PG syllabus (not asked yet) | | ⬜ |
| Q3 | You decide to handle SQLSTATE 40001 by retrying. Why must the retry wrap the *whole* `@Transactional` method, not happen inside it? | PG syllabus (not asked yet) | | ⬜ |
| Q4 | What does `@Transactional(readOnly = true)` actually do with Hibernate and PostgreSQL? | PG syllabus (not asked yet) | | ⬜ |
| Q5 | Why is it a bad idea to call an external payment API (2–5 s) inside the `@Transactional` method that also locks the account row? | PG syllabus (not asked yet) | | ⬜ |

### PG Ch 31 — Testcontainers

Level: **Backend integration**. PostgreSQL syllabus chapter 31 of 32 (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | Why test repositories against PostgreSQL in Testcontainers instead of an in-memory H2 database? | PG syllabus (not asked yet) | | ⬜ |
| Q2 | In Spring Boot 3.1+, what does `@ServiceConnection` do in `@Container @ServiceConnection static PostgreSQLContainer<?> pg = new PostgreSQLContainer<>("postgres:16-alpine");`? | PG syllabus (not asked yet) | | ⬜ |
| Q3 | In a JUnit 5 test class, the `@Container PostgreSQLContainer` field is declared **without** `static`. What happens? A. One container is shared by every test class · B. A new container starts for every test method, which is very slow · C. It doesn't compile · D. The container never starts | PG syllabus (not asked yet) | | ⬜ |
| Q4 | Your concurrency test for the transfer race passes even with the buggy code. The test class is annotated `@Transactional`. Why can that hide the bug? | PG syllabus (not asked yet) | | ⬜ |
| Q5 | Which image tag should Testcontainers use for PostgreSQL, and why not `postgres:latest`? | PG syllabus (not asked yet) | | ⬜ |

### PG Ch 32 — Backup, restore & replication

Level: **Backend integration**. PostgreSQL syllabus chapter 32 of 32 (not asked yet).

| # | Question | First asked | Repeated | Status |
|---|---|---|---|---|
| Q1 | What is the difference between a logical backup (`pg_dump`) and a physical backup (`pg_basebackup` plus WAL archiving)? | PG syllabus (not asked yet) | | ⬜ |
| Q2 | You made a backup with `pg_dump -Fc bank > bank.dump`. How do you restore it? A. `psql -d bank -f bank.dump` · B. `pg_restore -d bank bank.dump` (custom format: restore can be selective, `-t accounts`, and parallel, `-j 4`) · C. Copy the file into the data directory · D. `COPY bank FROM 'bank.dump'` | PG syllabus (not asked yet) | | ⬜ |
| Q3 | At 14:05 IST someone runs `DELETE FROM transactions;` without a `WHERE`. You have a nightly base backup and continuous WAL archiving. How do you recover? | PG syllabus (not asked yet) | | ⬜ |
| Q4 | What is streaming replication, what is the difference between asynchronous and synchronous, and what bug do you get when the app reads from a replica? | PG syllabus (not asked yet) | | ⬜ |
| Q5 | How is logical replication (publications and subscriptions) different from streaming replication, and when is it the right tool? | PG syllabus (not asked yet) | | ⬜ |

### General (first asked SQL days 01–04)

Practice problems from the retired SQL track. The app shows each one inside its matching chapter, after that chapter's own questions.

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

Counts only: **DSA 253** · **Buggy 186** · **Spring Boot 260** · **PostgreSQL 176**.

Highest-priority open items already on the daily backlog:

- 🧩 Two Sum put question (Day 33 Q1); Score of Parentheses Q1–Q3; CarFleet follow-ups (the single-pair prompt is 🔶, the rest ⬜); Daily Temperatures, Generate Parentheses, Contains Duplicate, Valid Anagram, and Group Anagrams follow-ups; frequency-pack `int[26]` vs `HashMap`
- 🐞 Day04 interview follow-ups and knowledge checks; Day05 Decode String checks; general buggy-method checks
- 🧩 NeetCode patterns: 51 new problems across all 16 patterns (209 new `⬜` items)
- 🐞 Pattern snippets: 58 planted-bug Java snippets, 3–4 per pattern (174 new `⬜` items)
- 🐘 PostgreSQL syllabus Ch 1–32 (168 new `⬜` items, one topic per chapter, grouped Beginner → Backend integration)
- 🌱 Labs Ch 4–41 (219 new `⬜` items, one topic per chapter, `I*` = interview task, `K*` = letters-only checks)
- 🌱 Day 02 Q1 + Q3 and Day 03 Q1 + Q2 re-answers; B2 Q3, Q6 and the catch-all sentence (plus the rest of the B2 set); Ch 3 re-answer (Q1 parts 2–3, Q2, Q3, L1–L8, floor vs cap); Ch 2 extra practice Q1–Q3 and the Ch 2 knowledge checks
