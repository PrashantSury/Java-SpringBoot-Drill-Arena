import { describe, expect, it } from 'vitest';
import { PROBLEMS, problemById } from './catalog';
import { checkJava, checkPseudo, stripJava } from './checker';

const P = (id: string) => {
  const p = problemById(id);
  if (!p) throw new Error(`missing ${id}`);
  return p;
};
const java = (id: string, code: string) => checkJava(code, P(id).javaCheck);
const pseudo = (id: string, text: string) => checkPseudo(text, P(id).pseudo);

describe.each(PROBLEMS.map((p) => [p.id, p] as const))('Write it checks for %s', (_id, p) => {
  it('accepts the reference Java', () => {
    expect(checkJava(p.java, p.javaCheck).messages).toEqual([]);
  });
  it('rejects the known bug from Bug detective', () => {
    expect(checkJava(p.bug.code, p.javaCheck).ok).toBe(false);
  });
  it('rejects a long but vague pseudocode answer', () => {
    expect(checkPseudo('I would loop over the input carefully and think about each item and then return the answer at the end', p.pseudo).ok).toBe(false);
  });
  it('rejects code that is only comments', () => {
    expect(checkJava(`// ${p.java.replace(/\n/g, '\n// ')}`, p.javaCheck).ok).toBe(false);
  });
});

describe('comment and string stripping', () => {
  it('drops comments and blanks string contents', () => {
    expect(stripJava('int a = 1; // while (x) pop\n/* stack.pop() */ String s = "while";')).not.toMatch(/while|pop/);
  });
  it('a comment cannot hide a wrong operator', () => {
    const code = `int[] nextGreater(int[] a) {
      int[] ans = new int[a.length]; Arrays.fill(ans, -1);
      Deque<Integer> st = new ArrayDeque<>();
      for (int i = 0; i < a.length; i++) {
        while (!st.isEmpty() && a[st.peek()] > a[i]) { // a[st.peek()] < a[i]
          ans[st.pop()] = a[i];
        }
        st.push(i);
      }
      return ans;
    }`;
    expect(java('next-greater', code).ok).toBe(false);
  });
});

describe('Next greater: while, not if', () => {
  it('rejects popping with if (only one pop per value)', () => {
    const code = P('next-greater').java.replace(/while\s*\(\s*!/, 'if (!');
    expect(code).not.toBe(P('next-greater').java);
    expect(java('next-greater', code).ok).toBe(false);
  });
});

describe('Two sum', () => {
  it('rejects storing before looking up (a value pairs with itself)', () => {
    const code = `int[] twoSum(int[] nums, int target) {
      Map<Integer, Integer> seen = new HashMap<>();
      for (int i = 0; i < nums.length; i++) {
        seen.put(nums[i], i);
        if (seen.containsKey(target - nums[i])) return new int[]{seen.get(target - nums[i]), i};
      }
      throw new IllegalArgumentException();
    }`;
    expect(java('two-sum', code).ok).toBe(false);
  });
  it('accepts a variable for the complement', () => {
    const code = `int[] twoSum(int[] nums, int target) {
      Map<Integer, Integer> seen = new HashMap<>();
      for (int i = 0; i < nums.length; i++) {
        int need = target - nums[i];
        Integer j = seen.get(need);
        if (j != null) return new int[]{j, i};
        seen.put(nums[i], i);
      }
      return new int[0];
    }`;
    expect(java('two-sum', code).messages).toEqual([]);
  });
});

describe('Contains duplicate', () => {
  it('rejects treating null as an empty array', () => {
    const code = P('contains-duplicate').java.replace('Set<Integer> seen', 'if (nums == null) return false;\n    Set<Integer> seen');
    expect(java('contains-duplicate', code).ok).toBe(false);
  });
  it('accepts the add() return value shape', () => {
    const code = `boolean containsDuplicate(int[] nums) {
      Set<Integer> seen = new HashSet<>();
      for (int x : nums) if (!seen.add(x)) return true;
      return false;
    }`;
    expect(java('contains-duplicate', code).messages).toEqual([]);
  });
});

describe('Product except self', () => {
  it('rejects division', () => {
    const code = `int[] productExceptSelf(int[] nums) {
      int all = 1; for (int x : nums) all *= x;
      int[] out = new int[nums.length];
      for (int i = 0; i < nums.length; i++) out[i] = all / nums[i];
      return out;
    }`;
    expect(java('product-except-self', code).ok).toBe(false);
    expect(pseudo('product-except-self', 'multiply everything together then divide the total by each value to get its answer').ok).toBe(false);
  });
});

describe('Min stack', () => {
  const parallel = `class MinStack {
    Deque<Integer> st = new ArrayDeque<>(), mins = new ArrayDeque<>();
    void push(int x) { st.push(x); mins.push(mins.isEmpty() ? x : Math.min(x, mins.peek())); }
    void pop() { st.pop(); mins.pop(); }
    int top() { return st.peek(); }
    int getMin() { return mins.peek(); }
  }`;
  it('accepts both the sparse (<=) and the parallel shape', () => {
    expect(java('min-stack', P('min-stack').java).messages).toEqual([]);
    expect(java('min-stack', parallel).messages).toEqual([]);
  });
  it('rejects a strict < in the sparse shape (equal minimums get lost)', () => {
    const strict = P('min-stack').java.replace(/<=/, '<');
    expect(strict).not.toBe(P('min-stack').java);
    expect(java('min-stack', strict).ok).toBe(false);
  });
});

describe('Longest consecutive', () => {
  it('rejects sorting', () => {
    const code = `int longestConsecutive(int[] nums) {
      Arrays.sort(nums); int best = 0, run = 0;
      Set<Integer> set = new HashSet<>();
      for (int x : nums) { if (!set.contains(x - 1)) run = 1; else run++; set.add(x); best = Math.max(best, run); }
      return best;
    }`;
    expect(java('longest-consecutive', code).ok).toBe(false);
  });
});

describe('Two sum II: sorted input is never sorted again', () => {
  it('rejects a sort call', () => {
    const code = P('two-sum-ii').java.replace('int l = 0', 'Arrays.sort(numbers);\n    int l = 0');
    expect(java('two-sum-ii', code).ok).toBe(false);
  });
  it('rejects pseudocode that sorts', () => {
    expect(pseudo('two-sum-ii', 'sort the array, then two pointers at both ends; if the sum is too small move left pointer right, too big move right pointer left, equal return the pair').ok).toBe(false);
  });
  it('accepts a clear pseudocode answer', () => {
    expect(pseudo('two-sum-ii', 'Put l at the start and r at the end. If the sum is too small move l++ ; if bigger move r-- ; when equal return the pair.').messages).toEqual([]);
  });
});

describe('Binary search family', () => {
  it('binary search rejects lo = mid', () => {
    const code = P('binary-search').java.replace('lo = mid + 1', 'lo = mid');
    expect(java('binary-search', code).ok).toBe(false);
  });
  it('search matrix rejects dividing by rows', () => {
    const code = P('search-matrix').java.replace('m[mid / cols][mid % cols]', 'm[mid / rows][mid % rows]');
    expect(java('search-matrix', code).ok).toBe(false);
  });
  it('find minimum rejects hi = mid - 1', () => {
    const code = P('find-min-rotated').java.replace('hi = mid;', 'hi = mid - 1;');
    expect(java('find-min-rotated', code).ok).toBe(false);
  });
  it('search rotated rejects a strict < for the sorted-half test', () => {
    const code = P('search-rotated').java.replace('nums[lo] <= nums[mid]', 'nums[lo] < nums[mid]');
    expect(java('search-rotated', code).ok).toBe(false);
  });
  it('koko rejects hi = k - 1', () => {
    const code = P('koko-bananas').java.replace('hi = k;', 'hi = k - 1;');
    expect(java('koko-bananas', code).ok).toBe(false);
  });
});

describe('Find the duplicate', () => {
  it('rejects a set and sorting, accepts Floyd', () => {
    expect(java('find-duplicate', P('find-duplicate').java).ok).toBe(true);
    const withSet = `int findDuplicate(int[] nums) { Set<Integer> s = new HashSet<>(); for (int x : nums) { if (!s.add(x)) return x; } while (true) { } }`;
    expect(java('find-duplicate', withSet).ok).toBe(false);
    const sorted = P('find-duplicate').java.replace('int slow = 0', 'Arrays.sort(nums);\n    int slow = 0');
    expect(java('find-duplicate', sorted).ok).toBe(false);
  });
});

describe('Generate parentheses is a Stack problem only', () => {
  it('appears once, on the Stack tab', () => {
    const gp = PROBLEMS.filter((p) => p.title.toLowerCase() === 'generate parentheses');
    expect(gp.map((p) => p.pattern)).toEqual(['stack']);
  });
});
