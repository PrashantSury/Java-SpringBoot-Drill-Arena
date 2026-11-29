# Buggy model answers

Hidden in the app until you submit your own attempt. Keys are `Track|Topic|ID`.

## Buggy|Method (general, first asked Day 09)|C1
### Answer
**(b)** Read the test's name and its input, and decide which kind of input it represents (normal, edge, error). Then group the failing tests by that kind: one shared cause usually explains a whole group.

## Buggy|Method (general, first asked Day 09)|C2
### Answer
**(b)** The input sits at a **boundary** of what is valid or usual: empty, a single element, zero, the maximum value, all equal values, and so on. Off-by-one and guard bugs live there.

## Buggy|Method (general, first asked Day 09)|C3
### Answer
**(a)** The smallest change that turns the failing tests green without breaking the passing ones. A rewrite, a swallowed exception or a commented-out test hides the bug, and the interviewer is watching you *find* it.

## Buggy|Day04 Largest Rectangle|F1
### Answer
Treat each row as the floor of a histogram:
```text
heights[j] = (matrix[i][j] == 1) ? heights[j] + 1 : 0
```
After each row, run largest-rectangle-in-histogram on `heights` and keep the maximum. That is O(rows × cols) time and O(cols) space (LeetCode 85, Maximal Rectangle).

## Buggy|Day04 Largest Rectangle|F2
### Answer
The monotonic-stack algorithm already works **online**. Process each bar as it arrives, compute areas whenever bars are popped, and keep only the running maximum. At the end of the stream, flush with a sentinel bar of height 0.

Memory is the stack: worst case O(n) for a strictly increasing stream. Store `(height, startIndex)` pairs with `long` indices and a `long` area.

## Buggy|Day04 Largest Rectangle|F3
### Answer
Pick inputs that each hit one branch or one risk:
- `[]` and `[5]`: the empty case and a single bar
- `[0, 0]` and `[2, 0, 2]`: zero heights
- `[2, 1, 2]`, a valley: **empty-stack width**
- `[1, 2, 3, 4]` and `[4, 3, 2, 1]`: increasing (popped only by the end flush) and decreasing (popped at every step)
- all bars equal: equal heights and the `>=` vs `>` pop rule
- huge heights × width, for example 10⁵ bars of 10⁵: an **int overflow** in the area, so use `long`
- `null` and negative heights: the input guards
- 10⁶ bars: proves O(n)

## Buggy|Day04 Largest Rectangle|C1
### Answer
**(a)** The nearest bar on each side that is **shorter** than `h`. The rectangle can't extend past it.

## Buggy|Day04 Largest Rectangle|C2
### Answer
**(b)** A stack whose bars are in **increasing** height. A bar waits there until a shorter bar shows up on its right.

## Buggy|Day04 Largest Rectangle|C3
### Answer
**(b)** Every index is pushed once and popped at most once, so the inner loop runs at most n times **in total**. That gives O(n) overall.

## Buggy|Day04 Largest Rectangle|W1
### Answer
**Symptom table:** the failing tests fall into three groups, one cause each.

| Group | What the wrong answers share | Cause |
|---|---|---|
| inputs containing a `0` height | `IllegalArgumentException` on valid input | the guard was `h <= 0`, so it should be `h < 0` |
| valleys and decreasing runs, e.g. `[2, 1, 2]` | the area is too **small** by one bar when the stack empties | empty-stack width was `i − 1`, so it should be `i` |
| very large inputs | negative or garbage area | `int` overflow, so compute the area in `long` |

**Hand trace of `[2, 1, 2]`** (flush at i = 3 with height 0):
- i=0: push 0 → stack [0]
- i=1 (h=1 < 2): pop 0 → height 2, stack empty → width = 1 → area 2. Push 1.
- i=2: push 2 → [1, 2]
- i=3 (flush): pop 2 → height 2, left = 1 → width 3−1−1 = 1 → area 2. Pop 1 → height 1, stack empty → width = 3 → **area 3**.

The maximum is **3**.

## Buggy|Day04 Largest Rectangle|W2
### Answer
When you pop bar `top`:
- **Right limit = `i`**, the current index. It is the first bar to the right that is shorter, and it is excluded.
- **Left limit = the new `stack.peek()`**, the nearest shorter bar on the left, also excluded.

So width = `i − peek − 1` (the bars strictly between the two limits). If the stack is **empty**, no shorter bar exists on the left, so the rectangle reaches index 0 and **width = `i`**. The height always comes from the **popped** bar, never from the current one.

```text
#   #      bar of height 1 at index 1
# # #      left limit: none (stack empty) -> starts at 0
0 1 2 |3   right limit: i = 3 (flush)     -> width 3, area 3
```

## Buggy|Day05 Decode String|C1
### Answer
**B.** Each `[` opens a new level with its **own** repeat count **and** its **own** text built so far outside it. Both have to come back in LIFO order when its `]` arrives. A single counter can't remember the outer levels.

## Buggy|Day05 Decode String|C2
### Answer
**B.** Each recursion level uses a frame on the thread's stack (often 512 KB–1 MB in total). With 1 000+ levels of nesting that throws `StackOverflowError`. An `ArrayDeque` lives on the heap and grows as needed.

## Buggy|Day05 Decode String|C3
### Answer
**B.** `length * times` in `int` can overflow and turn **negative**. A guard like `> MAX_LEN` then passes, and `repeat` still tries to build a huge string (a decompression bomb). Compute `(long) length * times` and check that before calling `repeat`.

## Buggy|Day06 First Unique Code|Q8
### Answer
**`n − 1`**. Positions run from `0` to `codes.length() − 1`.

## Buggy|Day06 First Unique Code|Q9
### Answer
It stands for **a position (index) in `codes`**, not a letter of the alphabet. A better name is **`i`** (or `pos` / `index`).

## Buggy|Day06 First Unique Code|Q10
### Answer
With the original bound `letter < 26`:
- **Length 4** (for example `"aabb"`): no unique code is found at indices 0–3, so the loop calls `codes.charAt(4)` and throws **`StringIndexOutOfBoundsException`**. It is the *String* being indexed, not an array.
- **30 characters, unique at 28:** the loop stops at index 25, never checks 26–29, and **silently returns −1**. That is a wrong answer with no crash, which makes it the more dangerous bug.

**Fix:** bound the loop by `codes.length()`, not 26.
