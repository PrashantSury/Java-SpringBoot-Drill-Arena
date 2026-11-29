# DSA model answers

Hidden in the app until you submit your own attempt. Keys are `Track|Topic|ID`.

## DSA|Arrays & Hashing — Contains Duplicate|F1
### Answer
- **Hash set:** O(n) average time, O(n) extra memory. It can stop at the first repeat. Every boxed entry costs about 40–50 bytes, so 10 million ids need roughly 500 MB.
- **Sort a copy:** O(n log n) time, O(n) extra for the `int[]` copy (4 bytes each, about 40 MB). The worst case is the same as the normal case, and memory use is predictable.
- **Pick for 10 M on 512 MB:** sort the copy. The set would not fit next to the rest of the heap.
### Explanation
The hash set's worst case is many collisions, which makes buckets slower (Java treeifies them to O(log n)). The sort has no such case: for primitives the JDK's dual-pivot quicksort falls back to heap sort, so it stays O(n log n). Say the trade-off in one line: "time vs memory, and on this container memory decides."

## DSA|Arrays & Hashing — Contains Duplicate|F2
### Answer
There are two costs:
1. **Boxing.** Each `Integer` is a heap object, about 16 bytes (object header plus the 4-byte value) instead of 4.
2. **Entry overhead.** `HashSet` is a `HashMap` underneath. Each element gets a `HashMap.Node` (hash, key, value, next, plus a header, about 32 bytes), and the bucket array adds a reference per slot. The table is kept under 75% full and sized to a power of two.

Together that is about 50–60 MB, not 4 MB.

## DSA|Arrays & Hashing — Contains Duplicate|F3
### Answer
Keep a **sliding window** of the last `k` values:
```java
for (int i = 0; i < nums.length; i++) {
    if (!window.add(nums[i])) return true;      // equal value within k
    if (window.size() > k) window.remove(nums[i - k]);
}
return false;
```
This is O(n) time and O(min(n, k)) space. Another option is a `Map<value, lastIndex>` that checks `i - last <= k`.

## DSA|Arrays & Hashing — Contains Duplicate|F4
### Answer
Use a **shared, durable store with an atomic insert-if-absent**:
- a DB table with a `UNIQUE` constraint on the payment reference (`INSERT … ON CONFLICT DO NOTHING`, then check the row count), or
- Redis `SET key value NX EX <ttl>`.

**The race:** "check if seen, then insert" in two steps. Two pods both read "not seen", both process the payment, and it gets charged twice. The constraint, or `NX`, makes the check and the insert one atomic step. That is the idempotency key pattern.

## DSA|Arrays & Hashing — Contains Duplicate|C1
### Answer
**B.** `Set.add` returns `false` when the value is already there, so one call both checks and inserts.
### Explanation
A never returns. C returns `true` as soon as there are two *different* values. D returns `true` on the first *new* value.

## DSA|Arrays & Hashing — Contains Duplicate|C2
### Answer
**B.** O(n log n) to sort, plus O(n) extra space for the clone. The neighbour check is O(n).

## DSA|Arrays & Hashing — Contains Duplicate|C3
### Answer
**B.** It never stops early. It always reads the whole array and builds the whole distinct set, even when `nums[0] == nums[1]`. It also hides the reasoning the interviewer wants to hear.

## DSA|Arrays & Hashing — Valid Anagram|F1
### Answer
`int[26]` indexes with `c - 'a'`. An `'é'`, an uppercase letter or an emoji gives an index outside 0–25 (an AIOOBE or a wrong slot).
- Switch to a `HashMap<Integer, Integer>` keyed by **code point** (`s.codePoints()`).
- `char` is one UTF-16 unit. An emoji is two `char`s (a surrogate pair), so count code points, not chars.
- Normalise first with `Normalizer.normalize(s, NFC)`: `é` can be one code point or `e` plus a combining accent.

## DSA|Arrays & Hashing — Valid Anagram|F2
### Answer
| | Time | Extra memory | Constant factor |
|---|---|---|---|
| `int[26]` | O(n) | O(1), 26 ints | tiny: an array index, no boxing |
| `HashMap<Character,Integer>` | O(n) avg | O(k) distinct chars | high: hashing, boxing, nodes |
| sort both | O(n log n) | O(n), two `char[]` | medium |

For 10 M short nicknames a day, use `int[26]` if the input is guaranteed lowercase a–z, after validating or normalising at the boundary. Otherwise use a code-point map. With millions of calls, the allocation per call decides.

## DSA|Arrays & Hashing — Valid Anagram|F3
### Answer
Whether they match is a **business rule**, so normalisation belongs **before** the method, in one normaliser at the service boundary. The method keeps a pure, documented contract ("compares exactly").
### Explanation
Why: one rule is applied everywhere (storage, search, comparison), the method stays simple and testable, and decisions like case folding with `toLowerCase(Locale.ROOT)` and accent stripping are made once, not re-invented in every caller.

## DSA|Arrays & Hashing — Valid Anagram|F4
### Answer
A **canonical signature** that every anagram shares:
- the sorted letters as a `String` (`"eat"` → `"aet"`), or
- the frequency counts as a `String` (`"#1#0#0…"`).

Use it in a `Map<String, List<String>>`. Never use a raw `int[]` as the key: arrays use identity `equals`/`hashCode`.

## DSA|Arrays & Hashing — Valid Anagram|C1
### Answer
**C.** `aacc` has a:2, c:2. `ccac` has a:1, c:3.

## DSA|Arrays & Hashing — Valid Anagram|C2
### Answer
**B.** Every slot must be 0. A sum of 0 can hide +1/−1 pairs, for example `rat` / `car`.

## DSA|Arrays & Hashing — Valid Anagram|C3
### Answer
**B.** O(n log n) to sort, and O(n) space for the two `char[]` copies.

## DSA|Arrays & Hashing — Two Sum|F1
### Answer
Use **two pointers**: `l = 0`, `r = n - 1`. If the sum is too small, `l++`. If it is too big, `r--`. Otherwise you have found the pair.

Time stays O(n), but extra space drops from O(n) to **O(1)**: no map, no hashing, no boxing.

## DSA|Arrays & Hashing — Two Sum|F2
### Answer
A boxed `HashMap<Integer,Integer>` costs about **70–80 bytes per entry**: a Node (~32), a key `Integer` (~16), a value `Integer` (~16) and a table slot. 50 M entries is about 4 GB. Instead:
- a **primitive map** (fastutil `Int2IntOpenHashMap`), about 10 bytes per entry, roughly 0.5 GB;
- an **external sort** of (value, index), then two pointers over the sorted data on disk;
- **partition by `amount % k`**: a pair (x, y) with x + y = target always falls in partitions p and (target − p) mod k. Load each matching pair of partitions in memory, one at a time.

## DSA|Arrays & Hashing — Two Sum|F3
### Answer
Store **all indices per value**: `Map<Integer, List<Integer>>`. For each `x`, every index stored under `target - x` makes a pair with `i`. Then append `i` to the list for `x`.

Time becomes O(n + number of pairs). That can be O(n²) (all zeros, target 0), because the output itself is that big.

## DSA|Arrays & Hashing — Two Sum|F4
### Answer
`BigDecimal.equals` also compares the **scale**. `2.0` and `2.00` are not equal and have different hash codes, so the lookup misses. `compareTo` ignores scale, but `HashMap` doesn't use it.

The fix is to normalise before hashing: convert to **paise as a `long`** (`amount.movePointRight(2).longValueExact()`), or apply `setScale(2)` everywhere. The `long` key is also smaller and faster.

## DSA|Arrays & Hashing — Two Sum|C1
### Answer
**B.** With every value stored first, at `x = 3` the lookup for `6 - 3 = 3` finds its **own** index and returns `[0, 0]`. Looking up before storing prevents this.

## DSA|Arrays & Hashing — Two Sum|C2
### Answer
**A.** O(n) average time (one lookup and at most one insert per element) and O(n) extra space.

## DSA|Arrays & Hashing — Two Sum|C3
### Answer
**B.** `MIN_VALUE − MAX_VALUE` = −2³¹ − (2³¹ − 1), which wraps around to **1**. `int` arithmetic overflows silently, with no exception. Compute it in `long`.

## DSA|Arrays & Hashing — Two Sum|Q1
### Answer
The problem promises **exactly one** valid pair, and you look up **before** you `put`. When you reach the second element of the pair, the first one's index is already in the map, so you return before any overwrite can matter. For `[1, 5, 1, 5]` with target 6, you return `[0, 1]` at `i = 1`. Overwriting a duplicate only replaces an index you will never need.

For **all pairs**, store a `List<Integer>` of every index per value, or a count if only the values matter.

## DSA|Arrays & Hashing — Group Anagrams|Q1
### Answer
**B.** `'a' + 'c'` = 97 + 99 = 196 and `'b' + 'b'` = 98 + 98 = 196. A sum loses *which* letters were used, so non-anagrams collide.

## DSA|Arrays & Hashing — Group Anagrams|Q2
### Answer
**C.** O(n · k log k). Each of the n words is sorted at a cost of k log k.

## DSA|Arrays & Hashing — Group Anagrams|Q3
### Answer
**B.** `null`. Arrays inherit `Object`'s identity `equals`/`hashCode`, so two equal-content arrays are different keys. Use `Arrays.toString(count)` or a `String` key instead.

## DSA|Arrays & Hashing — Group Anagrams|F1
### Answer
**Sorted code points** still work as a key (`s.codePoints().sorted()` → `String`), and so does a code-point frequency map turned into a string. `int[26]` breaks.

Normalise first: Unicode **NFC** (so combining marks are consistent), then `toLowerCase(Locale.ROOT)` if the spec ignores case, and decide whether accents count.

## DSA|Arrays & Hashing — Group Anagrams|F2
### Answer
Use a **shuffle**: stream the input, compute each nickname's key, and write it to partition `hash(key) % P` (files, Kafka partitions, or a Spark `groupByKey`). All anagrams share the key, so they land in the same partition. Then group each partition in memory, one at a time. The key becomes the partition key.

## DSA|Arrays & Hashing — Group Anagrams|F3
### Answer
When the size passes capacity × 0.75, `HashMap` allocates a table twice as big and **re-buckets every entry**. That is O(n) work at that moment: amortised O(1) per `put`, but you get latency spikes and garbage.

If you roughly know the number of groups, pass it up front: `new HashMap<>((int) (n / 0.75f) + 1)`, or `HashMap.newHashMap(n)` on Java 19+.

## DSA|Arrays & Hashing — Group Anagrams|F4
### Answer
Use a **`LinkedHashMap`**. It keeps insertion order of keys, which is the order in which each group first appeared.

## DSA|Arrays & Hashing — frequency counting pack|P1
### Answer
- **`int[26]` wins** with a small, known alphabet (lowercase a–z): no hashing, no boxing, 26 ints, cache-friendly, and the fastest per call.
- **`HashMap` wins** when the alphabet is large, unknown or sparse (Unicode, ids): it only stores the characters that appear.
- **Unicode input:** `c - 'a'` goes out of range. Use a `Map<Integer,Integer>` keyed by code point, after NFC normalisation.

## DSA|Arrays & Hashing — frequency counting pack|Q11
### Answer
`"ab"` and `"ba"` both have counts a = 1 and b = 1, so their `int[26]` arrays are the same. `"ac"` and `"bb"` have the same **sum** (196) but different letters.

**The `int[26]` count, as a string, is the valid key.** Two words have equal counts exactly when they use the same letters the same number of times. A sum lets non-anagrams collide.

## DSA|Stack — CarFleet|F1
### Answer
An arrival time is a fraction, `(target − p) / s`. With 31-bit numerators and denominators, two **different** fractions can be closer than a `double` can tell apart, so they compare equal and two separate fleets become one, which is wrong.

Two inputs that break it (`target = 2147483647`):
1. cars at `(pos 1, speed 2147483647)` and `(pos 2, speed 2147483646)`
2. cars at `(pos 3, speed 2147483645)` and `(pos 4, speed 2147483644)`

In each pair the exact times differ by about 2⁻⁶², but both doubles print `0.9999999995343387`.

**Fix:** compare by cross-multiplying in `long`: `(t − p1) * s2` vs `(t − p2) * s1`. Each product is under 4.7e18, which fits in a `long`.

## DSA|Stack — CarFleet|F2
### Answer
Yes. After sorting by position (closest to the target first), you only need the **arrival time of the current lead fleet**. A car whose time is greater starts a new fleet (count++, it becomes the lead). Otherwise it joins.

Extra space becomes O(1) beyond the O(n) index sort (which you need anyway so you don't modify the input). Time stays O(n log n).

## DSA|Stack — CarFleet|F3
### Answer
- **Passing allowed:** cars never merge. The answer is simply n (each car is its own fleet), so no stack is needed.
- **Meeting exactly at the target must not merge:** change the join test from `<=` to strict `<`. A car joins only if it catches the fleet *before* the target, so equal arrival times count as separate fleets.

## DSA|Stack — CarFleet|F4
### Answer
Arrival order no longer matches position order, so keep cars in a **`TreeMap<position, arrivalTime>`**, or better, a TreeMap of fleets.

When a car arrives:
1. Find the fleet directly ahead (`higherEntry`). If the new car catches it, it joins.
2. Check the fleets behind it (`lowerEntry`): they may now catch this car and merge.

That is O(log n) per car, plus amortised merges.

## DSA|Stack — CarFleet|F5
### Answer
Push **(arrival time, size)** instead of just the time. When a car joins the fleet on top, increment that fleet's size. When it starts a new fleet, push `(time, 1)`. At the end, the stack's sizes, from the target backwards, are the fleet sizes.

## DSA|Stack — CarFleet|C1
### Answer
**(a) 1.** Equal arrival time means the back car catches up exactly at the target, and this repo's rule says that counts as one fleet.

## DSA|Stack — CarFleet|C2
### Answer
**(b)** X can't pass. It catches Y and they arrive together as one fleet, at Y's slower pace.

## DSA|Stack — CarFleet|C3
### Answer
**(b)** Two different exact times can look equal after rounding. Dividing 31-bit values needs more precision than a `double`'s 53-bit mantissa can keep.

## DSA|Stack — CarFleet|SP
### Answer
They are **one fleet** when the car behind would arrive **at or before** the one ahead, so it catches up on or before the target (`timeBehind <= timeAhead`). It can't pass, so it drives on at the front car's pace.

A plain `double` division is unsafe because the times are fractions. Rounding can make two different times look equal, or flip which is smaller, so the `<=` decision goes wrong. Compare `(t − pBehind) * sAhead <= (t − pAhead) * sBehind` in `long` instead.

## DSA|Stack — Daily Temperatures|F1
### Answer
The answer is a **distance in days**: `i − j`. A temperature alone can't tell you *where* the colder day was, but its index can, and from the index you can still read `temps[j]`.

## DSA|Stack — Daily Temperatures|F2
### Answer
- **Strictly decreasing:** nothing ever pops. The stack grows to n and every answer is 0.
- **Strictly increasing:** each day pops the day before it, so every answer is 1 except the last, which is 0. The stack never holds more than one item.

## DSA|Stack — Daily Temperatures|F3
### Answer
Each index is **pushed once and popped at most once**, so the inner `while` runs at most n times in total. That is at most 2n stack operations, which is O(n).

## DSA|Stack — Generate Parentheses|F1
### Answer
- Add `(` when **`open < n`**.
- Add `)` when **`close < open`**.

## DSA|Stack — Generate Parentheses|F2
### Answer
**14.** That is the 4th Catalan number, C(8,4) / 5. The time can't be better than the output: every one of the 14 strings of length 2n has to be written out, so the time is at least the size of the output (overall about O(4ⁿ / √n)).

## DSA|Stack — Generate Parentheses|F3
### Answer
In the **recursion call stack**. Each level holds the current prefix and its `open`/`close` counts. Appending one character before the call and deleting it after (`sb.append` / `sb.deleteCharAt`) is a push and a pop.

## DSA|Stack — Score of Parentheses|Q1
### Answer
The `0` at the bottom is the running score of the **outermost level**, the frame that top-level groups add into. Without it, the `)` that closes a top-level group pops its own score and then tries to pop its parent's score from an **empty stack**. You get `NoSuchElementException` on `"()"`, and `"()()"` can't add the two groups together.

## DSA|Stack — Score of Parentheses|Q2
### Answer
For `"(()(()))"`, with the stack written bottom → top:

| i | char | stack after |
|---|---|---|
| start | | [0] |
| 0 | ( | [0, 0] |
| 1 | ( | [0, 0, 0] |
| 2 | ) | [0, 1] (inner 0 → 1, added to parent) |
| 3 | ( | [0, 1, 0] |
| 4 | ( | [0, 1, 0, 0] |
| 5 | ) | **[0, 1, 1]** |

Right after index 5, the stack is **[0, 1, 1]**. Then i = 6 gives [0, 3] (1 + 2·1) and i = 7 gives [6], so the final score is 6.

## DSA|Stack — Score of Parentheses|Q3
### Answer
Track `depth`. Every `()` pair (a `)` right after a `(`) is a core worth 1, doubled once for each enclosing pair, so it adds **`1 << depth`**, where depth is the number of open brackets around it. Nothing else adds score. This is O(n) time and O(1) space.

**Overflow risk:** with nesting up to 100 000 levels, `1 << depth` overflows once depth ≥ 31 (Java shifts mod 32, so it silently gives wrong values). Use `long` with `Math.addExact`, or `BigInteger`, or validate the maximum depth first.

## DSA|Stack — Remove K Adjacent Duplicates (count-stack O(n))|R1
### Answer
- Each character is **pushed at most once**: it either starts a new (char, count) entry or increments the top one.
- Each entry is **popped at most once**: once it reaches k it's gone and never comes back.
- So the whole loop does at most n pushes or increments plus at most n pops, about 2n operations, which is **O(n)**. A run that collapses (cascades) only pops entries that were already pushed.

## DSA|Arrays & Hashing — Top K Frequent Elements|Q1
### Answer
1. **Count** with a `HashMap<Integer, Integer>` (value → frequency), O(n).
2. **Select the top k** by frequency, either with a **min-heap of size k** (O(n log k)) or with **bucket sort**: an array of lists where `bucket[f]` holds the values seen `f` times, read from the highest `f` down (O(n)).

Recognise it by "top / most frequent / k largest by count": counting plus selection.

## DSA|Arrays & Hashing — Top K Frequent Elements|Q2
### Answer
**B.** A frequency is between 1 and `n`, so `bucket[0..n]` covers every case. Counting is O(n), filling the buckets is O(distinct) ≤ O(n), and scanning from `n` down to collect k values is O(n). Total **O(n) time, O(n) space**, because each value is touched a constant number of times.

## DSA|Arrays & Hashing — Top K Frequent Elements|Q3
### Answer
- **Max-heap of all distinct values:** O(d log d) to build by inserts (or O(d) with heapify), then k polls at O(log d), with O(d) memory.
- **Min-heap capped at k:** for each distinct value, `offer`, and if `size() > k`, `poll` the least frequent. **O(d log k) time, O(k) extra heap memory**, because the heap never holds more than k + 1 entries.

When k ≪ d, the capped min-heap is cheaper, and the smallest frequency is always at the top, ready to be evicted.

## DSA|Arrays & Hashing — Top K Frequent Elements|Q4
### Answer
**`[2, 4]`** in any order (2 appears 3 times, 4 appears twice).

Edge cases: `k == number of distinct values` (return all of them); **ties at the k-th place** (any valid answer is accepted on LeetCode, but say so in an interview); negative values (fine as map keys, but they break `int[]`-indexed counting); `k <= 0` or `k > distinct` (validate and throw `IllegalArgumentException`); an empty array.

## DSA|Arrays & Hashing — Top K Frequent Elements|Q5
### Answer
Subtraction can **overflow** when the numbers are large or of opposite sign (e.g. `Integer.MIN_VALUE - 1`), which flips the sign and breaks the heap order. Frequencies here are small and non-negative, so it happens to work, but the habit is dangerous.

Safe: `(a, b) -> Integer.compare(count.get(a), count.get(b))`, or `Comparator.comparingInt(count::get)`.

## DSA|Arrays & Hashing — Product of Array Except Self|Q1
### Answer
**Prefix × suffix products.** `out[i] = (product of everything left of i) × (product of everything right of i)`.
1. Left pass: `out[i] = running product of nums[0..i-1]` (start with 1).
2. Right pass: keep `suffix = 1`, go from the end, `out[i] *= suffix; suffix *= nums[i]`.

Two linear passes, and the output array doubles as the prefix array.

## DSA|Arrays & Hashing — Product of Array Except Self|Q2
### Answer
**O(n) time** because each pass touches every index once, and **O(1) extra space** because only one `suffix` variable is used besides the output array (which the problem says doesn't count).

## DSA|Arrays & Hashing — Product of Array Except Self|Q3
### Answer
- **One zero:** the total product is 0, so every `out[i]` would be 0/x, but the position of the zero itself must get the product of the others (non-zero).
- **Two or more zeros:** every answer is 0, but the division at a zero index is division by zero (`ArithmeticException` for `int`).

You'd need to count zeros and special-case them. Prefix/suffix handles zeros naturally.

## DSA|Arrays & Hashing — Product of Array Except Self|Q4
### Answer
After the left pass (prefix products): **`[1, 1, 2, 6]`**.
Right pass with `suffix` = 1, 4, 12, 24: `out[3] = 6×1`, `out[2] = 2×4`, `out[1] = 1×12`, `out[0] = 1×24`.
Final: **`[24, 12, 8, 6]`**.

## DSA|Arrays & Hashing — Product of Array Except Self|Q5
### Answer
Tests: one zero (`[1, 0, 3]` → `[0, 3, 0]`), two zeros (all 0), negatives (`[-1, 2, -3]` → `[-6, 3, -2]`), length 2 (`[a, b]` → `[b, a]`), and all ones.

**Overflow:** with large values the products exceed `int` (±2.1 billion). LeetCode guarantees they fit, but in real code compute in `long` (or `Math.multiplyExact`, which throws on overflow) instead of silently wrapping.

## DSA|Arrays & Hashing — Longest Consecutive Sequence|Q1
### Answer
Put everything in a `HashSet`. Only **start counting at a sequence start**, a value `x` where `x - 1` is **not** in the set. From there, walk `x + 1, x + 2, ...` while they're in the set and record the length.

Because you only walk from starts, each value is visited by at most one walk.

## DSA|Arrays & Hashing — Longest Consecutive Sequence|Q2
### Answer
**B.** The total work of all inner walks is the total length of all sequences, which is at most n. With O(1) average set lookups, that gives **O(n) time and O(n) space** for the set.

## DSA|Arrays & Hashing — Longest Consecutive Sequence|Q3
### Answer
- `[100, 4, 200, 1, 3, 2]` → **4** (1, 2, 3, 4).
- `[0, 3, 7, 2, 5, 8, 4, 6, 0, 1]` → **9** (0 through 8; the duplicate 0 doesn't add length).

## DSA|Arrays & Hashing — Longest Consecutive Sequence|Q4
### Answer
Edge cases: an empty array (0), one element (1), **duplicates** (the set removes them), negatives (`[-1, 0, 1]` → 3), and all values equal (1).

At `x = Integer.MAX_VALUE`, `x + 1` **overflows to `Integer.MIN_VALUE`**. If `MIN_VALUE` is also in the array, the walk wrongly continues across the wrap. Guard with `x != Integer.MAX_VALUE` (or use `long`) before stepping.

## DSA|Arrays & Hashing — Longest Consecutive Sequence|Q5
### Answer
Sorting: **O(n log n) time, O(1)–O(log n) extra space** (in place), then one pass that skips duplicates and counts runs.
Set: **O(n) average time, O(n) extra space**.

Pick sorting when memory is tight or the data is already sorted. Pick the set when you need linear time. Mention that hash-set performance is average case.

## DSA|Two Pointers — Valid Palindrome|Q1
### Answer
`left = 0`, `right = s.length() - 1`. While `left < right`: skip non-alphanumeric characters from each side (`Character.isLetterOrDigit`), then compare `Character.toLowerCase(s.charAt(left))` with the same for `right`. On a mismatch, return false; otherwise move both inward. Return true at the end.

No new string is built, so space is **O(1)**.

## DSA|Two Pointers — Valid Palindrome|Q2
### Answer
- **Two pointers:** O(n) time, because each character is looked at at most once by one pointer; O(1) extra space.
- **Clean + reverse:** O(n) time as well, but **O(n) extra space** for the cleaned copy and its reverse.

Both are linear; the pointer version wins on memory.

## DSA|Two Pointers — Valid Palindrome|Q3
### Answer
- `"A man, a plan, a canal: Panama"` → **true**
- `"race a car"` → **false** (`raceacar` reversed is `racaecar`)
- `" "` → **true** (nothing left after cleaning, and an empty string is a palindrome)
- `"0P"` → **false**: `0` is a digit and stays; `0` ≠ `p`.

## DSA|Two Pointers — Valid Palindrome|Q4
### Answer
`left < right` is enough: when they meet, the middle character is compared with itself. `<=` is still correct, just one wasted comparison.

The **skipping loops must re-check the bound**: `while (left < right && !Character.isLetterOrDigit(s.charAt(left))) left++;`. Without `left < right`, a string of only punctuation runs `left` past the end, giving `StringIndexOutOfBoundsException`.

## DSA|Two Pointers — 3Sum|Q1
### Answer
**Sort**, then for each index `i` (skip it if `nums[i] == nums[i-1]`), run **two pointers** on the rest: `lo = i + 1`, `hi = n - 1`. If the sum is < 0, move `lo++`; if > 0, move `hi--`; if 0, record it, then move both and **skip duplicates** on both sides.

Optional early stop: if `nums[i] > 0`, no triplet can sum to 0.

## DSA|Two Pointers — 3Sum|Q2
### Answer
**B.** The outer loop is n, and each two-pointer scan is O(n), so **O(n²)**. That dominates the O(n log n) sort. Space is O(1) extra, apart from the result list and the sort's own stack.

## DSA|Two Pointers — 3Sum|Q3
### Answer
- `[-1, 0, 1, 2, -1, -4]` → **`[[-1, -1, 2], [-1, 0, 1]]`** (sorted: `[-4, -1, -1, 0, 1, 2]`).
- `[0, 0, 0, 0]` → **`[[0, 0, 0]]`**, exactly once. Duplicate skipping on `i` and on `lo`/`hi` prevents repeats.

## DSA|Two Pointers — 3Sum|Q4
### Answer
It works, but it hides the logic, costs extra memory and hashing, and you still produce the duplicates before throwing them away. Skipping in the sorted array is cleaner and is what interviewers look for.

Tests: `[0, 0, 0, 0]`, `[-2, 0, 0, 2, 2]` (→ `[[-2, 0, 2]]` once), fewer than 3 elements (→ empty), and no solution (`[1, 2, 3]`).

## DSA|Two Pointers — 3Sum|Q5
### Answer
3Sum must return the **values**, not indices, so sorting loses nothing. Sorting then gives two big wins: **two pointers** solve the inner pair in O(n) with O(1) space, and equal values sit next to each other, so **duplicates are easy to skip**.

Two Sum must return original **indices**, and a single pass with a map is O(n), better than sorting's O(n log n).

## DSA|Two Pointers — Container With Most Water|Q1
### Answer
Start with `left = 0` and `right = n - 1`. Area = `min(h[left], h[right]) × (right - left)`; keep the max. Then **move the pointer at the shorter line** inward (if equal, either one).

Moving the taller line can't help: the width shrinks, and the height is still capped by the shorter line.

## DSA|Two Pointers — Container With Most Water|Q2
### Answer
Every container that uses the shorter line with any line *inside* the current pair is **narrower** and **no taller** (height ≤ the shorter line), so its area can't beat the one just computed. That line can't be part of a better answer, so the algorithm never misses the optimum.

## DSA|Two Pointers — Container With Most Water|Q3
### Answer
**49**: lines at index 1 (height 8) and index 8 (height 7), `min(8, 7) × 7 = 49`.

**O(n) time** (each step moves one pointer, so n - 1 steps) and **O(1) space**, compared with O(n²) for trying every pair.

## DSA|Two Pointers — Container With Most Water|Q4
### Answer
Edge cases: exactly 2 lines (one container), all heights equal (the widest pair wins), zero heights, and strictly increasing or decreasing heights.

Overflow: with LeetCode's limits (height ≤ 10⁴, n ≤ 10⁵) the area is at most about 10⁹, which fits in `int`. If heights can be larger (say 10⁵ or more), `height × width` passes 2.1 × 10⁹, so compute the area in `long`.

## DSA|Sliding Window — Best Time to Buy and Sell Stock|Q1
### Answer
Track the **lowest price so far** (`minPrice`), and at each day compute `price - minPrice` as the profit if you sold today; keep the maximum. Update `minPrice` after checking the profit (or before; selling the same day just gives 0).

It's a sliding window where the left edge jumps to a new minimum.

## DSA|Sliding Window — Best Time to Buy and Sell Stock|Q2
### Answer
- `[7, 1, 5, 3, 6, 4]` → **5** (buy at 1, sell at 6).
- `[7, 6, 4, 3, 1]` → **0**: prices only fall, so you don't trade. The profit starts at 0, never negative.

## DSA|Sliding Window — Best Time to Buy and Sell Stock|Q3
### Answer
**B.** One pass touches each price once and keeps two variables. The brute force checks all `n(n-1)/2` buy/sell pairs.

## DSA|Sliding Window — Best Time to Buy and Sell Stock|Q4
### Answer
Tests: one day (0), falling prices (0), all equal (0), the minimum on the last day (0 from that day), and the best buy *after* an earlier, higher peak (`[3, 8, 1, 9]` → 8).

`minPrice = 0` is wrong because prices are positive, so the minimum would never update and every price would look like pure profit. Start with `prices[0]` or `Integer.MAX_VALUE`.

## DSA|Sliding Window — Longest Substring Without Repeating Characters|Q1
### Answer
Expand `right` one character at a time. Keep a map (or `int[128]`) of each character's **last index**. If the new character was last seen at index ≥ `left`, jump `left = lastSeen + 1`. Update `lastSeen[c] = right`, and record `right - left + 1` as a candidate length.

A `HashSet` version also works: while the character is in the set, remove `s[left++]`.

## DSA|Sliding Window — Longest Substring Without Repeating Characters|Q2
### Answer
- `"abcabcbb"` → **3** (`abc`)
- `"bbbbb"` → **1**
- `"pwwkew"` → **3** (`wke`; `pwke` isn't contiguous)
- `""` → **0**

## DSA|Sliding Window — Longest Substring Without Repeating Characters|Q3
### Answer
The stored index may be **left of the current window** (the character was seen before `left`). Jumping to `last[c] + 1` would move `left` **backwards** and let a duplicate back into the window. Example: `"abba"`. At the final `a`, `last['a'] = 0` but `left` is already 2, and without `max` it would go back to 1, giving 3 instead of the correct 2.

## DSA|Sliding Window — Longest Substring Without Repeating Characters|Q4
### Answer
**O(n) time** (each index is entered once, and with the map version `left` only jumps forward) and **O(min(n, alphabet)) space**.

`int[128]` covers ASCII only. A Java `char` goes up to 65,535, so non-ASCII input (é, Hindi, emoji halves) indexes out of bounds. Use `int[65536]`, or a `HashMap<Character, Integer>` for general text.

## DSA|Sliding Window — Minimum Window Substring|Q1
### Answer
1. Count what `t` needs: `need[c]`, and `required` = the number of distinct characters (or the total count).
2. Expand `right`: add `s[right]` to `window` counts; when `window[c]` reaches `need[c]`, increase `formed`.
3. While `formed == required` (the window is valid): record it if it's the smallest so far, then **shrink** from the left, removing `s[left]`; if that drops a count below what's needed, decrease `formed`. Then `left++`.

Return the best window, or `""`.

## DSA|Sliding Window — Minimum Window Substring|Q2
### Answer
- **`"BANC"`** (length 4).
- **`""`**: `s` has only one `a`, but `t` needs two. Duplicates in `t` count.

## DSA|Sliding Window — Minimum Window Substring|Q3
### Answer
**B.** `right` moves |s| times and `left` moves at most |s| times. Counting `t` is O(|t|). The `formed`/`required` counter avoids comparing two count maps (O(alphabet)) on every step.

## DSA|Sliding Window — Minimum Window Substring|Q4
### Answer
`t` longer than `s` (→ `""`); `t` with repeated characters (`"aa"`); the answer is the whole of `s`; the answer at the very start or very end; case sensitivity (`'a'` ≠ `'A'`); no valid window; and `s` or `t` empty (→ `""`).

## DSA|Stack — Min Stack|Q1
### Answer
1. **Two stacks:** a main stack, plus a min stack whose top is always the current minimum. On `push(x)`, push `min(x, minStack.peek())` (or push only when `x <= current min`). On `pop`, pop both (or pop the min stack only when the popped value equals its top).
2. **One stack of pairs** `(value, minSoFar)`: each entry remembers the minimum at the moment it was pushed.

Either way, the minimum below an element never changes while that element is on the stack.

## DSA|Stack — Min Stack|Q2
### Answer
Because of **duplicate minimums**. Push 1, 1, then pop once: with `<`, the second 1 never went onto the min stack, so the pop sees `1 == minStack.top`, pops it, and `getMin` is now wrong (or the min stack is empty) even though a 1 is still on the main stack. With `<=`, each copy of the minimum is tracked.

## DSA|Stack — Min Stack|Q3
### Answer
`getMin()` → **-3**, then after `pop()`, `top()` → **0** and `getMin()` → **-2**.

## DSA|Stack — Min Stack|Q4
### Answer
Decide and document it: usually throw (`NoSuchElementException`/`EmptyStackException`), not return a magic value like -1 that could be real data.

`java.util.Stack` extends `Vector`, so every call is **synchronized** (slower) and it exposes index access. Prefer `ArrayDeque<Integer>` (`push`/`pop`/`peek`). Note that `Deque` can't hold null, and comparing boxed `Integer`s with `==` fails outside -128..127, so use `.equals` or unbox.

## DSA|Stack — Evaluate Reverse Polish Notation|Q1
### Answer
Scan the tokens: push numbers onto a stack. For an operator, **pop `b` first, then `a`**, compute `a op b`, and push the result. At the end, the single value left is the answer.

`["2","1","+","3","*"]` → (2 + 1) × 3 = **9**.

## DSA|Stack — Evaluate Reverse Polish Notation|Q2
### Answer
`13 / 5` = **2** (integer division truncates toward zero), then `4 + 2` = **6**.

The pop order matters for `-` and `/`: the **top** of the stack is the **right** operand. Writing `pop() / pop()` computes `5 / 13` = 0 and gives 4.

## DSA|Stack — Evaluate Reverse Polish Notation|Q3
### Answer
**B.** Java's integer division truncates toward zero, so `-7 / 2 == -3` (use `Math.floorDiv` for -4). The LeetCode problem specifies truncation toward zero, so plain `/` is right.

## DSA|Stack — Evaluate Reverse Polish Notation|Q4
### Answer
**O(n) time, O(n) space** (the stack holds at most about n/2 + 1 numbers).

Reject: an operator with fewer than 2 operands on the stack (otherwise `NoSuchElementException` on pop), **more than one value left** at the end (too many numbers), an unknown token, division by zero, and an empty token list. Detect negative numbers correctly: `"-3"` is a number, `"-"` is an operator.

## DSA|Stack — Largest Rectangle in Histogram|Q1
### Answer
- **Monotonic stack:** **O(n) time, O(n) space**: every index is pushed once and popped once.
- **Brute force:** for each bar, expand left and right while bars are ≥ it, which is **O(n²)** time (O(1) space). Too slow for 10⁵ bars.

## DSA|Stack — Largest Rectangle in Histogram|Q2
### Answer
- `[2, 1, 5, 6, 2, 3]` → **10** (height 5 across the bars 5 and 6).
- `[2, 4]` → **4**: either the bar of height 4 alone, or height 2 × width 2 = 4.

## DSA|Stack — Largest Rectangle in Histogram|Q3
### Answer
The sentinel is **lower than every bar**, so it pops everything still on the stack and computes their areas with the right edge at `n`. Without it, you need a second loop after the main loop to flush the stack. Forgetting that flush loses the answer for increasing inputs such as `[1, 2, 3]`.

## DSA|Stack — Largest Rectangle in Histogram|Q4
### Answer
Tests: a single bar; all equal heights (the answer is h × n); strictly increasing; strictly decreasing; zeros in the middle (`[2, 0, 2]` → 2); and a tall thin bar next to a wide low area.

Overflow: `height × width` can reach 10⁴ × 10⁵ = 10⁹, close to `int`'s 2.1 × 10⁹; with larger limits it overflows. Compute the area in `long`.

## DSA|Binary Search — Search in Rotated Sorted Array|Q1
### Answer
At every step, **one half is sorted**. Compute `mid`. If `nums[lo] <= nums[mid]`, the left half `[lo..mid]` is sorted: if the target lies within `nums[lo] <= target < nums[mid]`, go left (`hi = mid - 1`), else go right. Otherwise the right half `[mid..hi]` is sorted: if `nums[mid] < target <= nums[hi]`, go right, else go left.

You throw away half the range each time, so **O(log n) time, O(1) space**.

## DSA|Binary Search — Search in Rotated Sorted Array|Q2
### Answer
- target 0 → index **4**
- target 3 → **-1** (not present)

## DSA|Binary Search — Search in Rotated Sorted Array|Q3
### Answer
**B.** For example `nums = [3, 1]`, target 1: `lo = 0`, `mid = 0`. With `<=`, the left `[3]` is "sorted" and doesn't contain 1, so the search goes right and finds it. With `<`, the code assumes the right half is sorted and checks `nums[mid] < target <= nums[hi]`, i.e. `3 < 1`, which is false, so it goes left and misses.

## DSA|Binary Search — Search in Rotated Sorted Array|Q4
### Answer
Tests: no rotation (a plain sorted array), rotation by 1, one element (found / not found), two elements, the target at the pivot, and the target at either end.

With duplicates, `nums[lo] == nums[mid] == nums[hi]` (e.g. `[1, 1, 1, 3, 1]`) means you can't tell which half is sorted. Shrink with `lo++` (and/or `hi--`) and continue. The worst case becomes **O(n)**.

## DSA|Binary Search — Koko Eating Bananas|Q1
### Answer
Binary search **on the answer**, the speed `k` in `[1, max(piles)]`. The check "can she finish at speed k?" is **monotonic**: if speed k works, every faster speed works too. So find the smallest k where `hoursNeeded(k) <= h`, where `hoursNeeded(k) = Σ ceil(pile / k)`.

## DSA|Binary Search — Koko Eating Bananas|Q2
### Answer
`(pile + k - 1) / k` (or `(pile - 1) / k + 1` for pile ≥ 1). Avoid `Math.ceil((double) pile / k)`, which uses floating point.

The hours sum can exceed `int`: with 10⁴ piles of up to 10⁹ bananas at speed 1, that's 10¹³ hours. Accumulate in `long` (or stop early once the sum exceeds `h`).

## DSA|Binary Search — Koko Eating Bananas|Q3
### Answer
**4**. At speed 4 the hours are 1 + 2 + 2 + 3 = 8 ≤ 8; at speed 3 they are 1 + 2 + 3 + 4 = 10 > 8.

**O(n log M) time**, where M = max(pile): log M search steps, each summing n piles. **O(1) space.**

## DSA|Binary Search — Koko Eating Bananas|Q4
### Answer
```java
int lo = 1, hi = max;
while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (canFinish(mid)) hi = mid;      // mid works: the answer is mid or smaller
    else lo = mid + 1;                 // mid fails: the answer is bigger
}
return lo;
```
`hi = mid` keeps a working candidate. `lo < hi` stops when they meet, at the answer. Because `mid` rounds down, `lo = mid + 1` always moves, so the loop terminates.

## DSA|Binary Search — Median of Two Sorted Arrays|Q1
### Answer
A **partition**: cut the shorter array `A` at `i` and the longer array `B` at `j = (m + n + 1) / 2 - i`, so that the left side holds half of all the elements. The partition is correct when `A[i-1] <= B[j]` and `B[j-1] <= A[i]`. Binary search on `i`: if `A[i-1] > B[j]`, move `i` left; else, if `B[j-1] > A[i]`, move `i` right.

Median: if the total is odd, `max(left side)`; if even, `(max(left) + min(right)) / 2.0`.

## DSA|Binary Search — Median of Two Sorted Arrays|Q2
### Answer
Searching the shorter array gives **O(log(min(m, n)))**, and it keeps `j` inside `[0, n]` for every `i`, so there are no invalid indices.

At an edge, treat the missing neighbour as **−∞** (`i == 0`, nothing on the left) or **+∞** (`i == m`, nothing on the right). Use `Integer.MIN_VALUE`/`MAX_VALUE`, or `long`/`double` sentinels to stay safe.

## DSA|Binary Search — Median of Two Sorted Arrays|Q3
### Answer
- `[1, 3]` + `[2]` → merged `[1, 2, 3]` → **2.0**
- `[1, 2]` + `[3, 4]` → merged `[1, 2, 3, 4]` → (2 + 3) / 2 = **2.5**

## DSA|Binary Search — Median of Two Sorted Arrays|Q4
### Answer
Merging: **O(m + n) time and space** (or O(m + n) time and O(1) space if you only walk to the middle). It's a fine first answer, then optimise.

Edge cases: one array empty; all of `A` smaller than all of `B` (and vice versa); duplicates across the arrays; even vs odd total length; one element each. Also compute `(a + b) / 2.0` with doubles (or `long`) so `a + b` can't overflow `int`.

## DSA|Linked List — Reverse Linked List|Q1
### Answer
```java
ListNode prev = null, curr = head;
while (curr != null) {
    ListNode next = curr.next;  // save the rest before breaking the link
    curr.next = prev;           // reverse this link
    prev = curr;                // advance prev
    curr = next;                // advance curr
}
return prev;                    // the new head
```
`prev` = the reversed part, `curr` = the node being flipped, `next` = the rest of the list, so it isn't lost.

## DSA|Linked List — Reverse Linked List|Q2
### Answer
**B.** Recursion uses one stack frame per node, so a list of about 10⁵ nodes can throw `StackOverflowError` with the default stack size. Prefer iterative in Java.

## DSA|Linked List — Reverse Linked List|Q3
### Answer
```java
ListNode reverse(ListNode head) {
    if (head == null || head.next == null) return head;  // empty or last node: the new head
    ListNode newHead = reverse(head.next);
    head.next.next = head;   // the node after head now points back to head
    head.next = null;        // head becomes the tail (avoids a 2-node cycle)
    return newHead;
}
```

## DSA|Linked List — Reverse Linked List|Q4
### Answer
Empty → `null`, one node → that same node (and its `next` stays null).

Any list of **2 or more nodes**: without saving `next`, setting `curr.next = prev` cuts the list, the loop ends after the first node, and you return a list of length 1. Assert the full sequence (e.g. `1→2→3` becomes `3→2→1`), not just the head.

## DSA|Linked List — Merge Two Sorted Lists|Q1
### Answer
`ListNode dummy = new ListNode(0), tail = dummy;` Then, while both lists are non-empty, attach the smaller node to `tail.next` and advance. Finally attach the leftover list: `tail.next = (l1 != null) ? l1 : l2;`, and return `dummy.next`.

Without a dummy you need a special case to choose the head, and the empty-list case gets fiddly.

## DSA|Linked List — Merge Two Sorted Lists|Q2
### Answer
Iterative: **O(m + n) time, O(1) extra space**, because it relinks the existing nodes and creates none.
Recursive: O(m + n) time, but **O(m + n) call stack**, so it can overflow on long lists.

## DSA|Linked List — Merge Two Sorted Lists|Q3
### Answer
**`1→1→2→3→4→4`**. With `<=`, it takes the node from the first list on ties, so the merge is **stable**. That doesn't matter for plain ints, but it matters when the nodes carry other data (e.g. merging sorted records).

## DSA|Linked List — Merge Two Sorted Lists|Q4
### Answer
Both lists empty (→ null); one empty (→ the other, unchanged); lists of very different lengths; all of one list smaller than the other (it's just appended); equal values across the lists; and negative values.

## DSA|Linked List — LRU Cache|Q1
### Answer
A **`HashMap<key, Node>`** for O(1) lookup, plus a **doubly linked list** ordered by recency (most recent near the head). On `get`, move the node to the front. On `put`, update and move, or insert at the front, and if the size exceeds capacity, **remove the tail** (least recently used) and its map entry.

Doubly linked, so any node can be unlinked in O(1) given only the node.

## DSA|Linked List — LRU Cache|Q2
### Answer
**Dummy head/tail** mean every real node has a non-null `prev` and `next`, so insert and remove have no edge cases for an empty list or the first/last node.

The node stores its **key** because on eviction you start from the list's tail node and must also `map.remove(key)`. Without the key you can't find the map entry in O(1).

## DSA|Linked List — LRU Cache|Q3
### Answer
**1, -1, -1, 3, 4.**
- `get(1)` → 1 (1 becomes most recent)
- `put(3)` evicts 2, so `get(2)` → -1
- `put(4)` evicts 1, so `get(1)` → -1
- `get(3)` → 3, `get(4)` → 4

## DSA|Linked List — LRU Cache|Q4
### Answer
```java
class Lru<K, V> extends LinkedHashMap<K, V> {
    private final int cap;
    Lru(int cap) { super(16, 0.75f, true); this.cap = cap; }   // true = access order
    @Override protected boolean removeEldestEntry(Map.Entry<K, V> e) { return size() > cap; }
}
```
**Catch:** it's not thread-safe, and even `get` changes the order (it's a structural write), so concurrent use needs external locking (or a library such as Caffeine). In an interview, also show the hand-built version.

## DSA|Linked List — LRU Cache|Q5
### Answer
Capacity 1; `put` on an existing key (update the value **and** move it to the front, no eviction); `get` on a missing key; `get` refreshing recency so that a different key is evicted; evicting after many updates to the same key; and a capacity of 0 or less (reject in the constructor).

## DSA|Linked List — Reorder List|Q1
### Answer
1. Find the **middle** with slow/fast pointers.
2. **Reverse** the second half (cutting the link at the middle: `slow.next = null`).
3. **Merge** the two halves by alternating nodes: first, second, first, second, ...

O(n) time and O(1) extra space.

## DSA|Linked List — Reorder List|Q2
### Answer
- `1→2→3→4→5` → **`1→5→2→4→3`**
- `1→2→3→4` → **`1→4→2→3`**

## DSA|Linked List — Reorder List|Q3
### Answer
The first half still points into the second half, so after the reversal and merge the last node of the first half keeps a pointer into the merged list, creating a **cycle**. Printing the list or the test's comparison then loops forever (or runs out of memory), instead of failing cleanly.

## DSA|Linked List — Reorder List|Q4
### Answer
Tests: empty, one node, two nodes (unchanged), three nodes, and even vs odd lengths.

The `ArrayList` version is simple and hard to get wrong, at O(n) time and **O(n) space**. It's a good first answer before the O(1)-space version, and a good way to check the in-place code.

## DSA|Trees — Maximum Depth of Binary Tree|Q1
### Answer
```java
int maxDepth(TreeNode root) {
    if (root == null) return 0;                          // base case: an empty tree has depth 0
    return 1 + Math.max(maxDepth(root.left), maxDepth(root.right));
}
```
Iterative alternative: BFS level by level, counting levels.

## DSA|Trees — Maximum Depth of Binary Tree|Q2
### Answer
**B.** Each node is visited once. A skewed tree of about 10⁵ nodes can overflow the Java call stack; use BFS (a queue) or an explicit stack then.

## DSA|Trees — Maximum Depth of Binary Tree|Q3
### Answer
- **3** (3 → 20 → 15, or 3 → 20 → 7)
- **4**: the depth counts nodes on the longest root-to-leaf path, even if every node has only one child.

## DSA|Trees — Maximum Depth of Binary Tree|Q4
### Answer
Minimum depth = the shortest root-to-**leaf** path. Copying `1 + Math.min(left, right)` is wrong for a node with **one child**: the missing side returns 0, so the min is 0 and you count a path that ends at a non-leaf. Fix: if one child is null, return `1 + depth(otherChild)`; only take the min when both exist. (BFS that stops at the first leaf is also clean.)

## DSA|Trees — Validate Binary Search Tree|Q1
### Answer
The BST rule applies to the **whole subtree**, not just the children. Counterexample: root 5, left 4, right 6, and 6 has a left child 3. Every parent/child pair looks fine, but 3 sits in the right subtree of 5 while being smaller than 5, so it's **not** a BST.

## DSA|Trees — Validate Binary Search Tree|Q2
### Answer
Pass the allowed range down: `valid(node, low, high)`: `node.val` must satisfy `low < val < high`. Recurse with `valid(left, low, node.val)` and `valid(right, node.val, high)`.

Initial bounds: use `Long.MIN_VALUE`/`Long.MAX_VALUE`, or nullable `Integer` bounds (`null` = no bound). With `Integer.MIN_VALUE`/`MAX_VALUE`, a tree containing those exact values is wrongly rejected.

## DSA|Trees — Validate Binary Search Tree|Q3
### Answer
In-order visits a BST's values in **strictly increasing** order. Keep the previous value and fail if `curr <= prev`. Both methods are **O(n) time, O(h) space** (the recursion or explicit stack).

## DSA|Trees — Validate Binary Search Tree|Q4
### Answer
**No**: LeetCode 98 requires strictly less on the left and strictly greater on the right, so equal values fail. (State the duplicate rule in an interview.)

Other tests: an empty tree (valid), one node, the deep-violation example from Q1, nodes equal to `Integer.MIN_VALUE`/`MAX_VALUE`, and skewed trees.

## DSA|Trees — Binary Tree Level Order Traversal|Q1
### Answer
BFS with a queue. At the start of each level, record `int size = queue.size()`: exactly those nodes belong to this level. Poll `size` nodes, add their values to the level list, and offer their non-null children (which form the next level).

## DSA|Trees — Binary Tree Level Order Traversal|Q2
### Answer
**`[[3], [9, 20], [15, 7]]`**.

**O(n) time**, and **O(w) space**, where w is the maximum width of the tree (up to about n/2 for the last level of a complete tree).

## DSA|Trees — Binary Tree Level Order Traversal|Q3
### Answer
`ArrayDeque<TreeNode>` with `offer`/`poll`. It's faster than `LinkedList`, but it **doesn't allow null elements**, so `queue.offer(node.left)` with a null child throws `NullPointerException`. Check `if (node.left != null)` before offering. (`LinkedList` accepts nulls, which only hides the bug until you dereference.)

## DSA|Trees — Binary Tree Level Order Traversal|Q4
### Answer
- **Zigzag:** the same BFS, but fill each level list backwards on alternate levels (`addFirst` on a `LinkedList`, or reverse the list).
- **Right side view:** the same BFS; take the **last** node polled at each level (or do DFS right-first, recording the first node seen at each new depth).

## DSA|Trees — Lowest Common Ancestor|Q1
### Answer
Walk from the root. If both `p` and `q` are smaller than the node, go left; if both are larger, go right; otherwise (they **split**, or one of them equals the node), the current node is the LCA. **O(h) time, O(1) space** iteratively.

## DSA|Trees — Lowest Common Ancestor|Q2
### Answer
```java
TreeNode lca(TreeNode root, TreeNode p, TreeNode q) {
    if (root == null || root == p || root == q) return root;
    TreeNode left = lca(root.left, p, q), right = lca(root.right, p, q);
    if (left != null && right != null) return root;   // p and q on different sides
    return left != null ? left : right;               // both on one side (or not found)
}
```
O(n) time, O(h) stack.

## DSA|Trees — Lowest Common Ancestor|Q3
### Answer
- LCA(2, 8) → **6** (they split at the root).
- LCA(2, 4) → **2**: a node can be its own ancestor, and 4 is in 2's subtree.

## DSA|Trees — Lowest Common Ancestor|Q4
### Answer
It returns **`p`** (the search finds `p` and nothing else), which looks like a valid answer. To be safe, do a separate pass to confirm both nodes exist, or return found-flags from the recursion and accept the answer only when both were seen.

## DSA|Heap / Priority Queue — Kth Largest Element|Q1
### Answer
Keep a **min-heap of size k**: offer each number, and when the size exceeds k, `poll` (remove the smallest). At the end, the heap holds the k largest, and `peek()` is the **k-th largest**.

**O(n log k) time, O(k) space.**

## DSA|Heap / Priority Queue — Kth Largest Element|Q2
### Answer
- **5**
- **4**: sorted descending `6, 5, 5, 4, ...`, and duplicates count as separate elements.

## DSA|Heap / Priority Queue — Kth Largest Element|Q3
### Answer
**B.** With a fixed first/last pivot, sorted or adversarial input partitions badly every time. A random pivot makes O(n²) extremely unlikely; median-of-medians guarantees O(n) but is rarely written in interviews. Quickselect also mutates the array; copy it if the caller needs it unchanged.

## DSA|Heap / Priority Queue — Kth Largest Element|Q4
### Answer
`new PriorityQueue<>(Collections.reverseOrder())` or `new PriorityQueue<>((a, b) -> Integer.compare(b, a))`.

`b - a` **overflows** for values far apart (e.g. `b = Integer.MAX_VALUE`, `a = -1`), which flips the sign and corrupts the heap order.

## DSA|Heap / Priority Queue — K Closest Points to Origin|Q1
### Answer
A **max-heap of size k**, ordered by distance. Offer each point; when the size exceeds k, poll the **farthest**. What's left are the k closest. **O(n log k).**

Compare `x*x + y*y` (squared distance): it gives the same order as the real distance, with no `Math.sqrt` and no floating-point error.

## DSA|Heap / Priority Queue — K Closest Points to Origin|Q2
### Answer
- **`[[-2, 2]]`** (squared distance 8 vs 10).
- **`[[3, 3], [-2, 4]]`** in any order (18 and 20, vs 26).

## DSA|Heap / Priority Queue — K Closest Points to Origin|Q3
### Answer
If coordinates can reach about 46,341 or more, `x*x` alone overflows `int` (46,341² > 2³¹). LeetCode limits them to 10⁴ (squares up to 2 × 10⁸, safe), but make it robust with `long`:
```java
(a, b) -> Long.compare(dist(b), dist(a))   // max-heap; dist returns (long) x*x + (long) y*y
```

## DSA|Heap / Priority Queue — K Closest Points to Origin|Q4
### Answer
**Quickselect** on the distances: average **O(n)** time, O(1) extra space, but it reorders the input and has an O(n²) worst case. **Sorting** everything (O(n log n)) is simplest when n is small or you need all points ordered anyway. The heap wins for streams, or when k ≪ n.

## DSA|Heap / Priority Queue — Task Scheduler|Q1
### Answer
Let `maxFreq` be the highest task count, and `countMax` the number of tasks with that count. The most frequent tasks form frames: `(maxFreq - 1) × (n + 1) + countMax`. The answer is **`max(tasks.length, that formula)`**, because when there are many different tasks, the idle slots fill up and the answer is just the number of tasks.

## DSA|Heap / Priority Queue — Task Scheduler|Q2
### Answer
- **8**: `A B idle A B idle A B`. Formula: (3 - 1) × 3 + 2 = 8.
- `n = 0` → **6**: no cooldown, so just run them all.

## DSA|Heap / Priority Queue — Task Scheduler|Q3
### Answer
A **max-heap of remaining counts**, plus a cooldown queue of `(count, readyTime)`. Each time step: if the queue's front is ready, push it back into the heap; poll the largest count, run it, and if it still has work, queue it with `readyTime = t + n + 1`. Count the steps until both are empty.

Use it when you must output the **actual schedule**, or when rules differ (priorities, varying cooldowns). The formula only gives the length. It's O(total time × log 26).

## DSA|Heap / Priority Queue — Task Scheduler|Q4
### Answer
When there are enough distinct tasks to fill every idle slot, the frames overflow. `tasks = [A, A, B, B, C, C, D, D]`, `n = 1`: the formula gives (2 - 1) × 2 + 4 = 6, but there are **8 tasks**, so the answer is **8** (`A B C D A B C D`, no idles).

## DSA|Backtracking — Subsets|Q1
### Answer
```java
void dfs(int start, List<Integer> path) {
    result.add(new ArrayList<>(path));        // every node of the tree is a subset
    for (int i = start; i < nums.length; i++) {
        path.add(nums[i]);                    // choose
        dfs(i + 1, path);                     // explore
        path.remove(path.size() - 1);         // un-choose
    }
}
```
Start at `dfs(0, new ArrayList<>())`. The `start` index stops you from reusing earlier elements, so `[1,2]` and `[2,1]` aren't both produced.

## DSA|Backtracking — Subsets|Q2
### Answer
**B.** Each element is in or out, giving 2³ = 8 subsets, including `[]` and `[1,2,3]`. Copying each subset costs up to n, so it's O(n × 2ⁿ) total. The output itself is that big, so you can't do better.

## DSA|Backtracking — Subsets|Q3
### Answer
**Bitmask:** for `mask` from 0 to `(1 << n) - 1`, include `nums[i]` when bit `i` is set. **Iterative:** start with `[[]]`, and for each number, copy every existing subset and append the number.

Both are O(n × 2ⁿ). `1 << n` overflows at n ≥ 31 (use `1L <<`), but long before that the output size is the limit: n = 20 is already about 10⁶ subsets.

## DSA|Backtracking — Subsets|Q4
### Answer
**Sort** first, then in the loop skip a value equal to the previous one **at the same depth**: `if (i > start && nums[i] == nums[i - 1]) continue;`.

`[1, 2, 2]` → **`[[], [1], [1,2], [1,2,2], [2], [2,2]]`** (6 subsets instead of 8).

## DSA|Backtracking — Permutations|Q1
### Answer
Every position can take **any unused** element, so there's no `start` index. Track a `boolean[] used`: in the loop, skip used elements, mark, recurse, unmark. Add a copy of the path to the result **only when `path.size() == n`** (only the leaves are answers).

## DSA|Backtracking — Permutations|Q2
### Answer
**A.** 3! = 6: `[1,2,3], [1,3,2], [2,1,3], [2,3,1], [3,1,2], [3,2,1]`. There are n! leaves, and each copy costs n. The recursion depth is n.

## DSA|Backtracking — Permutations|Q3
### Answer
Sort, then skip `nums[i]` when it equals `nums[i-1]` **and `nums[i-1]` is not used** in the current path: `if (used[i] || (i > 0 && nums[i] == nums[i-1] && !used[i-1])) continue;`. This fixes the order in which equal values are used.

`[1, 1, 2]` → **`[[1,1,2], [1,2,1], [2,1,1]]`**.

## DSA|Backtracking — Permutations|Q4
### Answer
A list of n! references to the **same** list object. Because backtracking undoes every choice, that list ends up **empty**, so the result is n! empty lists (e.g. `[[], [], [], [], [], []]`). Always add a copy.

## DSA|Backtracking — Combination Sum|Q1
### Answer
Recurse with the **same index** `i` (not `i + 1`) so a number can be reused, and keep a `start` index so combinations aren't repeated in different orders. Stop when `remaining == 0` (record a copy) or `remaining < 0`.

Pruning: sort the candidates, and `break` the loop as soon as `candidates[i] > remaining`.

## DSA|Backtracking — Combination Sum|Q2
### Answer
- **`[[2, 2, 3], [7]]`**
- **`[]`**: no combination works.

## DSA|Backtracking — Combination Sum|Q3
### Answer
Recurse with `i + 1` (each element used at most once), **sort**, and skip duplicates at the same depth: `if (i > start && c[i] == c[i-1]) continue;`.

Example: `[10, 1, 2, 7, 6, 1, 5]`, target 8 → `[[1,1,6], [1,2,5], [1,7], [2,6]]`.

## DSA|Backtracking — Combination Sum|Q4
### Answer
Positivity guarantees that the remaining target **strictly decreases**, so the recursion ends. With a **0** candidate (reusable), you could add it forever, infinite recursion or infinitely many answers. With **negatives**, there can be infinitely many combinations (+2, -2, +2, ...). Validate the input, or bound the depth.

## DSA|Backtracking — N-Queens|Q1
### Answer
Place one queen per **row**, so rows never clash. Keep three sets (or boolean arrays): **columns**, **diagonals** `r - c` (constant along ↘), and **anti-diagonals** `r + c` (constant along ↙). A square is safe if its column, `r - c` and `r + c` are all free. Mark them, recurse to the next row, then unmark.

## DSA|Backtracking — N-Queens|Q2
### Answer
- n = 4 → **2** solutions
- n = 1 → **1**
- n = 2 and n = 3 → **0**

## DSA|Backtracking — N-Queens|Q3
### Answer
`r - c` ranges from `-(n-1)` to `n-1`, so negative indices throw **`ArrayIndexOutOfBoundsException`**. Shift it: `diag[r - c + n - 1]`, with an array of size `2n - 1`. (`r + c` ranges from 0 to `2n - 2`, also size `2n - 1`.)

## DSA|Backtracking — N-Queens|Q4
### Answer
Roughly **O(n!)**: the first row has n choices, the next at most n - 1 safe columns, and so on, and diagonal pruning cuts much more. Placing n queens anywhere on n² squares would be C(n², n) combinations. One queen per row plus O(1) checks prunes the tree early.

## DSA|Tries — Implement Trie|Q1
### Answer
Each node has `children` (`TrieNode[26]` for a–z, or a `Map<Character, TrieNode>`) and a **`boolean isEnd`**.

`isEnd` marks that a **whole word** ends here. Without it, after `insert("apple")`, `search("app")` would wrongly return true, because the path `a-p-p` exists but no word stops there. `startsWith` only needs the path.

## DSA|Tries — Implement Trie|Q2
### Answer
`true`, `false`, `true`. After `insert("app")`, `search("app")` → **`true`**: the node at the second `p` now has `isEnd = true`.

## DSA|Tries — Implement Trie|Q3
### Answer
Each `insert`, `search` and `startsWith` is **O(L)**, where L is the length of the word or prefix, independent of how many words are stored.

Space: up to **O(total characters × alphabet size)** for array children (`26` references per node); a map per node uses less memory for sparse tries but is slower.

## DSA|Tries — Implement Trie|Q4
### Answer
Any character outside `a`–`z`: uppercase (`'A' - 'a'` = -32), digits, spaces or accents give a negative or ≥ 26 index, so **`ArrayIndexOutOfBoundsException`**. Validate (`if (c < 'a' || c > 'z') throw new IllegalArgumentException(...)`), normalise to lowercase, or use a `Map` for a wider alphabet.

## DSA|Tries — Word Search II|Q1
### Answer
Running a DFS per word repeats the same grid exploration for words that share prefixes. With a **trie**, one DFS from each cell follows the trie at the same time, and **stops the moment the path isn't a prefix of any word**. That prunes huge parts of the search, and all the words are found in one sweep.

## DSA|Tries — Word Search II|Q2
### Answer
**Mark the cell visited** before recursing (e.g. set `board[r][c] = '#'`) and **restore it** afterwards, a backtracking undo.

To avoid duplicates: when you reach a node with a word, add it and **clear it** (`node.word = null`), or use a result `Set`.

## DSA|Tries — Word Search II|Q3
### Answer
**`[oath, eat]`** (in any order). `pea` and `rain` can't be traced with adjacent, non-repeating cells.

## DSA|Tries — Word Search II|Q4
### Answer
**Prune finished branches**: after finding a word, remove trie nodes that have no children left (or count the words below each node), so later DFS calls stop sooner. Also store the word itself at its end node, so you don't rebuild strings along the path.

Worst case is about **O(R × C × 4 × 3^(L-1))** for maximum word length L, plus O(total characters) to build the trie.

## DSA|Graphs — Number of Islands|Q1
### Answer
Scan every cell. When you find an unvisited `'1'`, **count one island** and flood-fill it (DFS or BFS over the 4 neighbours), marking every connected land cell as visited (e.g. set it to `'0'`, or use a `visited` array). The count of flood-fills is the answer.

## DSA|Graphs — Number of Islands|Q2
### Answer
**A.** Each cell is visited a constant number of times. A grid that is all land makes the DFS recursion up to R × C deep, which is a `StackOverflowError` risk in Java on big grids, so BFS or an explicit stack is safer.

## DSA|Graphs — Number of Islands|Q3
### Answer
**3**: the top-left block, the single centre cell, and the bottom-right pair. **No**, only up, down, left and right count, so diagonal neighbours are separate islands unless the problem says otherwise.

## DSA|Graphs — Number of Islands|Q4
### Answer
Tests: an empty grid or empty rows, all water (0), all land (1), a 1×1 grid, long thin islands (deep recursion), and land on the border (bounds checks).

**Union-Find** fits when land is **added over time** (Number of Islands II): each new cell unions with its land neighbours, and you report the count after each addition, without re-scanning the whole grid.

## DSA|Graphs — Clone Graph|Q1
### Answer
A **`HashMap<Node, Node>` from original to clone**. It does two jobs: it acts as the **visited set**, so cycles don't loop forever, and it lets every edge point to the **single** clone of each node, instead of creating duplicate copies.

## DSA|Graphs — Clone Graph|Q2
### Answer
```java
Map<Node, Node> copies = new HashMap<>();
Node clone(Node node) {
    if (node == null) return null;
    if (copies.containsKey(node)) return copies.get(node);
    Node copy = new Node(node.val);
    copies.put(node, copy);                 // register BEFORE visiting neighbours (cycles!)
    for (Node nb : node.neighbors) copy.neighbors.add(clone(nb));
    return copy;
}
```

## DSA|Graphs — Clone Graph|Q3
### Answer
On any cycle (every undirected edge is a 2-cycle: A lists B, and B lists A), cloning A clones B, which looks for A in the map, doesn't find it, and clones A again, and so on. That's **infinite recursion** and a `StackOverflowError`. Register the copy first.

## DSA|Graphs — Clone Graph|Q4
### Answer
**O(V + E) time** (each node and edge once), **O(V) space** for the map plus recursion or queue.

Edge cases: a null input (return null), a single node with no neighbours, a node with a self-loop, and a fully connected graph. Check that the copy shares **no** node objects with the original.

## DSA|Graphs — Course Schedule|Q1
### Answer
Courses are nodes, and `[a, b]` ("take b before a") is an edge `b → a`. All courses can be finished **if and only if the directed graph has no cycle**. Detect it with **Kahn's algorithm** (topological sort by in-degree) or DFS with three colours.

## DSA|Graphs — Course Schedule|Q2
### Answer
Compute each node's **in-degree**. Put every node with in-degree 0 in a queue. Repeatedly poll a node, count it as "taken", and decrement the in-degree of its neighbours, queueing any that reach 0. If the count equals `numCourses`, it's possible; if some nodes never reach in-degree 0, they're in a **cycle**. O(V + E) time and space.

## DSA|Graphs — Course Schedule|Q3
### Answer
- `[[1, 0]]` → **true** (take 0, then 1)
- `[[1, 0], [0, 1]]` → **false**: 0 and 1 each need the other, a cycle.

## DSA|Graphs — Course Schedule|Q4
### Answer
A plain boolean can't tell "**on the current path**" (a back edge, which means a cycle) from "**finished earlier** via another path" (safe). With one boolean, either you miss cycles, or you report false cycles in diamond-shaped graphs (A→B, A→C, B→D, C→D). **Visiting** (grey) = on the current recursion stack; meeting a grey node means a cycle. **Done** (black) = fully explored and safe.

## DSA|1-D Dynamic Programming — Climbing Stairs|Q1
### Answer
`ways(n) = ways(n - 1) + ways(n - 2)`: the last move was either 1 step (from n-1) or 2 steps (from n-2).
Base cases: `ways(1) = 1`, `ways(2) = 2` (or `ways(0) = 1`, `ways(1) = 1`). It's the Fibonacci sequence, shifted.

## DSA|1-D Dynamic Programming — Climbing Stairs|Q2
### Answer
**1, 2, 3, 8.** (n = 4 is 5, n = 5 is 8.)

## DSA|1-D Dynamic Programming — Climbing Stairs|Q3
### Answer
**B.** Naive recursion recomputes the same subproblems exponentially often. Memoisation stores each `ways(i)` once. The bottom-up version only needs the last two values.

## DSA|1-D Dynamic Programming — Climbing Stairs|Q4
### Answer
The answer is Fib(n + 1). It passes `Integer.MAX_VALUE` at about **n = 46** (Fib(47) ≈ 2.97 × 10⁹). `long` lasts until n = 91 (ways(92) = Fib(93) overflows). Beyond that, use `BigInteger`, or return the answer modulo 1,000,000,007 if the problem asks for it. LeetCode limits n to 45, exactly where `int` still fits.

## DSA|1-D Dynamic Programming — House Robber|Q1
### Answer
`best(i) = max(best(i - 1), best(i - 2) + nums[i])`: either skip house i, or rob it and add the best up to i - 2.
Keep two variables, `prev2` and `prev1`: **O(n) time, O(1) space.**

## DSA|1-D Dynamic Programming — House Robber|Q2
### Answer
- `[1, 2, 3, 1]` → **4** (1 + 3)
- `[2, 7, 9, 3, 1]` → **12** (2 + 9 + 1)

## DSA|1-D Dynamic Programming — House Robber|Q3
### Answer
The best choice can skip **two** houses in a row. `[2, 1, 1, 2]`: even indices give 3, odd indices give 3, but robbing houses 0 and 3 gives **4**.

## DSA|1-D Dynamic Programming — House Robber|Q4
### Answer
Tests: an empty array (0), one house (its value), two houses (the max of the two), all zeros, and one huge house among small ones.

**Circle:** the first and last houses are adjacent. Run the linear algorithm twice, on `[0 .. n-2]` and on `[1 .. n-1]`, and take the max. Handle n = 1 separately.

## DSA|1-D Dynamic Programming — Coin Change|Q1
### Answer
`dp[a]` = the fewest coins for amount `a`. `dp[0] = 0`; every other entry starts at a sentinel meaning "impossible" (e.g. `amount + 1`).
For each `a` from 1 to `amount`, and each coin `c <= a`: `dp[a] = min(dp[a], dp[a - c] + 1)`.
Answer: `dp[amount]`, or **-1** if it's still the sentinel.

## DSA|1-D Dynamic Programming — Coin Change|Q2
### Answer
- **3** (5 + 5 + 1)
- **-1** (an odd amount can't be made from 2s)
- **0** (no coins needed)

## DSA|1-D Dynamic Programming — Coin Change|Q3
### Answer
With `Integer.MAX_VALUE`, `dp[a - c] + 1` **overflows** to `Integer.MIN_VALUE` when `dp[a - c]` is impossible, and the `min` then picks that negative number as the "best" answer. `amount + 1` is bigger than any real answer (at most `amount` coins of value 1) and can't overflow. Alternatively, skip `dp[a - c]` when it's impossible.

## DSA|1-D Dynamic Programming — Coin Change|Q4
### Answer
Greedy fails for coin systems such as `[1, 3, 4]` with amount 6: greedy takes 4 + 1 + 1 = **3 coins**, but 3 + 3 = **2 coins**.

The DP is **O(amount × number of coins) time** and **O(amount) space**.

## DSA|1-D Dynamic Programming — Longest Increasing Subsequence|Q1
### Answer
`dp[i]` = the length of the longest strictly increasing subsequence **ending at i**; start every `dp[i] = 1`. For each `j < i` with `nums[j] < nums[i]`: `dp[i] = max(dp[i], dp[j] + 1)`. The answer is the **max over all** `dp[i]` (not `dp[n - 1]`).

## DSA|1-D Dynamic Programming — Longest Increasing Subsequence|Q2
### Answer
- **4**, e.g. `2, 3, 7, 18` (or `2, 5, 7, 101`)
- **1**: "strictly" increasing, so equal values don't extend a subsequence.

## DSA|1-D Dynamic Programming — Longest Increasing Subsequence|Q3
### Answer
Keep `tails`, where `tails[k]` = the **smallest possible tail** of an increasing subsequence of length k + 1. For each number, binary-search the first tail ≥ it (lower bound): replace it, or append if the number is bigger than every tail. The answer is `tails.size()`.

`tails` is always sorted, but it is **not** an actual subsequence of the input. To rebuild one, store predecessor indices.

## DSA|1-D Dynamic Programming — Longest Increasing Subsequence|Q4
### Answer
`dp[i]` is about subsequences **ending at i**, and the longest one can end anywhere. `[1, 2, 3, 0]`: `dp = [1, 2, 3, 1]`, so `dp[3] = 1`, but the answer is **3**.

## DSA|2-D Dynamic Programming — Unique Paths|Q1
### Answer
`dp[r][c] = dp[r-1][c] + dp[r][c-1]` (you arrive from above or from the left).
Base: the **whole first row and the whole first column are 1**, since there is only one way to reach those cells (straight right, or straight down). The answer is `dp[m-1][n-1]`.

## DSA|2-D Dynamic Programming — Unique Paths|Q2
### Answer
- 3 × 7 → **28**
- 3 × 2 → **3**

Closed form: **C(m + n - 2, m - 1)**: you make m - 1 down moves and n - 1 right moves in any order.

## DSA|2-D Dynamic Programming — Unique Paths|Q3
### Answer
Keep one row: `int[] row = new int[n]`, filled with 1. For each later row, update left to right: `row[c] += row[c - 1]`. Before the update `row[c]` holds the value from **above**, and `row[c - 1]` has already been updated to the value on the **left**. That's O(m × n) time and O(n) space.

## DSA|2-D Dynamic Programming — Unique Paths|Q4
### Answer
A cell with an obstacle has `dp = 0`. In the **first row and column**, the 1s stop at the first obstacle: every cell after it is 0, not 1. Also, if the **start** cell is an obstacle, the answer is 0.

Test: `[[0, 1, 0]]` (one row with an obstacle in the middle): the answer is 0. Code that fills the first row with 1s returns 1.

## DSA|2-D Dynamic Programming — Longest Common Subsequence|Q1
### Answer
`dp[i][j]` = the LCS length of the prefixes `a[0..i-1]` and `b[0..j-1]`. The table is `(m + 1) × (n + 1)`, and row 0 and column 0 are 0 (an empty prefix).
- If `a[i-1] == b[j-1]`: `dp[i][j] = dp[i-1][j-1] + 1`
- else: `dp[i][j] = max(dp[i-1][j], dp[i][j-1])`

## DSA|2-D Dynamic Programming — Longest Common Subsequence|Q2
### Answer
- **3** (`ace`)
- **0**

## DSA|2-D Dynamic Programming — Longest Common Subsequence|Q3
### Answer
The extra row and column represent the **empty prefix**, so the base case is just zeros and the transition never reads `dp[-1][...]`. With an `m × n` table you need special code for the first row and column, which is a common off-by-one source.

## DSA|2-D Dynamic Programming — Longest Common Subsequence|Q4
### Answer
**O(m × n) time and space** (space can drop to O(min(m, n)) with two rows, but then you can't rebuild the string).

To rebuild: start at `dp[m][n]`. If the characters match, add the character and move diagonally; otherwise move to the larger of `dp[i-1][j]` and `dp[i][j-1]`. Reverse the collected characters at the end.

## DSA|2-D Dynamic Programming — Edit Distance|Q1
### Answer
`dp[i][j]` = the edits to turn `word1[0..i-1]` into `word2[0..j-1]`.
Base: `dp[i][0] = i` (delete everything), `dp[0][j] = j` (insert everything).
- If the characters match: `dp[i][j] = dp[i-1][j-1]`
- else: `1 + min(dp[i-1][j] (delete), dp[i][j-1] (insert), dp[i-1][j-1] (replace))`

## DSA|2-D Dynamic Programming — Edit Distance|Q2
### Answer
- **3**: horse → rorse (replace h) → rose (delete r) → ros (delete e)
- **5**

## DSA|2-D Dynamic Programming — Edit Distance|Q3
### Answer
Any test where one word is **empty**, e.g. `("abc", "")`: the expected answer is **3** (three deletes), but the code returns **0**. It's also wrong on inputs that start with different characters, because every later cell builds on the wrong base.

## DSA|2-D Dynamic Programming — Edit Distance|Q4
### Answer
**O(m × n) time and space.** With one row: keep `prev` (the diagonal value `dp[i-1][j-1]`) in a variable while updating `row[j]` left to right. Each cell needs the value above (the old `row[j]`), the value to the left (the new `row[j-1]`) and the diagonal (`prev`). That gives **O(n) space**.

## DSA|Greedy — Maximum Subarray|Q1
### Answer
Keep `cur` = the best sum of a subarray **ending here**: `cur = max(nums[i], cur + nums[i])`, meaning extend the previous subarray or start fresh at `i`. Track `best = max(best, cur)`. **O(n) time, O(1) space.**

## DSA|Greedy — Maximum Subarray|Q2
### Answer
- **6** (`[4, -1, 2, 1]`)
- **-1**: with all negatives, the answer is the largest single element, and an empty subarray isn't allowed.

## DSA|Greedy — Maximum Subarray|Q3
### Answer
**B.** Starting `best` at 0 assumes the empty subarray is allowed. Start with `best = nums[0]` and `cur = nums[0]`, or `best = Integer.MIN_VALUE`, and loop from index 1.

## DSA|Greedy — Maximum Subarray|Q4
### Answer
When you start fresh (`nums[i] > cur + nums[i]`), set `tempStart = i`. When `cur > best`, record `start = tempStart`, `end = i`.

The sum can exceed `int` when n × max|value| > 2.1 × 10⁹ (e.g. 10⁵ values of 10⁵ = 10¹⁰), so use `long` for `cur` and `best` then.

## DSA|Greedy — Jump Game|Q1
### Answer
Track `farthest` = the furthest index reachable so far. For each `i`: if `i > farthest`, you're stuck, so return false. Otherwise `farthest = max(farthest, i + nums[i])`, and return true once `farthest >= n - 1`. **O(n) time, O(1) space.**

## DSA|Greedy — Jump Game|Q2
### Answer
- **true** (0 → 1 → 4)
- **false**: every path lands on index 3, whose value is 0.

## DSA|Greedy — Jump Game|Q3
### Answer
Treat each jump as a level. Keep `end` (the furthest index of the current level) and `farthest`. Scan `i` from 0 to `n - 2`: update `farthest = max(farthest, i + nums[i])`; when `i == end`, you must jump, so `jumps++` and `end = farthest`. `[2, 3, 1, 1, 4]` → **2**.

## DSA|Greedy — Jump Game|Q4
### Answer
One element (true, 0 jumps); a zero at the start (`[0, 1]` → false, but `[0]` → true); zeros you can jump over (`[2, 0, 0]` → true); and large values near the end. Also `i + nums[i]` can overflow `int` if values can be near `Integer.MAX_VALUE` (cap at n - 1, or use `long`).

## DSA|Greedy — Gas Station|Q1
### Answer
Keep `total` (the sum of `gas[i] - cost[i]` over everything) and `tank` (the sum since the current candidate start). If `tank` drops below 0 at station i, no start from the candidate through i can work, so set `start = i + 1` and `tank = 0`. At the end, return `total >= 0 ? start : -1`.

## DSA|Greedy — Gas Station|Q2
### Answer
- **3** (start at index 3)
- **-1**: total gas 9 < total cost 10.

## DSA|Greedy — Gas Station|Q3
### Answer
Starting at the candidate, the tank was ≥ 0 when you arrived at each station in between. Starting at one of those stations instead means arriving with **0 or less** of that surplus, so you'd run out at the same point or sooner. And if the total is ≥ 0, a valid start exists, and it must be after the last failure.

## DSA|Greedy — Gas Station|Q4
### Answer
Greedy: **O(n) time, O(1) space**. The brute force simulates the trip from every start, **O(n²)**.

## DSA|Intervals — Merge Intervals|Q1
### Answer
**Sort by start.** Walk through the intervals with a `current` interval: if the next one starts **at or before** `current.end`, merge (`current.end = max(current.end, next.end)`); otherwise output `current` and start a new one. Output the last one at the end.

## DSA|Intervals — Merge Intervals|Q2
### Answer
- **`[[1, 6], [8, 10], [15, 18]]`**
- **`[[1, 5]]`**: intervals that **touch** (end 4, start 4) merge in this problem, hence `<=`.

## DSA|Intervals — Merge Intervals|Q3
### Answer
**B.** The single pass is O(n). Sorting dominates.

## DSA|Intervals — Merge Intervals|Q4
### Answer
The next interval can lie **completely inside** the current one. `[[1, 10], [2, 3]]`: with `current.end = next.end` you'd get `[1, 3]`, but the answer is **`[1, 10]`**.

## DSA|Intervals — Insert Interval|Q1
### Answer
1. Add every interval that **ends before** `newInterval` starts.
2. **Merge** every interval that overlaps it: `start = min`, `end = max`; then add the merged interval.
3. Add every remaining interval.

**O(n) time**, with no sort needed since the input is already sorted.

## DSA|Intervals — Insert Interval|Q2
### Answer
- **`[[1, 5], [6, 9]]`**
- **`[[1, 2], [3, 10], [12, 16]]`**

## DSA|Intervals — Insert Interval|Q3
### Answer
An empty list (→ `[newInterval]`); the new interval before all others, or after all others; one that covers **everything**; one that only touches a neighbour (`[[1, 2]]` + `[2, 3]` → `[[1, 3]]`); and one that fits in a gap without touching.

## DSA|Intervals — Insert Interval|Q4
### Answer
Better to **build a new result list**. Changing the caller's interval arrays (e.g. setting `intervals[i][1] = ...` while merging) surprises callers who still hold references, and makes tests that reuse the input fail in confusing ways. Removing from the list while iterating it also risks `ConcurrentModificationException`.

## DSA|Intervals — Meeting Rooms|Q1
### Answer
- **I:** sort by start, and check that every meeting starts **at or after** the previous one ends. Any `start < previousEnd` → false.
- **II:** sort by start, and keep a **min-heap of end times**. For each meeting, if the earliest end is ≤ this start, `poll` it (reuse that room); then `offer` this end. The heap's maximum size (its final size) is the room count. O(n log n).

## DSA|Intervals — Meeting Rooms|Q2
### Answer
- `[[0, 30], [5, 10], [15, 20]]`: I → **false**; II → **2**
- `[[7, 10], [2, 4]]`: I → **true**; II → **1**

## DSA|Intervals — Meeting Rooms|Q3
### Answer
Usually **no**: one ends exactly when the other starts, so one room is enough. In the heap version, the reuse check must be `earliestEnd <= start` (not `<`). In the two-pointer version (sorted starts and sorted ends), process an end **before** a start at the same time.

## DSA|Intervals — Meeting Rooms|Q4
### Answer
Sort all start times and all end times separately. Walk through the starts with a pointer `e` into the ends: for each start, if `start >= ends[e]`, a room frees up (`e++`); otherwise you need a new room (`rooms++`). The answer is `rooms`. O(n log n) time, O(n) space.

## DSA|Bit Manipulation — Single Number|Q1
### Answer
**XOR everything.** `x ^ x = 0` and `x ^ 0 = x`, and XOR is commutative and associative, so all pairs cancel and the single value remains:
```java
int r = 0; for (int x : nums) r ^= x; return r;
```

## DSA|Bit Manipulation — Single Number|Q2
### Answer
- **4**
- **7**: XOR works on the two's-complement bits, so negative numbers cancel too.

## DSA|Bit Manipulation — Single Number|Q3
### Answer
XOR cancels pairs, not triples (`x ^ x ^ x = x`). Instead, count each **bit position**: for each of the 32 bits, sum that bit over all numbers, **mod 3**. The bits left over form the single number (watch the sign bit: build it in an `int` with `|=`, so bit 31 becomes the sign). O(32n) time, O(1) space.

## DSA|Bit Manipulation — Single Number|Q4
### Answer
A set or count map is O(n) time but **O(n) space**; XOR is O(1) space and needs no hashing.

Tests: a single element, negative values, the single value being 0, and values near `Integer.MIN_VALUE`/`MAX_VALUE`.

## DSA|Bit Manipulation — Counting Bits|Q1
### Answer
`bits[i] = bits[i >> 1] + (i & 1)`: shifting right drops the lowest bit, which you add back if it was 1.
Another one: `bits[i] = bits[i & (i - 1)] + 1` (`i & (i - 1)` clears the lowest set bit).

## DSA|Bit Manipulation — Counting Bits|Q2
### Answer
**`[0, 1, 1, 2, 1, 2]`** (0 = 0, 1 = 1, 2 = 10, 3 = 11, 4 = 100, 5 = 101).

## DSA|Bit Manipulation — Counting Bits|Q3
### Answer
Subtracting 1 turns the lowest 1 bit into 0 and all the 0s below it into 1s, so ANDing with the original keeps the higher bits and zeroes everything from that bit down.
`12 = 1100`, `11 = 1011`, `12 & 11 = 1000 = 8`.

## DSA|Bit Manipulation — Counting Bits|Q4
### Answer
**32.** -1 in two's complement is all 32 bits set. (`Long.bitCount(-1L)` is 64.)

## DSA|Bit Manipulation — Reverse Bits|Q1
### Answer
```java
int result = 0;
for (int i = 0; i < 32; i++) {
    result = (result << 1) | (n & 1);   // append n's lowest bit to result
    n >>>= 1;                           // unsigned shift: bring in 0s
}
return result;
```
It always runs exactly 32 times, even if `n` becomes 0 early, because the remaining bits must become trailing zeros.

## DSA|Bit Manipulation — Reverse Bits|Q2
### Answer
The 1 moves to bit 31, giving `0x80000000`, which prints as **-2147483648** (`Integer.MIN_VALUE`). Java has no unsigned `int`, so a result with the top bit set looks negative. Use `Integer.toUnsignedString(r)` to show 2147483648.

## DSA|Bit Manipulation — Reverse Bits|Q3
### Answer
Here it **still works**: each step reads only `n & 1`, and the copied sign bits only reach the low bit after all 32 original bits have been read. It matters in loops that run **until `n == 0`** (e.g. counting bits with `while (n != 0)`): with `>>`, a negative `n` never reaches 0, because the sign bit keeps refilling, so the loop **never ends**. Use `>>>` for bit-by-bit work.

## DSA|Bit Manipulation — Reverse Bits|Q4
### Answer
**`Integer.reverse(n)`** (and `Integer.reverseBytes` for byte order).

If it's called many times, use a **lookup table** of 256 reversed bytes and combine four byte lookups, or the divide-and-conquer swaps (swap halves, then 8-bit blocks, then 4, 2, 1), which take O(1) time with a few masks.

## DSA|Concept checks — Arrays & Hashing|C1
### Answer
**B.** A set can only say yes or no. A map from value to index stores the position too, with the same O(1) average lookup.

## DSA|Concept checks — Arrays & Hashing|C2
### Answer
**C.** n steps of O(1) average work is O(n) time, and the set may hold up to n values, so O(n) space.

## DSA|Concept checks — Two Pointers|C1
### Answer
**A.** The input is sorted, so the biggest absolute value sits at the left end or the right end. Its square is the largest remaining one, so it can be placed at the back right away.

## DSA|Concept checks — Two Pointers|C2
### Answer
**C.** The gap between the pointers shrinks by one each step, so the walk ends after about n steps: O(n).

## DSA|Concept checks — Sliding Window|C1
### Answer
**A.** right walks the array once; left catches up only when the rule breaks.

## DSA|Concept checks — Sliding Window|C2
### Answer
**A.** Over the whole walk, right moves n times and left moves at most n times.

## DSA|Concept checks — Stack|C1
### Answer
**A.** x and y are pushed, the two `#` pop y and then x, and z is pushed. Only z is left.

## DSA|Concept checks — Stack|C2
### Answer
**D.** `ArrayDeque` is fast and not synchronized. `Stack` extends the old `Vector` and locks on every call.

## DSA|Concept checks — Binary Search|C1
### Answer
**C.** Each check halves the range. 2^20 is about a million, so around 20 checks.

## DSA|Concept checks — Binary Search|C2
### Answer
**B.** "Fast enough?" flips once from no to yes as speed grows, so you can binary search on the speed. The others have no sorted yes/no structure.

## DSA|Concept checks — Linked List|C1
### Answer
**B.** If `cur.next` is overwritten first, the rest of the list is lost (and in A, `n.next` would point at `n` itself).

## DSA|Concept checks — Linked List|C2
### Answer
**C.** You follow `next` one node at a time from the head.

## DSA|Concept checks — Trees|C1
### Answer
**D.** An empty subtree adds nothing, so 0 is the neutral value for a sum.

## DSA|Concept checks — Trees|C2
### Answer
**C.** The recursion goes one level per node along the chain, so the depth is n.

## DSA|Concept checks — Heap / Priority Queue|C1
### Answer
**C.** With no comparator it's a min-heap, so the smallest value, 2, comes out first.

## DSA|Concept checks — Heap / Priority Queue|C2
### Answer
**A.** The iterator walks the backing array. Only the top is guaranteed to be the smallest.

## DSA|Concept checks — Backtracking|C1
### Answer
**C.** Each item is either in or out: 2 × 2 × 2 × 2 = 16.

## DSA|Concept checks — Backtracking|C2
### Answer
**A.** Cutting a branch early skips every string below it, which can be exponentially many.

## DSA|Concept checks — Tries|C1
### Answer
**B.** The path m, o exists, so the prefix check is true. But no word ends at o, so the whole-word search is false.

## DSA|Concept checks — Tries|C2
### Answer
**D.** You walk one node per character of the prefix, whatever the number of words.

## DSA|Concept checks — Graphs|C1
### Answer
**C.** BFS explores in rings of distance 1, 2, 3 and so on, so the first arrival uses the fewest edges.

## DSA|Concept checks — Graphs|C2
### Answer
**B.** Each node is queued once, and each edge is looked at a constant number of times.

## DSA|Concept checks — 1-D Dynamic Programming|C1
### Answer
**B.** The formula reaches back two cells, so the first two need values before the loop starts at 2.

## DSA|Concept checks — 1-D Dynamic Programming|C2
### Answer
**D.** Each call branches into two, and the same subproblems repeat many times. Storing each answer once fixes that.

## DSA|Concept checks — 2-D Dynamic Programming|C1
### Answer
**B.** You arrive from above or from the left, so those two cells must already be filled.

## DSA|Concept checks — 2-D Dynamic Programming|C2
### Answer
**B.** Down then right costs 1 + 2 + 1 = 4; right then down costs 1 + 4 + 1 = 6. The corner cell is 1 + min(5, 3) = 4.

## DSA|Concept checks — Greedy|C1
### Answer
**B.** The 1 is too small for anyone. The kid who needs 2 gets the 4, and the kid who needs 3 gets nothing.

## DSA|Concept checks — Greedy|C2
### Answer
**C.** Tests can miss the bad case. The exchange argument shows the greedy choice can always be part of a best answer.

## DSA|Concept checks — Intervals|C1
### Answer
**B.** The later start is 7 and the earlier end is 9, so they share `[7, 9]`.

## DSA|Concept checks — Intervals|C2
### Answer
**D.** Each step moves one pointer forward, so there are at most m + n steps.

## DSA|Concept checks — Bit Manipulation|C1
### Answer
**B.** 40 is `101000` and 39 is `100111`. AND gives `100000`, which is 32: the lowest 1 of 40 is cleared.

## DSA|Concept checks — Bit Manipulation|C2
### Answer
**A.** 101 ^ 011 = 110, which is 6: XOR keeps the bits that differ.

## DSA|Concept checks — Time & Space Complexity|C1
### Answer
**C.** The inner loop runs n - 1, n - 2, … times, which adds up to about n²/2. Constants are dropped: O(n²).

## DSA|Concept checks — Time & Space Complexity|C2
### Answer
**D.** Every level keeps a stack frame alive until it returns, so n levels use O(n) space.
