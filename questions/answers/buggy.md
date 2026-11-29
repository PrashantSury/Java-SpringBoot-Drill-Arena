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

## Buggy|Arrays & Hashing — First unique character returns the wrong number|B1
### Answer
**B.** `count` is indexed by letter, but the answer is a **position in `s`**. The two numbers only match by accident, when the first unique character happens to be `'a'` at index 0, or `'b'` at index 1, and so on.

## Buggy|Arrays & Hashing — First unique character returns the wrong number|B2
### Answer
`"leetcode"`: the first unique character is `'l'` at index **0**, but the code returns **11** (`'l' - 'a'`). `"loveleetcode"` returns 21 instead of 2.

`"abc"` hides the bug: `'a'` is at index 0 and `'a' - 'a'` is also 0.

## Buggy|Arrays & Hashing — First unique character returns the wrong number|B3
### Answer
Return the loop variable: `return i;`. The first loop counts per **letter**, and the second loop walks **positions** in order, so the first position whose letter has a count of 1 is the answer.

## Buggy|Arrays & Hashing — Anagram check with a 26-slot array|B1
### Answer
**C.** The spec allows any ASCII character. `'A' - 'a'` is **-32**, `' ' - 'a'` is **-65** and `'~' - 'a'` is **29**, all outside the array.

## Buggy|Arrays & Hashing — Anagram check with a 26-slot array|B2
### Answer
`isAnagram("Ab", "bA")` should return **true**, but it throws **`ArrayIndexOutOfBoundsException`** (index -32). `"a b"` vs `"ba "` fails the same way on the space. All-lowercase tests like `"anagram"`/`"nagaram"` pass, which is why the bug survives.

## Buggy|Arrays & Hashing — Anagram check with a 26-slot array|B3
### Answer
Index by the character itself with an array that covers the alphabet: `int[] count = new int[128];` and `count[s.charAt(i)]++` / `count[t.charAt(i)]--`. For full Unicode, use a `HashMap<Character, Integer>` (or `int[65536]`) instead. Either way, every allowed character has its own slot.

## Buggy|Arrays & Hashing — Prefix sums stored in int|B1
### Answer
**B.** With values up to 10⁹, three elements already pass `Integer.MAX_VALUE`. Widening to `long` happens only **after** the `int` subtraction has wrapped.

## Buggy|Arrays & Hashing — Prefix sums stored in int|B2
### Answer
`nums = [1000000000, 1000000000, 1000000000]`, `query(0, 2)`: expected **3000000000**, but it returns **-1294967296** (3 × 10⁹ − 2³²).

A subtle part: `query(1, 2)` returns the right 2000000000. Wrapped `int` differences are still correct modulo 2³², so the bug only appears when the **true range sum** doesn't fit in an `int`. Small tests and short ranges pass.

## Buggy|Arrays & Hashing — Prefix sums stored in int|B3
### Answer
Store the prefix sums as `long`: `private final long[] prefix;` and `prefix = new long[nums.length + 1];`. `prefix[i] + nums[i]` then adds in `long`, and the largest possible sum (10⁵ × 10⁹ = 10¹⁴) fits easily.

## Buggy|Arrays & Hashing — Two Sum stores before it looks|B1
### Answer
**A.** When `nums[i]` is exactly half the target, the lookup finds the entry that was just added for `i` itself.

## Buggy|Arrays & Hashing — Two Sum stores before it looks|B2
### Answer
`[3, 2, 4]`, target 6: expected **`[1, 2]`**, but it returns **`[0, 0]`** (3 + 3, the same element twice). `[3, 3]`, target 6 also returns `[0, 0]` instead of `[0, 1]`. `[2, 7, 11, 15]`, target 9 passes, because no element is half of 9.

## Buggy|Arrays & Hashing — Two Sum stores before it looks|B3
### Answer
Swap the order: look up first, then store.
```java
Integer j = seen.get(target - nums[i]);
if (j != null) return new int[]{j, i};
seen.put(nums[i], i);
```
The map then only holds **earlier** indices, so `j < i` always, and duplicates like `[3, 3]` pair correctly as `[0, 1]`.

## Buggy|Two Pointers — Palindrome check that never moves right|B1
### Answer
**B.** A two-pointer palindrome check must move **both** pointers inward after each match. Here, every remaining left character is compared against the same right one.

## Buggy|Two Pointers — Palindrome check that never moves right|B2
### Answer
`"aba"`: expected **true**, but it returns **false**: after `a == a`, `l` moves to `b`, but `r` is still at the last `a`. `"A man, a plan, a canal: Panama"` also returns false. `"aa"` and `"a"` pass, because the loop ends after one comparison.

## Buggy|Two Pointers — Palindrome check that never moves right|B3
### Answer
Add `r--;` next to `l++;` at the end of the loop body. Each matched pair is then consumed from both ends, and the loop stops when the pointers meet.

## Buggy|Two Pointers — Sorted Two Sum with lo <= hi|B1
### Answer
**A.** When `l == r`, `numbers[l] + numbers[r]` is one element added to itself, which the spec forbids.

## Buggy|Two Pointers — Sorted Two Sum with lo <= hi|B2
### Answer
`[1, 3, 4]`, target 6: there's no valid pair (4, 5 and 7 are the possible sums), so the answer is **`[-1, -1]`**, but the pointers meet on the 3 and it returns **`[2, 2]`**. `[5]`, target 10 returns `[1, 1]`. Tests that always have a real answer, like `[2, 7, 11, 15]`, 9, never notice.

## Buggy|Two Pointers — Sorted Two Sum with lo <= hi|B3
### Answer
Use `while (l < r)`. Two pointers on distinct elements need `l` strictly less than `r`; when they meet, every pair has been ruled out.

## Buggy|Two Pointers — 3Sum without duplicate skipping on l|B1
### Answer
**C.** The outer loop skips duplicate first values, but after a hit the inner pointers only move one step. If the next `nums[l]` is equal (with an equal `nums[r]`), the same triplet is recorded again.

## Buggy|Two Pointers — 3Sum without duplicate skipping on l|B2
### Answer
`[-2, 0, 0, 2, 2]`: expected **`[[-2, 0, 2]]`**, but it returns **`[[-2, 0, 2], [-2, 0, 2]]`**. `[0, 0, 0, 0, 0]` returns `[[0, 0, 0], [0, 0, 0]]`. The classic `[-1, 0, 1, 2, -1, -4]` passes, which is why it's easy to miss.

## Buggy|Two Pointers — 3Sum without duplicate skipping on l|B3
### Answer
After `l++; r--;` on a match, skip equal values: `while (l < r && nums[l] == nums[l - 1]) l++;`. Because the array is sorted and `nums[i]` is fixed, once `nums[l]` is new, `nums[r]` is determined, so one skip loop is enough to prevent duplicates (skipping `r` too is fine and common).

## Buggy|Two Pointers — Container With Most Water moves the wrong side|B1
### Answer
**A.** The area is limited by the shorter wall. Moving the taller one can only shrink the width without raising that limit, so the code discards exactly the candidates that could win.

## Buggy|Two Pointers — Container With Most Water moves the wrong side|B2
### Answer
`[1, 8, 6, 2, 5, 4, 8, 3, 7]`: expected **49** (the walls 8 and 7), but it returns **8**. The left wall of height 1 is never moved, so every area is capped at height 1. Symmetric tests like `[1, 1]` or `[4, 3, 2, 1, 4]` pass.

## Buggy|Two Pointers — Container With Most Water moves the wrong side|B3
### Answer
Swap the moves: `if (h[l] < h[r]) l++; else r--;`. Any container using the shorter wall with a narrower width can't beat the current one, so it's safe to drop that wall.

## Buggy|Sliding Window — Longest substring off by one|B1
### Answer
**B.** With both ends inclusive, the window `[left, right]` holds `right - left + 1` characters. The code under-counts every window by one.

## Buggy|Sliding Window — Longest substring off by one|B2
### Answer
`"a"`: expected **1**, returns **0**. `"abcabcbb"`: expected **3**, returns **2**. The empty string still returns 0, so an "empty input" test alone won't catch it.

## Buggy|Sliding Window — Longest substring off by one|B3
### Answer
`best = Math.max(best, right - left + 1);`. The window is inclusive at both ends, so its size is the index difference plus one.

## Buggy|Sliding Window — Minimum size subarray shrinks only once|B1
### Answer
**B.** After adding a big element, the window may be able to drop **several** elements on the left and still meet the target. With `if`, it drops one and moves on, so the window size never falls below its earlier size.

## Buggy|Sliding Window — Minimum size subarray shrinks only once|B2
### Answer
`target = 7`, `nums = [2, 3, 1, 2, 4, 3]`: expected **2** (`[4, 3]`), returns **4**. `target = 4`, `[1, 4, 4]`: expected **1**, returns 2. A no-answer test (`11`, `[1, 1, 1]` → 0) passes.

## Buggy|Sliding Window — Minimum size subarray shrinks only once|B3
### Answer
Change `if (sum >= target)` to **`while (sum >= target)`**, recording `best` before each shrink. Each element enters and leaves the window at most once, so it's still O(n).

## Buggy|Sliding Window — At most K distinct with stale map entries|B1
### Answer
**B.** `size()` counts **keys**, not non-zero counts. A character that has fully left the window still counts as distinct, so the `while` loop can never be satisfied and keeps moving `left`.

## Buggy|Sliding Window — At most K distinct with stale map entries|B2
### Answer
`"eceba"`, `k = 2`: expected **3** (`"ece"`). When `b` arrives, the loop never sees the size drop, runs `left` up to the `'a'` that isn't in the map yet, and `count.get('a') - 1` unboxes `null`: **`NullPointerException`**. `"abc"`, `k = 2` runs `left` off the end: **`StringIndexOutOfBoundsException`**. Inputs that never exceed k distinct, like `"aa"`, `k = 1`, pass.

## Buggy|Sliding Window — At most K distinct with stale map entries|B3
### Answer
Remove the key when its count reaches 0:
```java
count.put(out, count.get(out) - 1);
if (count.get(out) == 0) count.remove(out);
```
Now `count.size()` is the number of distinct characters **currently in the window**.

## Buggy|Stack — Valid Parentheses pops an empty stack|B1
### Answer
**B.** `ArrayDeque.pop()` throws **`NoSuchElementException`** when empty (it doesn't return `null`). Input that starts with, or has an extra, closing bracket reaches that call.

## Buggy|Stack — Valid Parentheses pops an empty stack|B2
### Answer
`")"`: expected **false**, but it throws **`NoSuchElementException`**. `"())"` throws too. Balanced or open-heavy inputs (`"([]{})"`, `"(("`) pass.

## Buggy|Stack — Valid Parentheses pops an empty stack|B3
### Answer
Guard before popping: `if (stack.isEmpty()) return false;`. A closing bracket with no opener can never be valid, so returning false is the right answer, not just a way to avoid the exception.

## Buggy|Stack — Daily Temperatures with the comparison flipped|B1
### Answer
**C.** A waiting day `j` is answered when `t[i]` is **warmer**, so the pop condition must be `t[i] > t[stack.peek()]`. With `<`, the stack is monotonic in the wrong direction.

## Buggy|Stack — Daily Temperatures with the comparison flipped|B2
### Answer
`[30, 40]`: expected **`[1, 0]`**, returns **`[0, 0]`**. `[40, 30]`: expected `[0, 0]`, returns `[1, 0]`. Flat inputs such as `[30, 30]` pass, because neither comparison is true.

## Buggy|Stack — Daily Temperatures with the comparison flipped|B3
### Answer
Use `t[i] > t[stack.peek()]`. It must be strict: an **equal** temperature is not warmer, so the earlier day keeps waiting. The stack then holds indices with non-increasing temperatures.

## Buggy|Stack — Min Stack loses a duplicate minimum|B1
### Answer
**B.** `mins` must hold one entry per copy of the minimum. With strict `<`, equal values aren't recorded, but `pop` still removes the shared entry.

## Buggy|Stack — Min Stack loses a duplicate minimum|B2
### Answer
`push(0), push(0), pop(), getMin()`: expected **0**, but `mins` is now empty, `peek()` returns `null`, and unboxing it to `int` throws **`NullPointerException`**. Distinct values (`push(2), push(1), pop(), getMin()` → 2) pass.

## Buggy|Stack — Min Stack loses a duplicate minimum|B3
### Answer
Push on ties too: `if (mins.isEmpty() || x <= mins.peek()) mins.push(x);`. Each copy of the minimum gets its own entry, so popping one copy leaves the others.

(Using `equals` in `pop` is already right: `==` on two `Integer` objects compares references and breaks outside the -128 to 127 cache.)

## Buggy|Stack — Decode String reads one digit at a time|B1
### Answer
**C.** The two stacks handle nesting correctly. The bug is in parsing the number: `"10"` becomes 0, and `"12"` becomes 2.

## Buggy|Stack — Decode String reads one digit at a time|B2
### Answer
`"10[a]"`: expected **ten `a`s**, returns **`""`** (the count is 0). `"2[a12[b]]"` returns `"abbabb"` (12 read as 2). Every single-digit test, like `"3[a2[c]]"`, passes.

## Buggy|Stack — Decode String reads one digit at a time|B3
### Answer
Accumulate the digits: `k = k * 10 + (c - '0');`. `k` is already reset to 0 at `[`, so each count starts fresh.

## Buggy|Binary Search — First Bad Version with (lo + hi) / 2|B1
### Answer
**B.** `lo + hi` passes `Integer.MAX_VALUE` once both are above about 1.07 × 10⁹. It wraps to a negative number, and the search wanders off.

## Buggy|Binary Search — First Bad Version with (lo + hi) / 2|B2
### Answer
`n = 2147483647`, with the first bad version also 2147483647: expected **2147483647**. The first `mid` is `(1 + 2147483647) / 2` = **-1073741824**, and from there the search never converges: the call **hangs**, an infinite loop. Small `n` (e.g. `n = 5`, first bad 4) passes.

## Buggy|Binary Search — First Bad Version with (lo + hi) / 2|B3
### Answer
`int mid = lo + (hi - lo) / 2;` (or `(lo + hi) >>> 1`). `hi - lo` never overflows when `0 <= lo <= hi`, and `>>>` treats the wrapped sum as unsigned, which halves it correctly.

## Buggy|Binary Search — Exact search with lo < hi|B1
### Answer
**B.** `lo < hi` belongs to the half-open style (`hi = mid`). This code uses the closed style (`hi = mid - 1`), so it stops one candidate too early.

## Buggy|Binary Search — Exact search with lo < hi|B2
### Answer
`[5]`, target 5: expected **0**, returns **-1**, because the loop never runs. `[1, 3]`, target 3 also returns -1 instead of 1. Targets that are hit exactly at a midpoint (`[1, 3, 5, 7, 9]`, 5) pass.

## Buggy|Binary Search — Exact search with lo < hi|B3
### Answer
`while (lo <= hi)`. In the closed `[lo, hi]` style, the range is empty only when `lo > hi`, and `hi = mid - 1` makes sure the loop still ends.

## Buggy|Binary Search — Last index <= target with lo = mid|B1
### Answer
**B.** With `lo = mid` on one side, `mid` must round **up**. Otherwise a two-element range never shrinks. Here it can also produce `mid = -1`, an invalid index.

## Buggy|Binary Search — Last index <= target with lo = mid|B2
### Answer
`[1, 2]`, target 5: expected **1**. It reaches `lo = 0, hi = 1`, computes `mid = 0` forever, and **never returns** (infinite loop). `[1]`, target 5 computes `mid = -1` and throws **`ArrayIndexOutOfBoundsException`**. A target smaller than everything (`[1, 2, 3]`, 0 → -1) passes.

## Buggy|Binary Search — Last index <= target with lo = mid|B3
### Answer
Round up: `int mid = lo + (hi - lo + 1) / 2;`. Now `mid > lo` whenever `lo < hi`, so both `lo = mid` and `hi = mid - 1` shrink the range, and `mid` is never -1. Rule of thumb: `lo = mid` needs the upper midpoint, `hi = mid` needs the lower one.

## Buggy|Linked List — Reverse loses the rest of the list|B1
### Answer
**B.** After `cur.next = prev`, the pointer to the old next node is gone. `cur = cur.next` then reads the **new** value: `null` on the first step.

## Buggy|Linked List — Reverse loses the rest of the list|B2
### Answer
`1 → 2 → 3`: expected **`3 → 2 → 1`**, returns **`[1]`**: the loop stops after one node, and nodes 2 and 3 are unreachable. Empty and single-node lists pass.

## Buggy|Linked List — Reverse loses the rest of the list|B3
### Answer
Save the next node first:
```java
ListNode next = cur.next;
cur.next = prev;
prev = cur;
cur = next;
```
The order is: save, relink, advance `prev`, advance `cur`.

## Buggy|Linked List — Remove elements without a dummy head|B1
### Answer
**A.** The code looks one node ahead, which works for every node except the first. A dummy node in front gives the head a predecessor too.

## Buggy|Linked List — Remove elements without a dummy head|B2
### Answer
`7 → 7 → 1`, `val = 7`: expected **`[1]`**, returns **`[7, 1]`**. `[7]`, 7 returns `[7]` instead of an empty list (`null`). The LeetCode sample `[1, 2, 6, 3, 6]`, 6 passes, because the head isn't a 6.

## Buggy|Linked List — Remove elements without a dummy head|B3
### Answer
Add a dummy head:
```java
ListNode dummy = new ListNode(0);
dummy.next = head;
ListNode cur = dummy;
// ... same loop ...
return dummy.next;
```
Return `dummy.next`, not `head`: the original head may have been removed.

## Buggy|Linked List — Merge Two Sorted Lists drops the tail|B1
### Answer
**B.** The loop stops as soon as **either** list is empty. Whatever remains in the other list is already sorted and must be linked on in one step.

## Buggy|Linked List — Merge Two Sorted Lists drops the tail|B2
### Answer
`[1, 2, 4]` and `[1, 3, 4]`: expected **`[1, 1, 2, 3, 4, 4]`**, returns **`[1, 1, 2, 3, 4]`**, missing the final 4. `[]` and `[0]` returns an empty list (`null`) instead of `[0]`. Two empty lists pass.

## Buggy|Linked List — Merge Two Sorted Lists drops the tail|B3
### Answer
After the loop: `tail.next = (a != null) ? a : b;`. At most one of them is non-null, and its remaining nodes are already in order, so linking it once is O(1).

## Buggy|Linked List — Cycle check that only guards fast|B1
### Answer
**B.** `fast` jumps two nodes, so the loop must check **both** `fast` and `fast.next` before jumping.

## Buggy|Linked List — Cycle check that only guards fast|B2
### Answer
Any acyclic list with an **odd** number of nodes: `[1]` or `[1, 2, 3]`, expected **false**, throws **`NullPointerException`**. Even-length lists (`[1, 2]`) pass, because `fast` lands exactly on `null`, and lists with a cycle pass.

## Buggy|Linked List — Cycle check that only guards fast|B3
### Answer
`while (fast != null && fast.next != null)`. `&&` short-circuits, so `fast.next` is only read when `fast` isn't null, and `fast.next.next` is then safe (it may be null, which ends the next check).

## Buggy|Trees — Minimum depth counts a missing child|B1
### Answer
**B.** A missing child isn't a leaf. The `null` base case returns 0, so `min` always picks the empty side and stops at a node that still has a child.

## Buggy|Trees — Minimum depth counts a missing child|B2
### Answer
A right-skewed tree `2 → 3 → 4` (level order `[2, null, 3, null, 4]`): expected **3**, returns **1**. Balanced trees like `[3, 9, 20, null, null, 15, 7]` (→ 2) pass, as does the empty tree.

## Buggy|Trees — Minimum depth counts a missing child|B3
### Answer
Handle one-child nodes explicitly:
```java
if (root.left == null) return 1 + minDepth(root.right);
if (root.right == null) return 1 + minDepth(root.left);
return 1 + Math.min(minDepth(root.left), minDepth(root.right));
```
(A leaf has both children null and correctly returns 1 + 0.) BFS that stops at the first leaf works too, and is faster on deep, lopsided trees.

## Buggy|Trees — Validate BST checks only the parent|B1
### Answer
**B.** The local check misses a grandchild that's on the wrong side of an ancestor. Each node must sit inside a **range** inherited from all its ancestors.

## Buggy|Trees — Validate BST checks only the parent|B2
### Answer
`[5, 4, 6, null, null, 3, 7]`: 3 is the left child of 6 (fine locally), but it's in 5's right subtree, so the tree is **not** a BST. Expected **false**, returns **true**. Small trees like `[2, 1, 3]` pass.

## Buggy|Trees — Validate BST checks only the parent|B3
### Answer
Pass bounds down:
```java
boolean isValidBST(TreeNode root) { return valid(root, Long.MIN_VALUE, Long.MAX_VALUE); }
boolean valid(TreeNode n, long lo, long hi) {
    if (n == null) return true;
    if (n.val <= lo || n.val >= hi) return false;
    return valid(n.left, lo, n.val) && valid(n.right, n.val, hi);
}
```
The bounds are `long` so a node holding `Integer.MIN_VALUE` or `MAX_VALUE` still passes. An in-order traversal that checks values are strictly increasing also works.

## Buggy|Trees — Insert into BST ignores the recursive result|B1
### Answer
**B.** The node is only created at the `null` position, and returned to a caller that throws it away. Java passes references by value, so the call can't change `root.left` by itself.

## Buggy|Trees — Insert into BST ignores the recursive result|B2
### Answer
`[4, 2, 7]`, insert 5: expected **`[4, 2, 7, null, null, 5]`**, but the tree comes back **unchanged** (`[4, 2, 7]`). Inserting into an empty tree passes (`[5]`), because that's the only case where the returned node is used.

## Buggy|Trees — Insert into BST ignores the recursive result|B3
### Answer
Assign the result: `root.left = insertIntoBST(root.left, val);` and `root.right = insertIntoBST(root.right, val);`. Each call returns the (possibly new) root of its subtree, and the parent stores it.

## Buggy|Trees — Path Sum counts paths that end at null|B1
### Answer
**B.** A leaf is a node with **both** children null. Checking at `null` also counts the missing side of a one-child node.

## Buggy|Trees — Path Sum counts paths that end at null|B2
### Answer
Tree `[1, 2]` (root 1, left child 2), target **1**: the only root-to-leaf path is 1 → 2 = 3, so the answer is **false**, but the empty right side of the root makes it return **true**. An empty tree with target 0 also returns true (it should be false). The LeetCode sample, target 22, passes.

## Buggy|Trees — Path Sum counts paths that end at null|B3
### Answer
Check at the leaf, not at null:
```java
if (root == null) return false;
if (root.left == null && root.right == null) return target == root.val;
```
followed by the same recursive line.

## Buggy|Heap / Priority Queue — Kth largest with a max-heap|B1
### Answer
**B.** To keep the k largest, evict the **smallest** of them each time, so the heap must be a **min**-heap, and its top is then the k-th largest.

## Buggy|Heap / Priority Queue — Kth largest with a max-heap|B2
### Answer
`[3, 2, 1, 5, 6, 4]`, `k = 2`: expected **5**, returns **2**. `[3, 2, 1]`, `k = 3` returns 3 instead of 1. A single element or `k = 1` with one value passes.

## Buggy|Heap / Priority Queue — Kth largest with a max-heap|B3
### Answer
Use a min-heap: `new PriorityQueue<>()` (natural order). After every insert past size k, `poll()` removes the smallest, so the heap ends up holding the k largest, with the k-th largest on top. O(n log k).

## Buggy|Heap / Priority Queue — Comparator written as a - b|B1
### Answer
**B.** A comparator only needs the **sign** right, but `a - b` wraps for differences beyond the `int` range: `1 - (-2147483648)` = **-2147483647**, which says 1 < MIN_VALUE.

## Buggy|Heap / Priority Queue — Comparator written as a - b|B2
### Answer
`nums = [Integer.MIN_VALUE, 1]`, `k = 1`: expected **`[-2147483648]`**, returns **`[1]`**. Small values (`[5, 1, 3]`, 2 → `[1, 3]`) pass, which is why tests on toy data never find it.

## Buggy|Heap / Priority Queue — Comparator written as a - b|B3
### Answer
`new PriorityQueue<>(Integer::compare)` (or just `new PriorityQueue<>()` for natural order). `Integer.compare` compares without subtracting, so it can't overflow. The same applies to `long` and to comparators on fields: use `Long.compare`, or `Comparator.comparingInt(...)`.

## Buggy|Heap / Priority Queue — Kth smallest polls one too many|B1
### Answer
**B.** After polling the k-1 smallest values, the k-th smallest is on top. Polling k of them goes one past it.

## Buggy|Heap / Priority Queue — Kth smallest polls one too many|B2
### Answer
`[3, 1, 2]`, `k = 1`: expected **1**, returns **2**. With `k = 3` (= n), the heap is empty, `peek()` returns `null`, and unboxing to `int` throws **`NullPointerException`**.

## Buggy|Heap / Priority Queue — Kth smallest polls one too many|B3
### Answer
Poll `k - 1` times: `for (int i = 0; i < k - 1; i++) heap.poll();` then `return heap.peek();`. (Or poll k times and return the last value polled.) For large n with small k, a size-k **max**-heap is O(n log k) instead of O(n log n).

## Buggy|Backtracking — Subsets never undoes the choice|B1
### Answer
**B.** Backtracking is choose → explore → **un-choose**. Without the last step, `path` keeps growing across sibling branches.

## Buggy|Backtracking — Subsets never undoes the choice|B2
### Answer
`[1, 2]`: expected **`[[], [1], [1, 2], [2]]`**, returns **`[[], [1], [1, 2], [1, 2, 2]]`**: the branch meant to be `[2]` starts from the leftover `[1, 2]`. A single element (`[5]`) passes, because there's no sibling branch to pollute.

## Buggy|Backtracking — Subsets never undoes the choice|B3
### Answer
Undo after the recursive call: `path.remove(path.size() - 1);`. Use the **index** form. On a `List<Integer>`, `path.remove(nums[i])` would call `remove(int index)`, not `remove(Object)`, which is another classic bug.

## Buggy|Backtracking — Permutations adds the shared list|B1
### Answer
**B.** `res` holds n! pointers to the same `ArrayList`. The choose/un-choose steps are fine, which is exactly why the list ends empty.

## Buggy|Backtracking — Permutations adds the shared list|B2
### Answer
`[1, 2]`: expected **`[[1, 2], [2, 1]]`**, returns **`[[], []]`**. A test that only checks `res.size()` (6 for `[1, 2, 3]`) passes, so assert on the contents.

## Buggy|Backtracking — Permutations adds the shared list|B3
### Answer
Snapshot at the leaf: `res.add(new ArrayList<>(path));`. The copy is taken at the moment the permutation is complete, so later changes to `path` don't affect it.

## Buggy|Backtracking — Combination Sum restarts at index 0|B1
### Answer
**A.** Without a `start` index, `[2, 3]` and `[3, 2]` are different paths in the tree. That makes them **permutations**, but the problem asks for **combinations**.

## Buggy|Backtracking — Combination Sum restarts at index 0|B2
### Answer
`[2, 3]`, target 5: expected **`[[2, 3]]`**, returns **`[[2, 3], [3, 2]]`**. `[2, 3, 6, 7]`, 7 returns 4 lists instead of `[[2, 2, 3], [7]]`. Inputs with exactly one combination made of one repeated value (`[7]`, 7) or no answer (`[2]`, 1) pass.

## Buggy|Backtracking — Combination Sum restarts at index 0|B3
### Answer
Add a `start` parameter: loop `for (int i = start; ...)` and recurse with `dfs(cands, i, remaining - cands[i], ...)`. Recursing with `i` (not `i + 1`) still allows reuse of the same number, and never going back to earlier indices keeps each combination in non-decreasing index order, so it appears only once.

## Buggy|Backtracking — Subsets II skips too much|B1
### Answer
**B.** The rule is "don't pick the same value twice **at the same depth**". `i > start` means "not the first option at this level". `i > 0` forbids taking the second 2 right after the first one.

## Buggy|Backtracking — Subsets II skips too much|B2
### Answer
`[1, 2, 2]`: expected **6** subsets, `[[], [1], [1, 2], [1, 2, 2], [2], [2, 2]]`, but it returns **`[[], [1], [1, 2], [2]]`**, missing `[1, 2, 2]` and `[2, 2]`. Inputs without duplicates (`[1, 2, 3]` → 8) pass.

## Buggy|Backtracking — Subsets II skips too much|B3
### Answer
`if (i > start && nums[i] == nums[i - 1]) continue;`. The first copy of a value can always be taken at a new depth; only later copies at the **same** depth would repeat a subset.

## Buggy|Tries — Trie search ignores isEnd|B1
### Answer
**B.** Reaching the last node only proves the **prefix** exists. A word exists only if that node is marked `isEnd`. `search` behaves like `startsWith`.

## Buggy|Tries — Trie search ignores isEnd|B2
### Answer
`insert("apple")`, then `search("app")`: expected **false**, returns **true**. Searching the exact word, a longer word (`"apples"` → false), or a prefix that was also inserted all pass.

## Buggy|Tries — Trie search ignores isEnd|B3
### Answer
End `search` with `return node.isEnd;`. `startsWith` keeps returning true after the loop; only `search` needs the flag.

## Buggy|Tries — Trie child index uses 'A'|B1
### Answer
**B.** `'a'` is 97 and `'A'` is 65, so the offset is wrong by 32. Every lowercase letter maps outside `[0, 25]`.

## Buggy|Tries — Trie child index uses 'A'|B2
### Answer
`insert("a")`: expected to succeed, but it throws **`ArrayIndexOutOfBoundsException`** (index 32). Only `insert("")` gets through, because it never touches the array, so a suite that skips real words won't catch it.

## Buggy|Tries — Trie child index uses 'A'|B3
### Answer
`int i = c - 'a';`. If input might not be lowercase, validate it (or call `Character.toLowerCase`) before indexing, instead of letting the array throw.

## Buggy|Tries — Word Search II never restores the board|B1
### Answer
**B.** Marking a cell is half of the backtracking pair. Without restoring `b[r][c] = ch`, the board is permanently damaged after the first DFS that enters a cell.

## Buggy|Tries — Word Search II never restores the board|B2
### Answer
`board = [[a, b], [c, d]]`, `words = ["ab", "ca"]`: expected **`[ab, ca]`**, returns **`[ab]`**. Finding `"ab"` from (0,0) leaves `a` and `b` as `'#'`, so `"ca"`, starting at (1,0), can't step back onto `a`. A single word passes, which hides the bug.

## Buggy|Tries — Word Search II never restores the board|B3
### Answer
Restore the cell after the four recursive calls: `b[r][c] = ch;`. (Setting `node.word = null` after a hit is intentional: it stops the same word being reported twice.) It also leaves the caller's board unchanged, which matters if the board is reused.

## Buggy|Graphs — Number of Islands with an off-by-one bounds check|B1
### Answer
**B.** Valid rows are `0` to `g.length - 1`, so `g.length` itself is out of range. The `||` chain then evaluates `g[r][c]` on it.

## Buggy|Graphs — Number of Islands with an off-by-one bounds check|B2
### Answer
Any land cell on the **bottom row or right column**, e.g. `[["1"]]`: expected **1**, throws **`ArrayIndexOutOfBoundsException`**. All-water grids, and islands surrounded by water inside the grid, pass, because the DFS never steps outside.

## Buggy|Graphs — Number of Islands with an off-by-one bounds check|B3
### Answer
`r >= g.length || c >= g[0].length`. Keep the bounds checks **before** `g[r][c]` in the same `||` chain, so short-circuiting stops the bad index from being read.

## Buggy|Graphs — Reachability without a visited set|B1
### Answer
**B.** Without a visited set, a cycle such as 0 → 1 → 0 sends the DFS back and forth until the thread stack runs out.

## Buggy|Graphs — Reachability without a visited set|B2
### Answer
`0 → 1`, `1 → 0`, node 2 isolated, `canReach(0, 2)`: expected **false**, throws **`StackOverflowError`**. Acyclic graphs (`0 → 1 → 2`) pass, and so does a cyclic graph when the target is found before the cycle is explored.

## Buggy|Graphs — Reachability without a visited set|B3
### Answer
Track visited nodes:
```java
boolean dfs(List<List<Integer>> adj, int u, int dst, boolean[] seen) {
    if (u == dst) return true;
    seen[u] = true;
    for (int nb : adj.get(u))
        if (!seen[nb] && dfs(adj, nb, dst, seen)) return true;
    return false;
}
```
Each node is expanded at most once: O(V + E). For very deep graphs, use BFS or an explicit stack.

## Buggy|Graphs — Course Schedule cycle check with one boolean|B1
### Answer
**B.** Reaching a node that was **fully explored** before is normal in a DAG. Only meeting a node that's still on the **current recursion path** means a cycle.

## Buggy|Graphs — Course Schedule cycle check with one boolean|B2
### Answer
`n = 2`, `prereq = [[1, 0]]` (take 0, then 1): expected **true**, returns **false**: the DFS from 0 marks 1, then the outer loop starts at 1 and sees it as visited. Real cycles (`[[1, 0], [0, 1]]` → false) and graphs with no edges pass.

## Buggy|Graphs — Course Schedule cycle check with one boolean|B3
### Answer
Use three states: 0 = new, 1 = on the current path, 2 = done.
```java
if (state[u] == 1) return true;    // back edge: cycle
if (state[u] == 2) return false;   // already proven safe
state[u] = 1;
for (int v : adj.get(u)) if (hasCycle(adj, v, state)) return true;
state[u] = 2;
return false;
```
Kahn's algorithm (BFS by in-degree) avoids recursion entirely.

## Buggy|1-D Dynamic Programming — House Robber with the wrong second base case|B1
### Answer
**B.** `dp[i]` = the best total using houses 0..i. With two houses you take the richer one. The code forces house 1, and everything after inherits the error.

## Buggy|1-D Dynamic Programming — House Robber with the wrong second base case|B2
### Answer
`[2, 1]`: expected **2**, returns **1**. `[2, 1, 1, 2]`: expected **4**, returns **3**. `[5]` throws **`ArrayIndexOutOfBoundsException`**. The sample `[1, 2, 3, 1]` passes, because `nums[1] >= nums[0]` there.

## Buggy|1-D Dynamic Programming — House Robber with the wrong second base case|B3
### Answer
```java
if (nums.length == 1) return nums[0];
dp[0] = nums[0];
dp[1] = Math.max(nums[0], nums[1]);
```
Base cases must mean the same thing as the recurrence: "best up to index i".

## Buggy|1-D Dynamic Programming — Coin Change table one slot short|B1
### Answer
**B.** Indices 0..amount are `amount + 1` values. The loop and the return both stop one short, so the method answers for `amount - 1`.

## Buggy|1-D Dynamic Programming — Coin Change table one slot short|B2
### Answer
`[1, 2, 5]`, 11: expected **3**, returns **2** (the answer for 10). `[2]`, 3 returns 1 instead of -1. `amount = 0` throws **`ArrayIndexOutOfBoundsException`** on `dp[0] = 0` (the array has length 0).

## Buggy|1-D Dynamic Programming — Coin Change table one slot short|B3
### Answer
`new int[amount + 1]`, loop `a <= amount`, and return `dp[amount] > amount ? -1 : dp[amount]`. Then `dp[0] = 0` is valid even for amount 0.

## Buggy|1-D Dynamic Programming — Coin Change with Integer.MAX_VALUE as infinity|B1
### Answer
**B.** `Integer.MAX_VALUE + 1` wraps to **-2147483648**. The sentinel turns into the smallest possible value and spreads to other amounts.

## Buggy|1-D Dynamic Programming — Coin Change with Integer.MAX_VALUE as infinity|B2
### Answer
`[2]`, 3: `dp[1]` stays `MAX_VALUE`, then `dp[3] = min(MAX, dp[1] + 1)` = **-2147483648**, and that's returned instead of **-1**. When every amount is reachable (`[1, 2, 5]`, 11 → 3), it passes, because `+ 1` is never applied to the sentinel.

## Buggy|1-D Dynamic Programming — Coin Change with Integer.MAX_VALUE as infinity|B3
### Answer
Skip impossible states: `if (c <= a && dp[a - c] != Integer.MAX_VALUE) dp[a] = ...`. Or use `amount + 1` as the sentinel: it's larger than any real answer, and adding 1 can't overflow.

## Buggy|1-D Dynamic Programming — LIS with dp never initialised|B1
### Answer
**B.** The base case of "longest increasing subsequence ending at i" is the element by itself, length 1. Starting from 0 shifts every value down by one.

## Buggy|1-D Dynamic Programming — LIS with dp never initialised|B2
### Answer
`[10, 9, 2, 5, 3, 7, 101, 18]`: expected **4**, returns **3**. `[5]`: expected **1**, returns **0**. The empty array (0) passes.

## Buggy|1-D Dynamic Programming — LIS with dp never initialised|B3
### Answer
`Arrays.fill(dp, 1);` right after creating the array (or set `dp[i] = 1` at the start of the outer loop). Taking `max(best, …)` over all `dp[i]` is already correct.

## Buggy|2-D Dynamic Programming — Unique Paths returns dp[n-1][m-1]|B1
### Answer
**B.** The table is indexed `[row][col]`. `dp[n - 1][m - 1]` is only the same cell when `m == n`.

## Buggy|2-D Dynamic Programming — Unique Paths returns dp[n-1][m-1]|B2
### Answer
Any non-square grid: `m = 3, n = 7`: expected **28**, throws **`ArrayIndexOutOfBoundsException`** (`dp[6]` doesn't exist). Square tests (`3, 3` → 6) and `1, 1` pass, which is why a square-only test suite misses it.

## Buggy|2-D Dynamic Programming — Unique Paths returns dp[n-1][m-1]|B3
### Answer
`return dp[m - 1][n - 1];`. A good habit: name the loop variables `r`/`c` and the sizes `rows`/`cols`, and always test one non-square case.

## Buggy|2-D Dynamic Programming — Unique Paths II first row ignores earlier obstacles|B1
### Answer
**B.** The first row can only be reached by moving right along it. Once an obstacle blocks it, every later cell in that row has 0 paths. The same goes for the first column.

## Buggy|2-D Dynamic Programming — Unique Paths II first row ignores earlier obstacles|B2
### Answer
`[[0, 1, 0]]`: expected **0**, returns **1**. `[[0], [1], [0]]` also returns 1 instead of 0. The classic sample with the obstacle in the middle (`[[0,0,0],[0,1,0],[0,0,0]]` → 2) passes.

## Buggy|2-D Dynamic Programming — Unique Paths II first row ignores earlier obstacles|B3
### Answer
Build the first row and column from their neighbour:
```java
dp[0][0] = grid[0][0] == 1 ? 0 : 1;
for (int r = 1; r < m; r++) dp[r][0] = grid[r][0] == 1 ? 0 : dp[r - 1][0];
for (int c = 1; c < n; c++) dp[0][c] = grid[0][c] == 1 ? 0 : dp[0][c - 1];
```
This also returns 0 when the start cell itself is blocked.

## Buggy|2-D Dynamic Programming — 0/1 knapsack loops capacity upward|B1
### Answer
**B.** The 1-D version is a compressed 2-D table: `dp[w - wt[i]]` should still hold the **previous item's** row. Going upward overwrites it first, which turns the code into the **unbounded** knapsack.

## Buggy|2-D Dynamic Programming — 0/1 knapsack loops capacity upward|B2
### Answer
`wt = [1]`, `val = [10]`, `W = 3`: expected **10**, returns **30** (item used three times). `wt = [1, 3, 4]`, `val = [15, 20, 30]`, `W = 4`: expected **35**, returns **60**. An item that doesn't fit at all (→ 0) passes.

## Buggy|2-D Dynamic Programming — 0/1 knapsack loops capacity upward|B3
### Answer
Loop capacity **downward**: `for (int w = W; w >= wt[i]; w--)`. Each `dp[w]` then reads `dp[w - wt[i]]` before it's updated for item i, so every item counts at most once. Loop order is the whole difference between 0/1 and unbounded knapsack.

## Buggy|Greedy — Kadane that assumes an empty subarray|B1
### Answer
**B.** The spec says non-empty. With every value negative, the right answer is the largest single value, which is below 0.

## Buggy|Greedy — Kadane that assumes an empty subarray|B2
### Answer
`[-3, -1, -2]`: expected **-1**, returns **0**. `[-7]` returns 0 instead of -7. Any input with at least one positive number (the classic sample → 6) passes.

## Buggy|Greedy — Kadane that assumes an empty subarray|B3
### Answer
```java
int best = Integer.MIN_VALUE, cur = 0;
for (int x : nums) {
    cur = Math.max(x, cur + x);   // extend or restart AT x
    best = Math.max(best, cur);
}
```
(Or start both at `nums[0]` and loop from index 1.) Restarting at `x` instead of at 0 keeps the subarray non-empty.

## Buggy|Greedy — Gas Station never resets the tank|B1
### Answer
**B.** Moving the start means a fresh trip from `i + 1` with an empty tank. Keeping the negative running sum makes the next stations fail for the old start's debt.

## Buggy|Greedy — Gas Station never resets the tank|B2
### Answer
`gas = [1, 2, 3, 4, 5]`, `cost = [3, 4, 5, 1, 2]`: expected **3**, returns **4**: at station 3 the real tank (from start 3) is +3, but the stale tank is -3, so the start moves again. Impossible inputs (→ -1) and inputs where 0 is the answer pass.

## Buggy|Greedy — Gas Station never resets the tank|B3
### Answer
Reset with the start: `if (tank < 0) { start = i + 1; tank = 0; }`. `total` must **not** reset: it decides, over the whole circle, whether any answer exists.

## Buggy|Greedy — Jump Game II jumps as far as possible|B1
### Answer
**B.** Locally longest isn't globally best. The right greedy rule looks one step ahead: from all cells reachable in the current jump, which gets furthest with the next one?

## Buggy|Greedy — Jump Game II jumps as far as possible|B2
### Answer
`[2, 3, 1, 1, 4]`: expected **2** (0 → 1 → 4), returns **3** (0 → 2 → 3 → 4). `[2, 3, 0, 1, 4]` lands on the 0 and **loops forever**. All-ones inputs and `[0]` pass.

## Buggy|Greedy — Jump Game II jumps as far as possible|B3
### Answer
BFS by levels:
```java
int jumps = 0, end = 0, farthest = 0;
for (int i = 0; i < nums.length - 1; i++) {
    farthest = Math.max(farthest, i + nums[i]);
    if (i == end) { jumps++; end = farthest; }
}
```
`end` is the edge of what the current number of jumps can reach. When `i` gets there, one more jump is needed, and the best one reaches `farthest`.

## Buggy|Greedy — Non-overlapping intervals sorted by start|B1
### Answer
**B.** An interval that starts early can be very long and block everything after it. Keeping the earliest **end** is the choice you can prove (the exchange argument).

## Buggy|Greedy — Non-overlapping intervals sorted by start|B2
### Answer
`[[1, 10], [2, 3], [3, 4]]`: expected **1** (remove `[1, 10]`), returns **2** (keeps `[1, 10]` and removes the other two). The LeetCode sample `[[1,2],[2,3],[3,4],[1,3]]` → 1 passes.

## Buggy|Greedy — Non-overlapping intervals sorted by start|B3
### Answer
Sort by **end**: `Arrays.sort(in, (a, b) -> Integer.compare(a[1], b[1]));`. With the earliest finish kept each time, every later choice has the most free time. The rest of the loop stays the same.

## Buggy|Intervals — Merge Intervals without sorting|B1
### Answer
**B.** Merging by looking at the previous interval only works when intervals are in start order. Unsorted input gives unsorted, unmerged, or wrongly merged output.

## Buggy|Intervals — Merge Intervals without sorting|B2
### Answer
`[[8, 10], [1, 3], [2, 6]]`: expected **`[[1, 6], [8, 10]]`**, returns **`[[8, 10]]`**: `[1, 3]` and `[2, 6]` both start before 10, so they're swallowed into `[8, 10]`. `[[1, 4], [0, 4]]` returns `[[1, 4]]`, losing the start 0 (expected `[[0, 4]]`). Already-sorted samples pass.

## Buggy|Intervals — Merge Intervals without sorting|B3
### Answer
Sort by start first (sort a copy, so the caller's array order isn't changed):
```java
intervals = intervals.clone();
Arrays.sort(intervals, (a, b) -> Integer.compare(a[0], b[0]));
```
O(n log n) overall.

## Buggy|Intervals — Merge Intervals with < for touching|B1
### Answer
**B.** It's a boundary decision: closed intervals that share an endpoint overlap at that point. The comparison has to be `<=`.

## Buggy|Intervals — Merge Intervals with < for touching|B2
### Answer
`[[1, 4], [4, 5]]`: expected **`[[1, 5]]`**, returns **`[[1, 4], [4, 5]]`**. Samples with real overlap (`[[1, 3], [2, 6], [8, 10]]`) pass, which is why boundary tests matter.

## Buggy|Intervals — Merge Intervals with < for touching|B3
### Answer
`iv[0] <= last[1]`. In an interview, say the rule out loud ("touching counts as overlapping here"), because some problems, like Meeting Rooms, use the opposite rule.

## Buggy|Intervals — Merge Intervals that changes the caller's data|B1
### Answer
**B.** The **returned** value is correct, which is why this bug survives normal tests. But afterwards the caller's array is re-ordered, and its inner arrays hold merged ends.

## Buggy|Intervals — Merge Intervals that changes the caller's data|B2
### Answer
```java
int[][] in = {{2, 6}, {1, 3}};
merge(in);
```
`merge` correctly returns `[[1, 6]]`, but now **`in` is `[[1, 6], [2, 6]]`** (sorted, and `{1, 3}` became `{1, 6}`). It should still be `[[2, 6], [1, 3]]`. Only a test that checks the input **after** the call catches it.

## Buggy|Intervals — Merge Intervals that changes the caller's data|B3
### Answer
Work on copies:
```java
intervals = intervals.clone();          // new outer array: the sort no longer reorders the caller's
// ...
out.add(new int[]{iv[0], iv[1]});       // new inner array: merging no longer edits the caller's
```
`clone()` on an `int[][]` is **shallow**: it copies the outer array of references, not the inner arrays. That's why the second change is needed too.

## Buggy|Intervals — Meeting Rooms II frees a room too late|B1
### Answer
**B.** The spec says a meeting ending at t frees its room for one starting at t, so the reuse test is `earliestEnd <= start`.

## Buggy|Intervals — Meeting Rooms II frees a room too late|B2
### Answer
`[[1, 5], [5, 8]]`: expected **1**, returns **2**. The standard samples (`[[0, 30], [5, 10], [15, 20]]` → 2, `[[7, 10], [2, 4]]` → 1) pass, because no meeting starts exactly when another ends.

## Buggy|Intervals — Meeting Rooms II frees a room too late|B3
### Answer
`if (!ends.isEmpty() && ends.peek() <= mt[0]) ends.poll();`. Polling at most once per meeting is enough: you only need one free room for the current meeting.

## Buggy|Bit Manipulation — Counting set bits with >>|B1
### Answer
**B.** `-1 >> 1` is still `-1`. For bit-by-bit work on values treated as unsigned, use the **logical** shift `>>>`, which brings in zeros.

## Buggy|Bit Manipulation — Counting set bits with >>|B2
### Answer
`-1` (all 32 bits set): expected **32**, but the loop **never ends**. `Integer.MIN_VALUE` (expected 1) also hangs. Every non-negative input (`11` → 3) passes. Changing the condition to `n > 0` would stop the hang, but then negatives return **0**, which is still wrong.

## Buggy|Bit Manipulation — Counting set bits with >>|B3
### Answer
`n >>>= 1;`. After at most 32 shifts, `n` is 0. Alternatives: `n &= n - 1` (clears the lowest set bit, one step per 1 bit), or `Integer.bitCount(n)`.

## Buggy|Bit Manipulation — Counting Bits with + and & precedence|B1
### Answer
**B.** Precedence, from high to low: `+ -`, then `<< >> >>>`, then comparisons, then `&`, then `^`, then `|`. The expression parses as `(bits[i >> 1] + i) & 1`.

## Buggy|Bit Manipulation — Counting Bits with + and & precedence|B2
### Answer
`n = 5`: expected **`[0, 1, 1, 2, 1, 2]`**, returns **`[0, 1, 1, 0, 1, 0]`**. `n = 2` passes (`[0, 1, 1]`), because no answer there is above 1. You need a number with two set bits, like 3, to see it.

## Buggy|Bit Manipulation — Counting Bits with + and & precedence|B3
### Answer
Parenthesise: `bits[i] = bits[i >> 1] + (i & 1);`. In bit code, add parentheses whenever you mix `&`, `\|` or `^` with arithmetic or comparisons. (`n & 1 == 1` doesn't even compile in Java: `1 == 1` is a boolean.)

## Buggy|Bit Manipulation — Long bit count with an int mask|B1
### Answer
**B.** For `int`, the shift distance is taken `& 31`, so `i = 32..63` repeat the masks for 0..31. And `1 << 31` = `0x80000000` becomes `0xFFFFFFFF80000000L` when widened for the `&` with a `long`.

## Buggy|Bit Manipulation — Long bit count with an int mask|B2
### Answer
`x = 1L << 40`: expected **1**, returns **2** (it matches the sign-extended mask at i = 31 and again at i = 63). `x = 5L` returns 4 instead of 2 (bits 0 and 2 are each counted twice, at i and i + 32). A sneaky one: `-1L` **passes** (64), because the double counts and the missed high bits happen to cancel out.

## Buggy|Bit Manipulation — Long bit count with an int mask|B3
### Answer
Use a long mask: `(x & (1L << i)) != 0`. Even better: `Long.bitCount(x)`, or shift `x` with `>>>` and test `x & 1`. Rule: when the value is a `long`, every literal in the mask must be `long` too (`1L`, `0xFFL`).

## Buggy|Bit Manipulation — Midpoint with + and >> precedence|B1
### Answer
**B.** The intent was `lo + ((hi - lo) >> 1)`. Without the inner parentheses, `mid` becomes `hi / 2`, which can be **below `lo`**.

## Buggy|Bit Manipulation — Midpoint with + and >> precedence|B2
### Answer
`[1, 2, 3, 4, 5]`, target 5: expected **4**. After `lo = 3`, `mid = 4 >> 1 = 2` again and again, so `lo` stays 3: **infinite loop**. Targets in the left half (1 → 0) and the middle (3 → 2) pass.

## Buggy|Bit Manipulation — Midpoint with + and >> precedence|B3
### Answer
`int mid = lo + ((hi - lo) >> 1);` or simply `(lo + hi) >>> 1`. Rule: whenever a shift sits next to `+` or `-`, parenthesise it.

## Buggy|Concept checks — Method|C1
### Answer
**B.** Only an input where x appears more than once tells the first match from the last one. The others give the same answer either way.

## Buggy|Concept checks — Method|C2
### Answer
**A.** Planted bugs are usually placed where typical inputs never reach: empty input, one item, duplicates, ties or limits.

## Buggy|Concept checks — Arrays & Hashing|C1
### Answer
**C.** `get` returns `null` for a missing key, and unboxing `null` to do `+ 1` throws a NullPointerException at runtime.

## Buggy|Concept checks — Arrays & Hashing|C2
### Answer
**B.** `merge` puts 1 for a new key and otherwise adds 1 to the old value. A throws on a new key, C never goes past 1, and D doesn't compile.

## Buggy|Concept checks — Two Pointers|C1
### Answer
**B.** "rhythm" has no a, e, i, o or u, so l keeps moving until `charAt(6)` throws.

## Buggy|Concept checks — Two Pointers|C2
### Answer
**B.** The inner loop can run past the other pointer, or off the array, unless it re-checks the bound itself.

## Buggy|Concept checks — Sliding Window|C1
### Answer
**B.** The first sum is 2 + 8 + 1 = 11. Sliding adds 5 without removing 2, giving 16. The right value is 8 + 1 + 5 = 14.

## Buggy|Concept checks — Sliding Window|C2
### Answer
**A.** A short hand trace shows the moment the running state and the real window stop matching.

## Buggy|Concept checks — Stack|C1
### Answer
**B.** `peek` doesn't remove the item, so `isEmpty()` stays false and the loop runs forever (until memory runs out).

## Buggy|Concept checks — Stack|C2
### Answer
**B.** `push` and `pop` work on the head of the deque, which is the stack's top. `peek` only reads it, and `getLast` reads the bottom.

## Buggy|Concept checks — Binary Search|C1
### Answer
**C.** mid = 1 (3 < 7) sets hi = 0. mid = 0 (1 < 7) sets hi = -1. The loop ends without finding 7, so it returns -1.

## Buggy|Concept checks — Binary Search|C2
### Answer
**A.** Ends and missing targets are where bound and direction mistakes show up; the middle value usually passes anyway.

## Buggy|Concept checks — Linked List|C1
### Answer
**B.** It counts 6, moves to 1, then stops because 1 has no next node. n = 1.

## Buggy|Concept checks — Linked List|C2
### Answer
**B.** `cur.next` is read on a null reference before the loop body ever runs.

## Buggy|Concept checks — Trees|C1
### Answer
**C.** The node adds 1 and each of its two null children adds 1 more, so it reports 3 instead of 1.

## Buggy|Concept checks — Trees|C2
### Answer
**A.** An empty tree has no nodes. Returning anything else adds a wrong amount at every missing child.

## Buggy|Concept checks — Heap / Priority Queue|C1
### Answer
**B.** The heap compares items only when they are added or removed, so an in-place change leaves the order stale.

## Buggy|Concept checks — Heap / Priority Queue|C2
### Answer
**B.** Removing and re-adding lets the heap place the item correctly. (Adding a new entry and skipping stale ones later also works.)

## Buggy|Concept checks — Backtracking|C1
### Answer
**B.** The path keeps growing past the target length, the recursion never ends, and the call stack overflows.

## Buggy|Concept checks — Backtracking|C2
### Answer
**A.** Only the current call ends; the parent call carries on with its next choice.

## Buggy|Concept checks — Tries|C1
### Answer
**B.** g and o both hang off the root. Search goes to g and finds no child o, so it returns false.

## Buggy|Concept checks — Tries|C2
### Answer
**A.** One short word makes the wrong shape visible in seconds.

## Buggy|Concept checks — Graphs|C1
### Answer
**C.** {0,1} is right, {1,0} is down, {-1,0} is up. Nothing moves the column by -1, so left is missing.

## Buggy|Concept checks — Graphs|C2
### Answer
**B.** The start cell and the cell to its right are filled. The left cell is never reached.

## Buggy|Concept checks — 1-D Dynamic Programming|C1
### Answer
**A.** Java arrays have no negative indexes. Reading `dp[-2]` throws at once.

## Buggy|Concept checks — 1-D Dynamic Programming|C2
### Answer
**B.** 1+1+1, or one 3-step. That is dp[3] = dp[2] + dp[0] = 1 + 1 = 2.

## Buggy|Concept checks — 2-D Dynamic Programming|C1
### Answer
**A.** Down then right is 1 + 1 + 1 = 3. Right then down is 1 + 3 + 1 = 5.

## Buggy|Concept checks — 2-D Dynamic Programming|C2
### Answer
**B.** Each first-row cell forgets the costs to its left, so paths through it look cheaper than they are.

## Buggy|Concept checks — Greedy|C1
### Answer
**B.** Y and Z give 3 per kg, X gives 2.5 per kg. Taking Y and Z fills 2 kg for a value of 6.

## Buggy|Concept checks — Greedy|C2
### Answer
**A.** One small case where the rule loses proves it wrong; a few failed attempts build real confidence.

## Buggy|Concept checks — Intervals|C1
### Answer
**B.** They merge into [20, 28], which has length 8. Summing 3 + 6 = 9 counts [22, 23] twice.

## Buggy|Concept checks — Intervals|C2
### Answer
**B.** Every overlap is inside two intervals, so it is added twice.

## Buggy|Concept checks — Bit Manipulation|C1
### Answer
**A.** 6 & 1 = 0, so the buggy test says false. 6 & 2 = 2, so the right test says true.

## Buggy|Concept checks — Bit Manipulation|C2
### Answer
**B.** Shifting 1 left by k places gives 2^k: a single 1 at position k.
