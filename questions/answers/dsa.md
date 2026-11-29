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
