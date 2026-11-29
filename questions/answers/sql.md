# PostgreSQL model answers

Hidden in the app until you submit your own attempt. Keys are `Track|Topic|ID` (the track key stays `SQL`). The first 8 answers belong to the retired SQL track's practice problems (table names from `archive/sql/day0N.sql`). The `PG Ch` answers follow the PostgreSQL 16/17 behaviour.

## SQL|General|01.Q1
### Answer
```sql
SELECT d.dept_name,
       COUNT(e.emp_id)          AS headcount,
       ROUND(AVG(e.salary), 2)  AS avg_salary
FROM departments d
LEFT JOIN employees e ON e.dept_id = d.dept_id
GROUP BY d.dept_id, d.dept_name
ORDER BY headcount DESC, d.dept_name;
```
### Explanation
`COUNT(e.emp_id)` gives 0 for an empty department. `COUNT(*)` would count the NULL row the `LEFT JOIN` produces and give 1. `AVG` skips NULL salaries, so it averages only known values (and is NULL for an empty department).

## SQL|General|01.Q2
### Answer
```sql
WITH ranked AS (
  SELECT e.emp_id, e.name, e.dept_id, e.salary,
         RANK() OVER (PARTITION BY e.dept_id ORDER BY e.salary DESC) AS rnk
  FROM employees e
  WHERE e.dept_id IS NOT NULL AND e.salary IS NOT NULL
)
SELECT d.dept_name, r.emp_id, r.name, r.salary
FROM ranked r
JOIN departments d ON d.dept_id = r.dept_id
WHERE r.rnk = 1
ORDER BY d.dept_name, r.emp_id;
```
### Explanation
Use `RANK()`, not `ROW_NUMBER()`, so that **ties** are kept. Filtering out NULL salaries *before* ranking means a department where every salary is NULL simply disappears.

## SQL|General|02.Q1
### Answer
```sql
SELECT c.customer_id, c.name,
       COUNT(o.order_id)          AS order_count,
       COALESCE(SUM(o.amount), 0) AS total_spend
FROM customers c
LEFT JOIN orders o
       ON o.customer_id = c.customer_id
      AND o.status <> 'CANCELLED'
GROUP BY c.customer_id, c.name
ORDER BY total_spend DESC, c.customer_id;
```
### Explanation
Put the status filter in the **`ON`** clause. In `WHERE`, it would remove customers who only have cancelled orders, or none at all. `SUM` ignores NULL amounts, and `COALESCE` turns "nothing to sum" into 0.

## SQL|General|02.Q2
### Answer
```sql
WITH spend AS (
  SELECT c.customer_id, c.name, c.city, SUM(o.amount) AS total_spend
  FROM customers c
  JOIN orders o
    ON o.customer_id = c.customer_id AND o.status <> 'CANCELLED'
  WHERE c.city IS NOT NULL
  GROUP BY c.customer_id, c.name, c.city
  HAVING COALESCE(SUM(o.amount), 0) > 0
), ranked AS (
  SELECT s.*, RANK() OVER (PARTITION BY s.city ORDER BY s.total_spend DESC) AS rnk
  FROM spend s
)
SELECT city, customer_id, name, total_spend
FROM ranked
WHERE rnk = 1
ORDER BY city, customer_id;
```

## SQL|General|03.Q1
### Answer
```sql
WITH ranked AS (
  SELECT a.account_id, a.customer_id, a.branch_id, a.balance,
         RANK() OVER (PARTITION BY a.branch_id ORDER BY a.balance DESC) AS rnk
  FROM accounts a
  WHERE a.status = 'ACTIVE' AND a.balance IS NOT NULL
)
SELECT b.branch_id, b.branch_name, r.account_id, c.name, r.balance
FROM branches b
LEFT JOIN ranked r    ON r.branch_id = b.branch_id AND r.rnk = 1
LEFT JOIN customers c ON c.customer_id = r.customer_id
ORDER BY b.branch_id, r.account_id;
```
### Explanation
`rnk = 1` goes in the **`ON`** clause, so a branch with no qualifying account still appears **once**, with NULLs. In `WHERE`, that branch would be dropped.

## SQL|General|03.Q2
### Answer
```sql
SELECT c.customer_id, c.name,
       COUNT(t.txn_id) AS posted_count,
       COALESCE(SUM(CASE WHEN t.txn_type = 'CREDIT' THEN  t.amount
                         WHEN t.txn_type = 'DEBIT'  THEN -t.amount END), 0) AS net_flow
FROM customers c
LEFT JOIN accounts a     ON a.customer_id = c.customer_id
LEFT JOIN transactions t ON t.account_id  = a.account_id
                        AND t.status = 'POSTED'
GROUP BY c.customer_id, c.name
ORDER BY net_flow DESC, c.customer_id;
```
### Explanation
`COUNT(t.txn_id)` counts POSTED rows even when `amount` is NULL. A NULL amount makes the `CASE` NULL, and `SUM` skips it, so only known amounts move `net_flow`.

## SQL|General|04.Q1
### Answer
```sql
SELECT l.loan_id, c.name, l.loan_type, l.principal,
       COUNT(p.payment_id)                       AS success_count,
       COALESCE(SUM(p.amount), 0)                AS total_repaid,
       l.principal - COALESCE(SUM(p.amount), 0)  AS outstanding
FROM loans l
JOIN customers c          ON c.customer_id = l.customer_id
LEFT JOIN emi_payments p  ON p.loan_id = l.loan_id
                         AND p.status = 'SUCCESS'
WHERE l.status = 'ACTIVE'
GROUP BY l.loan_id, c.name, l.loan_type, l.principal
ORDER BY outstanding DESC, l.loan_id;
```
### Explanation
Payments with a NULL `loan_id` never match `p.loan_id = l.loan_id`, so they drop out by themselves. `COALESCE` inside the subtraction keeps `outstanding` from ever being NULL.

## SQL|General|04.Q2
### Answer
**With `NOT EXISTS`:**
```sql
SELECT c.customer_id, c.name, COALESCE(c.city, 'UNKNOWN') AS city
FROM customers c
WHERE EXISTS (SELECT 1 FROM loans l
              WHERE l.customer_id = c.customer_id AND l.status = 'ACTIVE')
  AND NOT EXISTS (
      SELECT 1
      FROM loans l
      JOIN emi_payments p ON p.loan_id = l.loan_id
      WHERE l.customer_id = c.customer_id
        AND l.status = 'ACTIVE'
        AND p.status = 'SUCCESS'
        AND p.paid_on >= DATE '2026-10-01'
        AND p.paid_on <  DATE '2026-11-01')
ORDER BY c.customer_id;
```
**With `NOT IN`** (safe, because `l.customer_id` is `NOT NULL`):
```sql
SELECT c.customer_id, c.name, COALESCE(c.city, 'UNKNOWN') AS city
FROM customers c
WHERE c.customer_id IN (SELECT customer_id FROM loans WHERE status = 'ACTIVE')
  AND c.customer_id NOT IN (
      SELECT l.customer_id
      FROM loans l JOIN emi_payments p ON p.loan_id = l.loan_id
      WHERE l.status = 'ACTIVE' AND p.status = 'SUCCESS'
        AND p.paid_on >= DATE '2026-10-01' AND p.paid_on < DATE '2026-11-01')
ORDER BY c.customer_id;
```
### Explanation
**Why the naive `NOT IN` differs:** written as `l.loan_id NOT IN (SELECT loan_id FROM emi_payments WHERE status = 'SUCCESS' AND …)`, the subquery also returns the **NULL `loan_id`** rows. `x NOT IN (…, NULL)` evaluates to UNKNOWN, never TRUE, so the query returns **no rows**. It also tests per loan instead of "no payment on *any* active loan". `NOT EXISTS` ignores NULLs correctly, and `NOT IN` needs `WHERE loan_id IS NOT NULL` in the subquery.

## SQL|PG Ch 1 — Setup & tools|Q1
### Answer
A **cluster** is one running server (one data directory, one port) that hosts many **databases**. Databases are isolated: one query cannot join tables from two databases (you would need `postgres_fdw`/`dblink`). A **schema** is a namespace *inside* a database (`bank.auth.users`), and you *can* join across schemas.

`public` is the schema every new database gets. Unqualified names are looked up through `search_path` (default `"$user", public`).

## SQL|PG Ch 1 — Setup & tools|Q2
### Answer
**B.** `\dt` lists tables. `\l` lists databases, `\du` lists roles, `\c dbname` connects to another database. `\d tablename` describes one table and `\?` lists every meta-command.

## SQL|PG Ch 1 — Setup & tools|Q3
### Answer
Everything that can own objects or hold privileges is a **role**. `CREATE USER app` is exactly `CREATE ROLE app LOGIN`: a role that may log in. A "group" is a role **without** `LOGIN` that other roles are made members of (`GRANT readonly TO app;`), so privileges granted to the group flow to its members.

## SQL|PG Ch 1 — Setup & tools|Q4
### Answer
A superuser **bypasses every permission check and row-level security**, can drop any database, and can even run OS commands (`COPY ... FROM PROGRAM`). One SQL injection or bad migration becomes a full compromise.

Use a dedicated **app role** with `LOGIN` and only the privileges it needs (`USAGE` on the schema, `SELECT/INSERT/UPDATE/DELETE` on its tables). Keep a separate **migration/owner role** for Flyway that owns the schema, and keep `postgres` for admins only.

## SQL|PG Ch 1 — Setup & tools|Q5
### Answer
`pg_hba.conf` (host-based authentication). Rules are read **top to bottom, first match wins**, e.g. `host bank app 10.0.0.0/8 scram-sha-256`.

After editing, **reload** the config: `SELECT pg_reload_conf();` (or `pg_ctl reload`). No restart is needed. By contrast, changing `listen_addresses` in `postgresql.conf` needs a full restart.

## SQL|PG Ch 2 — Data types|Q1
### Answer
`numeric` is **exact decimal** arithmetic. `double precision` is binary floating point, so `0.1 + 0.2` is `0.30000000000000004` and rounding errors creep into sums. `money` depends on the `lc_monetary` locale setting and has fixed precision, which makes it awkward to move between servers and drivers.

In Java, map `numeric` to `BigDecimal`.

## SQL|PG Ch 2 — Data types|Q2
### Answer
**B.** `timestamptz` stores no zone; it normalises the input to UTC and converts to the session `TimeZone` (e.g. `Asia/Kolkata`) on output. `timestamp` (without time zone) stores the wall-clock value as typed and never converts. For "when did this happen" columns use `timestamptz` (Java `Instant`/`OffsetDateTime`).

## SQL|PG Ch 2 — Data types|Q3
### Answer
`3`, `3.5000000000000000`, `3.5000000000000000`.

`7 / 2` is **integer division** (both sides are `integer`), so the fraction is dropped. As soon as one side is `numeric` (`2.0` is a numeric literal, or an explicit cast) the result is numeric. Typical bug: `SUM(successes) / COUNT(*)` giving 0.

## SQL|PG Ch 2 — Data types|Q4
### Answer
`text` and `varchar(n)` are stored the same way and perform the same; `varchar(n)` only adds a **length check**. `char(n)` pads with spaces to `n` and is almost never what you want.

Common practice: use `text`, and add a `CHECK (length(code) = 10)` (or `varchar(n)`) when there is a real business limit.

## SQL|PG Ch 2 — Data types|Q5
### Answer
`2026-04-30 00:00:00`, of type **`timestamp` (without time zone)**.

Adding a month keeps the day number if it can, and **clamps to the last day** of a shorter month (April has 30 days). Adding an `interval` to a `date` gives a `timestamp`; use `date + 30` (an integer) if you want a `date` and exactly 30 days.

## SQL|PG Ch 2 — Data types|Q6
### Answer
**bigint identity:** 8 bytes, fast, ordered inserts keep the B-tree compact, easy to read in logs.
**uuid:** 16 bytes, can be generated anywhere (app, offline, several services) without a round trip, and doesn't leak row counts in URLs.

**Catch:** random UUIDv4 (`gen_random_uuid()`) inserts land all over the index, causing more page splits and cache misses on big tables. Time-ordered **UUIDv7** avoids that (PostgreSQL 18 adds `uuidv7()`; on 16/17 generate v7 in the app).

## SQL|PG Ch 3 — Creating tables|Q1
### Answer
`serial` is legacy shorthand: it creates a separate sequence plus a `DEFAULT nextval(...)`, needs its own grants, and anyone can insert their own id and leave the sequence behind.

An **identity column** is SQL standard, its sequence is tied to the column, and `ALWAYS` **rejects manual ids** unless you write `OVERRIDING SYSTEM VALUE`, so the sequence and data can't silently drift. (`BY DEFAULT` allows manual values.)

## SQL|PG Ch 3 — Creating tables|Q2
### Answer
**B.** With `ALWAYS`, PostgreSQL raises *cannot insert a non-DEFAULT value into column "id"*. `INSERT ... OVERRIDING SYSTEM VALUE VALUES (5, 'x')` forces it, and then the sequence is **not** moved, so a later insert can collide with 5.

## SQL|PG Ch 3 — Creating tables|Q3
### Answer
**Fast.** Since PostgreSQL 11, a **non-volatile default** is stored once in the catalog and existing rows read it from there; no table rewrite happens (it still takes a brief `ACCESS EXCLUSIVE` lock).

It is slow (full rewrite) when the default is **volatile**, e.g. `DEFAULT clock_timestamp()` or `DEFAULT gen_random_uuid()`, because every row needs its own value. Changing a column's type usually rewrites too.

## SQL|PG Ch 3 — Creating tables|Q4
### Answer
Other objects depend on it, typically a **foreign key** in `orders` or a **view** that selects from it.

`CASCADE` drops those **dependent objects**: the view is dropped and the FK *constraint* on `orders` is dropped. It does **not** delete the rows in `orders`. It is still dangerous because it silently removes constraints and views; drop or change the dependents explicitly instead.

## SQL|PG Ch 3 — Creating tables|Q5
### Answer
The surrogate key is small, never changes, and makes foreign keys cheap. Natural keys can change (re-numbering, typos) and are often wider.

But you still need the business rule "no two accounts share a number" enforced by the **database**, so the natural key gets a `UNIQUE` constraint. You get stable joins *and* data integrity.

## SQL|PG Ch 4 — Constraints|Q1
### Answer
- **NOT NULL**: the column always has a value.
- **UNIQUE**: no two rows share the value (NULLs excepted, see the next question).
- **PRIMARY KEY**: `UNIQUE + NOT NULL`; one per table.
- **CHECK**: a boolean condition on the row, e.g. `CHECK (balance >= 0)`.
- **FOREIGN KEY**: the value must exist in the referenced table's PK/unique column.

(PostgreSQL also has **EXCLUDE** constraints, e.g. "no overlapping bookings".)

## SQL|PG Ch 4 — Constraints|Q2
### Answer
**B.** For `UNIQUE`, NULLs are distinct by default, so any number of NULL rows are allowed. If you want at most one NULL, PostgreSQL 15+ supports `UNIQUE NULLS NOT DISTINCT`; if you want none, add `NOT NULL`.

## SQL|PG Ch 4 — Constraints|Q3
### Answer
When the referenced row is deleted:
- **CASCADE**: delete the child rows too.
- **SET NULL**: set the FK column to NULL.
- **RESTRICT**: refuse, immediately.
- **NO ACTION** (default): refuse, but the check runs at the end of the statement (or at commit if the constraint is `DEFERRABLE`).

For transactions, use **RESTRICT/NO ACTION**: financial history must never vanish because someone deleted an account. Close accounts with a status column instead of deleting them.

## SQL|PG Ch 4 — Constraints|Q4
### Answer
PostgreSQL indexes the **referenced** side (the PK) automatically, but **not the referencing column**. On every delete (or key update) in `customers`, it must check `orders` for rows pointing at that customer, which is a **sequential scan** of `orders` while holding locks.

Fix: `CREATE INDEX ON orders (customer_id);` Index FK columns you delete or join through.

## SQL|PG Ch 4 — Constraints|Q5
### Answer
The first `UPDATE` locks the row and makes it 20. The second **waits** for that lock, then re-reads the committed row (20), computes -60, and the **CHECK fails**, so it gets an error instead of overdrawing.

The CHECK is enforced by the database on every write, which an `if (balance >= amount)` in Java (read, then write) cannot guarantee. A CHECK can only look at the current row, not other rows or tables.

## SQL|PG Ch 4 — Constraints|Q6
### Answer
Do it in two steps:
```sql
ALTER TABLE orders ADD CONSTRAINT orders_customer_fk
  FOREIGN KEY (customer_id) REFERENCES customers(id) NOT VALID;  -- quick, checks new rows only
ALTER TABLE orders VALIDATE CONSTRAINT orders_customer_fk;      -- scans old rows, weaker lock
```
`NOT VALID` makes the constraint apply to new writes immediately; `VALIDATE` checks existing rows with a lock that still allows reads and writes. The same trick works for `CHECK` constraints.

## SQL|PG Ch 5 — CRUD & RETURNING|Q1
### Answer
It returns columns of the rows an `INSERT`, `UPDATE` or `DELETE` (and `MERGE` in PostgreSQL 17) touched, **in the same statement**:
```sql
INSERT INTO accounts (owner) VALUES ('Asha') RETURNING id, created_at;
```
You get generated ids, defaults and new values without a second `SELECT` (one round trip, and no race between the write and the read).

## SQL|PG Ch 5 — CRUD & RETURNING|Q2
### Answer
One row: **`(1, 70)`**. Only account 1 matches `balance >= 60`. `RETURNING` shows the **new** values after the update. Account 2 is untouched, and the reported row count is 1.

## SQL|PG Ch 5 — CRUD & RETURNING|Q3
### Answer
**B.** `psql` runs in autocommit mode, so each statement commits immediately. Habit for production: type `BEGIN;` first, check the reported row count, then `COMMIT` or `ROLLBACK`. (`\set AUTOCOMMIT off` in `psql` makes this the default.)

## SQL|PG Ch 5 — CRUD & RETURNING|Q4
### Answer
- **Speed/space:** `TRUNCATE` drops the data files and frees space at once; `DELETE` marks every row dead (vacuum cleans up later).
- **Triggers/filters:** `DELETE` can have a `WHERE` and fires row triggers; `TRUNCATE` has no `WHERE` and fires only `TRUNCATE` triggers.
- **Locks/FKs:** `TRUNCATE` takes an `ACCESS EXCLUSIVE` lock and refuses if another table references it (unless `CASCADE`). It can `RESTART IDENTITY`.

Both are **transactional** in PostgreSQL, so both can be rolled back.

## SQL|PG Ch 5 — CRUD & RETURNING|Q5
### Answer
Slowest: **single autocommit inserts**, with one round trip *and* one commit (WAL flush) per row.
Faster: **multi-row/batched inserts in one transaction**, with fewer round trips and one commit.
Fastest: **`COPY`** (`COPY ... FROM STDIN`, or `CopyManager` in pgJDBC), a streaming bulk-load protocol with minimal per-row overhead.

## SQL|PG Ch 6 — Filtering & sorting|Q1
### Answer
`LIKE` is a pattern match: `%` = any number of characters, `_` = exactly one. It is **case-sensitive**, so `'Asha' LIKE 'a%'` is **false**. `ILIKE` (PostgreSQL-specific) ignores case, so `'Asha' ILIKE 'a%'` is true. To match a literal `%` or `_`, escape it: `LIKE '50\%%'`.

## SQL|PG Ch 6 — Filtering & sorting|Q2
### Answer
**B.** `AND` binds tighter than `OR`, so it reads `status = 'ACTIVE' OR (status = 'FROZEN' AND balance > 1000)`. For option A, write `status IN ('ACTIVE', 'FROZEN') AND balance > 1000`, or add parentheses.

## SQL|PG Ch 6 — Filtering & sorting|Q3
### Answer
`'2026-10-31'` means **midnight at the start** of 31 Oct, so everything later on 31 Oct is missed. `BETWEEN` is also inclusive on both ends, which double-counts midnight when you tile months.

Use a half-open range:
```sql
WHERE created_at >= '2026-10-01' AND created_at < '2026-11-01'
```
This also uses an index on `created_at`. Remember that the literals are read in the session time zone.

## SQL|PG Ch 6 — Filtering & sorting|Q4
### Answer
**No guaranteed order.** Without `ORDER BY`, PostgreSQL returns rows in whatever order the plan produces, which can change between runs or after a vacuum/update. `LIMIT` without `ORDER BY` gives "some 10 rows".

NULLs count as **larger than every value**: last in `ASC`, **first in `DESC`**. Override with `ORDER BY balance DESC NULLS LAST`.

## SQL|PG Ch 6 — Filtering & sorting|Q5
### Answer
`OFFSET` still has to **produce and throw away** 100,000 rows, so deep pages get slower and slower. Rows inserted meanwhile also shift pages, so users see duplicates or gaps.

**Keyset (seek) pagination** remembers the last row of the page:
```sql
SELECT * FROM tx
WHERE (created_at, id) < (:lastCreatedAt, :lastId)
ORDER BY created_at DESC, id DESC
LIMIT 20;
```
With an index on `(created_at, id)`, every page is equally fast. The `id` breaks ties.

## SQL|PG Ch 6 — Filtering & sorting|Q6
### Answer
You get 3 rows, and **which** of the tied accounts appears is arbitrary. Add a tie-breaker (`ORDER BY balance DESC, id`) for stable results, or include the ties:
```sql
SELECT * FROM accounts ORDER BY balance DESC FETCH FIRST 3 ROWS WITH TIES;
```
`WITH TIES` (PostgreSQL 13+) also returns every row equal to the last one.

## SQL|PG Ch 7 — NULL handling|Q1
### Answer
**NULL** (unknown), not true. SQL uses three-valued logic: TRUE, FALSE, UNKNOWN. Any comparison with NULL is unknown, and `WHERE` keeps only rows where the condition is **TRUE**.

Test for NULL with `IS NULL` / `IS NOT NULL`, and compare NULL-safely with `a IS NOT DISTINCT FROM b`.

## SQL|PG Ch 7 — NULL handling|Q2
### Answer
`3, 2, 4, 2.0000000000000000`.

`COUNT(*)` counts rows; `COUNT(x)` counts non-NULL values; `SUM` and `AVG` **skip NULLs**, so the average is 4 / 2 = 2, not 4 / 3. On an empty table, `SUM` and `AVG` return NULL while `COUNT` returns 0.

## SQL|PG Ch 7 — NULL handling|Q3
### Answer
**B.** `NULL <> 1` is unknown, so the NULL row is filtered out. To keep it, use `WHERE x IS DISTINCT FROM 1` (or `x <> 1 OR x IS NULL`).

## SQL|PG Ch 7 — NULL handling|Q4
### Answer
`COALESCE(a, b, ...)` returns the first non-NULL argument. `NULLIF(a, b)` returns NULL when `a = b`, otherwise `a`.
```sql
SELECT COALESCE(total / NULLIF(order_count, 0), 0) AS avg_amount FROM stats;
```
`NULLIF` turns a zero count into NULL, so the division gives NULL instead of *division by zero*, and `COALESCE` shows 0 instead of NULL.

## SQL|PG Ch 7 — NULL handling|Q5
### Answer
The `||` version returns **NULL**: concatenating anything with NULL yields NULL. `concat_ws(' ', ...)` returns **`'Asha'`**: `concat` and `concat_ws` skip NULL arguments, and `concat_ws` only puts the separator between non-NULL values.

## SQL|PG Ch 8 — Joins|Q1
### Answer
- **INNER**: only pairs of rows that match the `ON` condition.
- **LEFT**: every row from the left table, with the matching right rows, or NULLs when there is no match.
- **RIGHT**: the mirror image (every right row). Usually rewritten as a LEFT JOIN for readability.
- **FULL**: every row from both sides, matched where possible, NULL-padded otherwise.

## SQL|PG Ch 8 — Joins|Q2
### Answer
Four rows:

| name | id |
|---|---|
| Asha | 10 |
| Asha | 11 |
| Ravi | NULL |
| Meera | 12 |

Asha appears twice (one row per matching order); Ravi has no order, so the LEFT JOIN keeps him with NULL.

## SQL|PG Ch 8 — Joins|Q3
### Answer
**B.** For customers without orders, `o.status` is NULL, and `NULL = 'PAID'` is unknown, so `WHERE` removes them. To keep every customer and attach only paid orders, move the filter into the join: `LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'PAID'`.

## SQL|PG Ch 8 — Joins|Q4
### Answer
A **self join** with LEFT JOIN, so the CEO (NULL `manager_id`) stays:
```sql
SELECT e.name AS employee, m.name AS manager
FROM employees e
LEFT JOIN employees m ON m.id = e.manager_id
ORDER BY e.id;
```
The same table appears twice under two aliases.

## SQL|PG Ch 8 — Joins|Q5
### Answer
**36** (3 × 12): every combination. It's useful to build a complete grid, e.g. every branch × every month, which you then LEFT JOIN to real totals so empty months show 0.

You create one by accident with an old-style comma join and a forgotten condition (`FROM a, b` with no `WHERE a.id = b.a_id`), or an `ON` that's always true. Row counts explode.

## SQL|PG Ch 8 — Joins|Q6
### Answer
**Join fan-out:** the join produces one row per item, so the order's `amount` is repeated 3 times before `SUM` adds it up.

Fixes: don't join what you don't need; or aggregate the child table **first** and then join:
```sql
SELECT o.id, o.amount, i.item_count
FROM orders o
JOIN (SELECT order_id, COUNT(*) AS item_count FROM order_items GROUP BY order_id) i
  ON i.order_id = o.id;
```

## SQL|PG Ch 9 — Aggregation|Q1
### Answer
`WHERE` filters **rows before grouping** and can't use aggregates. `HAVING` filters **groups after** aggregation, e.g. `HAVING COUNT(*) > 5`. Put row conditions in `WHERE`: it's clearer, and it shrinks the work before grouping.

## SQL|PG Ch 9 — Aggregation|Q2
### Answer
One row: **`(1, 150)`**. Customer 2's sum is 30. Customer 3's sum is **NULL** (only NULL amounts), and `NULL > 40` is unknown, so it's filtered out too.

## SQL|PG Ch 9 — Aggregation|Q3
### Answer
**B.** Every selected column must be grouped, aggregated, or **functionally dependent** on a grouped primary key (grouping by `employees.id` would allow `name`). To get "who earns the most per department", use a window function or `DISTINCT ON` (see Ch 16).

## SQL|PG Ch 9 — Aggregation|Q4
### Answer
- `COUNT(*)` counts **rows**.
- `COUNT(col)` counts rows where `col` **is not NULL**.
- `COUNT(DISTINCT col)` counts **different non-NULL values**.

For rows with `col` = 1, 1, NULL you get 3, 2 and 1. After a LEFT JOIN, count a column from the right table (`COUNT(o.id)`) so a customer with no orders gets 0, not 1.

## SQL|PG Ch 9 — Aggregation|Q5
### Answer
```sql
SELECT customer_id,
       string_agg(account_number, ', ' ORDER BY account_number) AS accounts
FROM accounts
GROUP BY customer_id;
```
`string_agg` (or `array_agg` for an array) accepts an `ORDER BY` **inside** the call. Without it, the order inside the string is arbitrary.

## SQL|PG Ch 10 — Subqueries & EXISTS|Q1
### Answer
- **Scalar**: returns one value, used like a column: `(SELECT MAX(amount) FROM orders)`. It must return at most one row.
- **IN**: returns a list of values to test against: `WHERE id IN (SELECT customer_id FROM orders)`.
- **Correlated EXISTS**: refers to the outer row and asks "is there at least one matching row?": `WHERE EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)`. It can stop at the first match.

## SQL|PG Ch 10 — Subqueries & EXISTS|Q2
### Answer
**B.** `x NOT IN (1, 2, NULL)` means `x <> 1 AND x <> 2 AND x <> NULL`; the last part is unknown, so the condition is never true. Use `NOT EXISTS`, which isn't affected by NULLs, or filter `WHERE customer_id IS NOT NULL` inside the subquery.

## SQL|PG Ch 10 — Subqueries & EXISTS|Q3
### Answer
```sql
SELECT c.id, c.name
FROM customers c
WHERE NOT EXISTS (
  SELECT 1 FROM orders o WHERE o.customer_id = c.id
);
```
It's NULL-safe (unlike `NOT IN`), states the intent directly, and PostgreSQL plans it as an efficient **anti-join**. `LEFT JOIN ... WHERE o.id IS NULL` is the other correct pattern.

## SQL|PG Ch 10 — Subqueries & EXISTS|Q4
### Answer
Asha now owns **two accounts**, so the scalar subquery returns two rows. Pick what you mean:
- the biggest: `(SELECT MAX(balance) ... )`
- greater than all of them: `balance > ALL (SELECT balance ...)`
- greater than any of them: `balance > ANY (SELECT balance ...)`
- or make the subquery unique by filtering on the key (`WHERE id = ...`).

## SQL|PG Ch 10 — Subqueries & EXISTS|Q5
### Answer
No difference: `EXISTS` only checks whether a row exists, and the select list is ignored. `SELECT 1` is just a convention.

PostgreSQL usually turns both `IN (subquery)` and `EXISTS` into the same **semi-join** plan, so pick whichever reads better. The real difference is `NOT IN` vs `NOT EXISTS` with NULLs.

## SQL|PG Ch 11 — Set operations|Q1
### Answer
`UNION` removes duplicate rows (an extra sort or hash step); `UNION ALL` just appends the results and keeps duplicates. Default to **`UNION ALL`**: it's cheaper, and duplicates are often meaningful (two identical transactions). Use `UNION` only when you really want distinct rows.

## SQL|PG Ch 11 — Set operations|Q2
### Answer
- `UNION`: **1, 2, 3, 4**
- `UNION ALL`: **1, 2, 2, 3, 2, 4** (6 rows)
- `EXCEPT`: **1, 3** (distinct values of `a` not in `b`)
- `INTERSECT`: **2**

The order is not guaranteed without an `ORDER BY` at the end.

## SQL|PG Ch 11 — Set operations|Q3
### Answer
**B.** Column names come from the **first** query. `SELECT id, name ... UNION SELECT name, id ...` either fails on a type mismatch or silently mixes the columns up, so list them in the same order.

## SQL|PG Ch 11 — Set operations|Q4
### Answer
`a EXCEPT b` → **5** (duplicates removed; every 2 is gone).
`a EXCEPT ALL b` → **2, 5**: it removes one 2 for each 2 in `b`, so one 2 is left. `INTERSECT ALL` works the same way with counts.

## SQL|PG Ch 11 — Set operations|Q5
### Answer
Without parentheses, the `ORDER BY`/`LIMIT` belongs to the **whole** union (and PostgreSQL rejects an `ORDER BY` in the middle). Wrap each branch:
```sql
(SELECT id, amount, created_at FROM deposits ORDER BY created_at DESC LIMIT 5)
UNION ALL
(SELECT id, amount, created_at FROM withdrawals ORDER BY created_at DESC LIMIT 5)
ORDER BY created_at DESC;
```

## SQL|PG Ch 12 — CASE & conditional aggregation|Q1
### Answer
The `WHEN` branches are checked **top to bottom, and the first true one wins**; later branches are ignored. With no match and no `ELSE`, the result is **NULL**. All branches must return compatible types.

## SQL|PG Ch 12 — CASE & conditional aggregation|Q2
### Answer
**B.** 90 ≥ 50 is true, so the first branch wins, and the `DISTINCTION` branch can never be reached. Order the branches from most specific to least specific: `WHEN score >= 80 ... WHEN score >= 50 ...`.

## SQL|PG Ch 12 — CASE & conditional aggregation|Q3
### Answer
**`100, 50, 2`.** `FILTER` limits each aggregate to the matching rows. The credit `SUM` skips the NULL amount (100), the debit sum is 30 + 20, and `COUNT(*)` counts both credit rows, including the one whose amount is NULL.

## SQL|PG Ch 12 — CASE & conditional aggregation|Q4
### Answer
```sql
SELECT branch_id,
       COUNT(*) FILTER (WHERE status = 'ACTIVE') AS active,
       COUNT(*) FILTER (WHERE status = 'FROZEN') AS frozen,
       COUNT(*) FILTER (WHERE status = 'CLOSED') AS closed
FROM accounts
GROUP BY branch_id
ORDER BY branch_id;
```
The portable form is `SUM(CASE WHEN status = 'ACTIVE' THEN 1 ELSE 0 END)`. `FILTER` is PostgreSQL's cleaner syntax for it.

## SQL|PG Ch 12 — CASE & conditional aggregation|Q5
### Answer
Use a `CASE` in `ORDER BY`:
```sql
SELECT * FROM tickets
ORDER BY CASE priority WHEN 'URGENT' THEN 0 WHEN 'HIGH' THEN 1 ELSE 2 END,
         created_at DESC;
```
(An `enum` type or a lookup table with a sort column is the longer-term fix.)

## SQL|PG Ch 13 — String, date & math functions|Q1
### Answer
**`3, -3, 2.35, 2, 1, 2`.**

For `numeric` (these literals are numeric), `round` rounds half **away from zero**. `trunc` cuts toward zero, `%` is the remainder, and `ceil` rounds up. Note: for `double precision`, `round` rounds ties to the nearest even number, one more reason to keep money in `numeric`.

## SQL|PG Ch 13 — String, date & math functions|Q2
### Answer
**B.** `now()` (= `CURRENT_TIMESTAMP`) is frozen at the **start of the transaction**, so every row in one transaction gets the same timestamp. For the real wall-clock time at each call, use `clock_timestamp()`. `statement_timestamp()` is the start of the current statement.

## SQL|PG Ch 13 — String, date & math functions|Q3
### Answer
```sql
SELECT date_trunc('month', created_at) AS month, SUM(amount)
FROM tx
GROUP BY 1
ORDER BY 1;
```
For `timestamptz`, `date_trunc` cuts at midnight **in the session `TimeZone`**. A transaction at 00:30 IST on 1 Nov counts as November in `Asia/Kolkata` but October in UTC. Fix the zone explicitly: `date_trunc('month', created_at, 'Asia/Kolkata')` (PostgreSQL 12+) or `SET TIME ZONE`.

## SQL|PG Ch 13 — String, date & math functions|Q4
### Answer
**`4, 5, 'CAFÉ', 'b'`.** `length` counts characters; `octet_length` counts bytes (é is 2 bytes in UTF-8); `upper` handles accents; `split_part` returns the 2nd field. Keep this in mind when a `varchar(n)` limit or a byte-sized buffer disagrees with what users typed.

## SQL|PG Ch 13 — String, date & math functions|Q5
### Answer
- `age(...)` → **`26 years 6 mons 14 days`** (a symbolic interval: years and months first, then days).
- `AT TIME ZONE 'UTC'` on a `timestamptz` → **`2026-11-29 03:30:00`** as a plain `timestamp` (the UTC wall-clock time). On a plain `timestamp`, `AT TIME ZONE` does the reverse and gives a `timestamptz`.

## SQL|PG Ch 14 — CTEs & views|Q1
### Answer
A **common table expression** is a named subquery defined at the top of a statement:
```sql
WITH active AS (SELECT * FROM accounts WHERE status = 'ACTIVE')
SELECT branch_id, COUNT(*) FROM active GROUP BY branch_id;
```
It makes multi-step queries readable top to bottom, can be referenced several times, and is required for recursion (`WITH RECURSIVE`, Ch 17).

## SQL|PG Ch 14 — CTEs & views|Q2
### Answer
**B.** Before PostgreSQL 12, every CTE was an "optimisation fence" (always materialised). Since 12, a CTE referenced once (and without side effects) is inlined. Write `WITH x AS MATERIALIZED (...)` to force computing it once, or `NOT MATERIALIZED` to inline a CTE used several times.

## SQL|PG Ch 14 — CTEs & views|Q3
### Answer
- **View**: stores only the **query**. It's re-run every time you select from it, so it's always current. It's good for hiding joins or exposing a safe subset of columns.
- **Materialized view**: stores the **result**, which is only as fresh as the last `REFRESH MATERIALIZED VIEW` (Ch 25).
- **Table**: stores data you write yourself.

## SQL|PG Ch 14 — CTEs & views|Q4
### Answer
**No.** `*` is expanded into the column list **when the view is created**, so the new column is missing until you `CREATE OR REPLACE VIEW`. Dropping a column the view uses **fails** ("other objects depend on it"), unless you use `CASCADE`, which drops the view. List columns explicitly in views.

## SQL|PG Ch 14 — CTEs & views|Q5
### Answer
A **data-modifying CTE**:
```sql
WITH moved AS (
  DELETE FROM outbox
  WHERE processed_at IS NOT NULL
  RETURNING *
)
INSERT INTO outbox_archive
SELECT * FROM moved;
```
It's one statement, so it runs in one transaction: rows are never lost or copied twice.

## SQL|PG Ch 14 — CTEs & views|Q6
### Answer
Yes. A simple single-table view without aggregates or joins is **automatically updatable**, so inserts and updates go through to `accounts`.

But by default you could insert a `CLOSED` account through it, or update a row so it disappears from the view. `WITH CHECK OPTION` rejects any write that the view itself couldn't see.

## SQL|PG Ch 15 — Upsert (ON CONFLICT)|Q1
### Answer
It's an atomic **insert-or-update** (or insert-or-skip): `ON CONFLICT (cols) DO NOTHING` / `DO UPDATE SET ...`. It needs a **unique constraint or unique index** on the conflict columns to detect the conflict. Inside `DO UPDATE`, `EXCLUDED` is the row you *tried* to insert, and the table name refers to the existing row.

## SQL|PG Ch 15 — Upsert (ON CONFLICT)|Q2
### Answer
**`('a', 2)` and `('b', 1)`.** 'a' conflicts, so it's updated to 1 + 1; 'b' is new and inserted. `RETURNING` reports both, whether they were inserted or updated.

## SQL|PG Ch 15 — Upsert (ON CONFLICT)|Q3
### Answer
**B.** PostgreSQL refuses to update the same row twice in one statement because the result would depend on order. Deduplicate the input first (e.g. `SELECT DISTINCT ON (key) ...`, or aggregate).

## SQL|PG Ch 15 — Upsert (ON CONFLICT)|Q4
### Answer
It's **check-then-act**: two requests can both see "missing" and both insert, giving duplicates or a unique-violation error for one of them. `INSERT ... ON CONFLICT (email) DO NOTHING` makes the check and the insert **one atomic step**, with the unique index arbitrating between concurrent requests.

## SQL|PG Ch 15 — Upsert (ON CONFLICT)|Q5
### Answer
**No row**: `DO NOTHING` returns nothing for skipped rows. Follow it with a `SELECT id FROM payments WHERE idempotency_key = :key` (in the same transaction), or combine both in one CTE:
```sql
WITH ins AS (
  INSERT INTO payments (idempotency_key, amount) VALUES (:k, :amt)
  ON CONFLICT (idempotency_key) DO NOTHING
  RETURNING id
)
SELECT id FROM ins
UNION ALL
SELECT id FROM payments WHERE idempotency_key = :k
LIMIT 1;
```
One catch: if a *concurrent* transaction inserted the key a moment earlier, the `SELECT` (which uses the statement's snapshot) may not see it yet, so retry once when you get no row. The "no-op `DO UPDATE`" trick also returns a row, but it writes a new row version and takes a lock on every retry.

## SQL|PG Ch 16 — Window functions|Q1
### Answer
`GROUP BY` **collapses** each group into one row. A window function computes over a set of related rows but **keeps every row**, so you can show each transaction *and* its account's total, rank, or previous value side by side:
```sql
SELECT id, account_id, amount,
       SUM(amount) OVER (PARTITION BY account_id) AS account_total
FROM tx;
```

## SQL|PG Ch 16 — Window functions|Q2
### Answer
| name | ROW_NUMBER | RANK | DENSE_RANK |
|---|---|---|---|
| Asha | 1 | 1 | 1 |
| Ravi | 2 | 1 | 1 |
| Meera | 3 | 3 | 2 |
| Dev | 4 | 4 | 3 |

`ROW_NUMBER` always counts 1, 2, 3, ... (which of Asha and Ravi gets 1 is arbitrary unless you add a tie-breaker). `RANK` gives ties the same number and then **skips**. `DENSE_RANK` gives ties the same number and **doesn't skip**.

## SQL|PG Ch 16 — Window functions|Q3
### Answer
```sql
SELECT account_id, day, balance,
       balance - LAG(balance) OVER (PARTITION BY account_id ORDER BY day) AS change
FROM daily_balance;
```
`LAG` reads the previous row in the window (`LEAD` reads the next one). On each account's first day there is no previous row, so `change` is **NULL**. `LAG(balance, 1, 0)` would use 0 as the default instead.

## SQL|PG Ch 16 — Window functions|Q4
### Answer
With `ORDER BY`, the default frame is `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`, and `RANGE` includes all **peers** (rows with the same `created_at`). So both tied rows get the total that includes both.

Fix it with a unique tie-breaker and/or a `ROWS` frame:
```sql
SUM(amount) OVER (PARTITION BY account_id ORDER BY created_at, id
                  ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)
```

## SQL|PG Ch 16 — Window functions|Q5
### Answer
**B.** Logical order: `FROM` → `WHERE` → `GROUP BY` → `HAVING` → **window functions** → `SELECT` → `ORDER BY`/`LIMIT`. Wrap it:
```sql
SELECT * FROM (
  SELECT e.*, ROW_NUMBER() OVER (PARTITION BY dept_id ORDER BY salary DESC, id) AS rn
  FROM employees e
) t WHERE rn = 1;
```
For exactly one row per group, PostgreSQL also has `SELECT DISTINCT ON (dept_id) * FROM employees ORDER BY dept_id, salary DESC, id;`. Use `RANK` when ties must all be kept.

## SQL|PG Ch 17 — Recursive CTEs|Q1
### Answer
1. The **anchor** (non-recursive) query gives the starting rows.
2. `UNION ALL` (or `UNION`) the **recursive** query, which refers to the CTE itself and is run on the rows produced by the previous step.

It stops when the recursive step **returns no new rows**. If it always produces rows (for example, data with a cycle), it never stops.

## SQL|PG Ch 17 — Recursive CTEs|Q2
### Answer
**15**. The anchor gives 1, and each step adds 1 while `i < 5`: the rows are 1, 2, 3, 4, 5. At 5 the `WHERE` returns nothing, so recursion stops, and 1+2+3+4+5 = 15. (For plain number or date series, `generate_series(1, 5)` is simpler.)

## SQL|PG Ch 17 — Recursive CTEs|Q3
### Answer
```sql
WITH RECURSIVE team AS (
  SELECT id, name, manager_id, 1 AS depth
  FROM employees
  WHERE manager_id = 1                       -- anchor: direct reports
  UNION ALL
  SELECT e.id, e.name, e.manager_id, t.depth + 1
  FROM employees e
  JOIN team t ON e.manager_id = t.id         -- one level further down
)
SELECT * FROM team ORDER BY depth, id;
```

## SQL|PG Ch 17 — Recursive CTEs|Q4
### Answer
- Track the **path** and stop at a repeat: carry `ARRAY[id] AS path`, and add `WHERE NOT e.id = ANY(t.path)` in the recursive part.
- PostgreSQL 14+ has the **`CYCLE` clause**: `... ) CYCLE id SET is_cycle USING path` marks and stops cycles for you.

A **depth limit** (`WHERE t.depth < 20`) is a cheap extra safety net. `UNION` instead of `UNION ALL` only helps if the repeated rows are identical, and a `depth` column makes them differ.

## SQL|PG Ch 17 — Recursive CTEs|Q5
### Answer
Generate the calendar, then LEFT JOIN the real data onto it:
```sql
SELECT d::date AS day, COALESCE(SUM(t.amount), 0) AS total
FROM generate_series(DATE '2026-11-01', DATE '2026-11-30', INTERVAL '1 day') AS d
LEFT JOIN tx t
       ON t.created_at >= d AND t.created_at < d + INTERVAL '1 day'
GROUP BY d
ORDER BY d;
```
A recursive CTE could build the dates too, but `generate_series` is the idiomatic PostgreSQL way.

## SQL|PG Ch 18 — Indexes|Q1
### Answer
A **B-tree** keeps keys sorted, so it speeds up `=`, ranges (`<`, `BETWEEN`), `ORDER BY ... LIMIT`, prefix `LIKE 'abc%'` (with the right operator class or the C collation), and joins on the column.

The cost: **every `INSERT`/`UPDATE`/`DELETE` must maintain every index**, which adds more WAL and more disk and memory use, and updating an indexed column rules out cheap HOT updates. Index for real query patterns, and drop unused indexes (`pg_stat_user_indexes.idx_scan = 0`).

## SQL|PG Ch 18 — Indexes|Q2
### Answer
**C.** A composite B-tree is sorted by `customer_id` first, so it serves conditions on the **leading column(s)**. Filtering only on `created_at` would need a separate index on `created_at` (PostgreSQL 18 adds a "skip scan" that helps in some cases, but on 16/17 don't count on it). D is a perfect fit: equality on the first column, ordered by the second.

## SQL|PG Ch 18 — Indexes|Q3
### Answer
An index with a `WHERE` clause, so only some rows are indexed: it's smaller and cheaper to maintain.
- **Speed:** `CREATE INDEX ON orders (created_at) WHERE status = 'PENDING';` for a worker that only looks at pending orders.
- **Rule:** `CREATE UNIQUE INDEX ON cards (customer_id) WHERE status = 'ACTIVE';`, at most one *active* card per customer, while old cards are allowed.

The query's `WHERE` must imply the index's condition for the planner to use it.

## SQL|PG Ch 18 — Indexes|Q4
### Answer
**No.** The index stores `email` values, not `lower(email)`, so the planner can't use it for that expression. Create an **expression index**:
```sql
CREATE UNIQUE INDEX users_email_lower_uq ON users (lower(email));
```
The query must use the **same expression**. (The `citext` type is an alternative.)

## SQL|PG Ch 18 — Indexes|Q5
### Answer
1. **Low selectivity**: the query returns a large share of the table, so a sequential scan is cheaper.
2. **Small table**: a few pages are faster to read whole.
3. **The expression doesn't match**: a function or cast on the column (`date(created_at)`, `id::text`), or a type mismatch with the parameter.
4. **Leading wildcard**: `LIKE '%son'` can't use a B-tree (use `pg_trgm` with a GIN index); `LIKE 'abc%'` needs `text_pattern_ops` under a non-C collation.
5. **Stale or misleading statistics**: run `ANALYZE` (Ch 19, 26), or the column order in a composite index doesn't fit (Q2).

## SQL|PG Ch 18 — Indexes|Q6
### Answer
- **GIN** (inverted index: element → rows): many values per row. Use it for `jsonb` containment (`@>`), arrays (`&&`, `@>`), full-text search (`tsvector @@ tsquery`), and `pg_trgm` fuzzy/`%LIKE%` search.
- **GiST** (balanced tree of overlapping regions): ranges and geometry. Use it for "overlaps" queries on `tstzrange`/`daterange`, PostGIS, nearest-neighbour search, and **exclusion constraints**, e.g. no overlapping room bookings:
```sql
ALTER TABLE booking ADD EXCLUDE USING gist (room_id WITH =, during WITH &&);  -- needs btree_gist
```

## SQL|PG Ch 19 — EXPLAIN & ANALYZE|Q1
### Answer
`EXPLAIN` shows the **estimated** plan without running the query. `EXPLAIN ANALYZE` **actually executes it** and adds real times and row counts (add `BUFFERS` to see the pages read).

Because it executes, `EXPLAIN ANALYZE DELETE ...` really deletes. Wrap it: `BEGIN; EXPLAIN ANALYZE UPDATE ...; ROLLBACK;`

## SQL|PG Ch 19 — EXPLAIN & ANALYZE|Q2
### Answer
- `cost=0.00..1834.00`: the planner's estimated **startup cost .. total cost**, in arbitrary units (relative, not milliseconds).
- `rows=100000` (first part): the **estimated** rows this node outputs; `width=40`: the estimated bytes per row.
- `actual time=0.010..12.300`: real ms to the first row .. to the last row.
- `rows=100000` (actual): the real rows; `loops=1`: how many times the node ran. For loops > 1, multiply the time and rows by `loops`.

Big gaps between estimated and actual rows are the main thing to look for.

## SQL|PG Ch 19 — EXPLAIN & ANALYZE|Q3
### Answer
**B.** Bad row estimates lead to bad join choices: a nested loop is great for 1 row and terrible for 50,000. Refresh the statistics with `ANALYZE table`. If two columns are correlated (`city` and `pincode`), `CREATE STATISTICS ... (dependencies) ON city, pincode FROM t;` helps the planner estimate them together.

## SQL|PG Ch 19 — EXPLAIN & ANALYZE|Q4
### Answer
- **Nested loop**: a small outer side, plus an index on the inner join column. Great for few rows, and the only option for some non-equality joins.
- **Hash join**: builds a hash table of the smaller side, then probes with the larger. Good for big unsorted inputs joined on `=`; it needs `work_mem` for the hash table.
- **Merge join**: both inputs sorted on the join key (by an index or an explicit sort), then zipped together. Good for large inputs that are already ordered.

## SQL|PG Ch 19 — EXPLAIN & ANALYZE|Q5
### Answer
The sort didn't fit in **`work_mem`**, so PostgreSQL spilled to temporary files on disk, which is much slower than an in-memory `quicksort`.

Fixes: raise `work_mem` **for that session or query** (`SET work_mem = '256MB'`; be careful globally, since each sort or hash in each connection can use that much), or avoid the sort with an **index matching the `ORDER BY`** (plus a `LIMIT`), or sort fewer or narrower rows.

## SQL|PG Ch 20 — Transactions & ACID|Q1
### Answer
- **Atomicity**: all of a transaction's changes happen, or none do.
- **Consistency**: constraints hold before and after.
- **Isolation**: concurrent transactions don't see each other's half-done work (to the degree the isolation level promises, Ch 21).
- **Durability**: once `COMMIT` returns, the change survives a crash. PostgreSQL writes it to the **WAL (write-ahead log)** and flushes it to disk at commit, then replays the WAL after a crash.

## SQL|PG Ch 20 — Transactions & ACID|Q2
### Answer
**B.** After any error, PostgreSQL rejects further statements with *current transaction is aborted, commands ignored until end of transaction block*, and `COMMIT` replies `ROLLBACK`. If you need to recover from an error in the middle of a transaction, use a savepoint (next question).

## SQL|PG Ch 20 — Transactions & ACID|Q3
### Answer
**a and c.** `ROLLBACK TO SAVEPOINT` undoes only the work after the savepoint (the failed `b`) and clears the error state, so the transaction can continue. (JDBC: `connection.setSavepoint()` / `rollback(savepoint)`; Spring uses savepoints for `Propagation.NESTED`.)

## SQL|PG Ch 20 — Transactions & ACID|Q4
### Answer
**Yes.** You can `BEGIN; ALTER TABLE ...; CREATE INDEX ...; ROLLBACK;` and everything is undone, which is great for migrations (a half-applied migration rolls back cleanly). Not every database can do this; MySQL, for example, commits DDL implicitly.

Exceptions that refuse to run inside a transaction block: `CREATE INDEX CONCURRENTLY`, `CREATE DATABASE`/`DROP DATABASE`, and `VACUUM`.

## SQL|PG Ch 20 — Transactions & ACID|Q5
### Answer
An open transaction keeps its **locks**, so writers can queue up behind it. It also holds back the **xmin horizon**, so `VACUUM` can't remove dead rows anywhere, and tables and indexes bloat. The usual cause is app code that starts a transaction and then waits on something slow (HTTP call, user input) or forgets to commit.

Set `idle_in_transaction_session_timeout` (e.g. `'60s'`) to kill such sessions, and keep transactions short.

## SQL|PG Ch 21 — Isolation levels & MVCC|Q1
### Answer
**Multi-version concurrency control:** an `UPDATE` doesn't overwrite a row in place. It writes a **new row version** and marks the old one with the deleting transaction id (`xmin`/`xmax` system columns). Each statement or transaction reads from a **snapshot** and sees the versions that were committed when the snapshot was taken.

So a reader just reads the older version, with no lock needed. Writers only block other writers **on the same row**. The cost is dead row versions, which `VACUUM` cleans up (Ch 26).

## SQL|PG Ch 21 — Isolation levels & MVCC|Q2
### Answer
**A.** PostgreSQL implements three real levels: **READ COMMITTED** (default; each *statement* gets a new snapshot), **REPEATABLE READ** (one snapshot for the whole transaction), and **SERIALIZABLE** (snapshot plus conflict detection, "SSI"). Asking for READ UNCOMMITTED gives READ COMMITTED.

## SQL|PG Ch 21 — Isolation levels & MVCC|Q3
### Answer
- **READ COMMITTED: 50.** Each statement takes a fresh snapshot, so it sees T2's commit. This is a *non-repeatable read*.
- **REPEATABLE READ: 100.** The snapshot is fixed at T1's first statement, so T1 keeps seeing the old value until it ends.

## SQL|PG Ch 21 — Isolation levels & MVCC|Q4
### Answer
| Anomaly | Prevented from |
|---|---|
| Dirty read (seeing uncommitted data) | READ COMMITTED (never happens in PG) |
| Non-repeatable read (same row, new value) | REPEATABLE READ |
| Phantom read (new rows match a re-run query) | REPEATABLE READ (in PG; the SQL standard only requires SERIALIZABLE) |
| Write skew (two txns read overlapping data, write different rows) | SERIALIZABLE only |

## SQL|PG Ch 21 — Isolation levels & MVCC|Q5
### Answer
Under REPEATABLE READ, both read **count = 2** from their snapshots, each updates **a different row**, so there is no row conflict and **both commit**: nobody is on call. This is **write skew**.

Under **SERIALIZABLE**, PostgreSQL detects the dangerous read/write dependency and aborts one of them with `ERROR: could not serialize access ...` (SQLSTATE **40001**). The app must **retry** that transaction, and on retry it sees count = 1 and refuses. (The alternative is to lock the rows you read with `SELECT ... FOR UPDATE`.)

## SQL|PG Ch 22 — Locking|Q1
### Answer
It **locks the selected rows** as if you were about to update them. Other transactions trying to update, delete or `FOR UPDATE` those rows **wait**; plain `SELECT`s still read them (MVCC). The lock is held until the **end of the transaction** (`COMMIT`/`ROLLBACK`). There's no way to unlock early, so keep the transaction short.

## SQL|PG Ch 22 — Locking|Q2
### Answer
```sql
BEGIN;
SELECT id FROM jobs
WHERE status = 'READY'
ORDER BY id
LIMIT 10
FOR UPDATE SKIP LOCKED;
-- process, then UPDATE jobs SET status = 'DONE' WHERE id = ANY(:ids);
COMMIT;
```
`SKIP LOCKED` **skips rows another worker has locked** instead of waiting. (`NOWAIT` errors immediately instead.) This is the standard Postgres job-queue pattern.

## SQL|PG Ch 22 — Locking|Q3
### Answer
**B.** The victim gets `ERROR: deadlock detected` with details of both lock waits in the server log. The app should **retry** that transaction. To avoid deadlocks, lock rows in a **consistent order** (e.g. by id).

## SQL|PG Ch 22 — Locking|Q4
### Answer
`ALTER TABLE` needs an **`ACCESS EXCLUSIVE`** lock. A long-running query (or an `idle in transaction` session) already held a lock on `accounts`, so the `ALTER` waited, and **every later query queued behind the `ALTER`** in the lock queue, even simple `SELECT`s.

Protection: `SET lock_timeout = '3s';` before the DDL, so it gives up quickly and can be retried, plus kill or avoid long transactions while migrating.

## SQL|PG Ch 22 — Locking|Q5
### Answer
Add a `version` column and make it part of the `WHERE`:
```sql
UPDATE accounts
SET balance = :newBalance, version = version + 1
WHERE id = :id AND version = :versionYouRead;
```
If someone else updated the row in between, the version no longer matches and the update reports **0 rows**. The app treats that as a conflict: reload, re-check, retry, or return 409.

## SQL|PG Ch 22 — Locking|Q6
### Answer
A lock on an **arbitrary number you choose**, not on a row or table. PostgreSQL only enforces that two sessions can't hold the same key at once, and the meaning is up to your app.

Use it for "only one instance may do this at a time": a nightly interest job across 4 pods, or serialising work per customer: `SELECT pg_advisory_xact_lock(hashtext('interest-job'));`. The `_xact_` version is released automatically at transaction end; the session version must be unlocked explicitly (and is risky with connection pools).

## SQL|PG Ch 23 — JSONB|Q1
### Answer
`json` stores the **text exactly as given** (whitespace, key order, duplicate keys) and re-parses it on every access. `jsonb` stores a **parsed binary** form: slightly slower to write, but much faster to query, and it supports **GIN indexes** and operators such as `@>`. It drops whitespace, doesn't keep key order, and keeps only the last of duplicate keys. Use **`jsonb`** unless you must keep the original text byte for byte.

## SQL|PG Ch 23 — JSONB|Q2
### Answer
`->` returns **jsonb**, `->>` returns **text**, and array indexes start at **0**:
- `-> 'a' -> 'b' ->> 1` → `'20'` (text)
- `#>> '{a,b,0}'` (follow a path, return text) → `'10'`

Cast the text when you need a number: `(data ->> 'amount')::numeric`.

## SQL|PG Ch 23 — JSONB|Q3
### Answer
**B.** `data @> '{"status": "PAID"}'` is true when `data` contains that key and value. A GIN index (`CREATE INDEX ON orders USING gin (data jsonb_path_ops);`) makes it fast. `?` tests whether a key exists (also GIN-indexable with the default `jsonb_ops`), `->>` extracts text, and `#-` deletes a path.

## SQL|PG Ch 23 — JSONB|Q4
### Answer
- **Constraints:** no `NOT NULL`, `UNIQUE`, `CHECK` or **foreign keys** on individual fields (without awkward expression indexes or triggers).
- **Types:** everything is text, number or boolean inside JSON, so dates and money need casting and validating everywhere.
- **Planner statistics** on the fields, so estimates for `data->>'kyc_status' = ...` are poor.
- **Readable, cheap updates:** each update rewrites the whole document.

Keep core, queried fields as real columns, and use `jsonb` for genuinely variable extras (metadata, provider payloads).

## SQL|PG Ch 23 — JSONB|Q5
### Answer
For equality on one extracted field, use a **B-tree expression index**: `CREATE INDEX ON orders ((data ->> 'status'));`. (A GIN index helps `@>` queries, not `->> =`.)

To update one nested key:
```sql
UPDATE customers
SET data = jsonb_set(data, '{address,city}', '"Pune"')
WHERE id = 7;
```
The new value must be JSON, hence the quotes inside the string. `data || '{"x": 1}'` merges top-level keys only (a shallow merge).

## SQL|PG Ch 24 — Functions, procedures & triggers|Q1
### Answer
- **Function** (`CREATE FUNCTION`): returns a value or a set of rows, is called inside SQL (`SELECT f(x)`), and always runs inside the **caller's transaction**, so it can't commit.
- **Procedure** (`CREATE PROCEDURE`, run with `CALL p()`): returns nothing in the normal way (it can have `OUT`/`INOUT` parameters), and **can `COMMIT`/`ROLLBACK` inside** when called outside an explicit transaction block. This is useful for batch jobs that commit every N rows.

## SQL|PG Ch 24 — Functions, procedures & triggers|Q2
### Answer
```sql
CREATE FUNCTION set_updated_at() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END $$;

CREATE TRIGGER accounts_updated_at
BEFORE UPDATE ON accounts
FOR EACH ROW EXECUTE FUNCTION set_updated_at();
```
A **BEFORE ROW** trigger can change `NEW` before it's written, and must return the row to write.

## SQL|PG Ch 24 — Functions, procedures & triggers|Q3
### Answer
**B.** In a BEFORE ROW trigger, returning NULL **cancels the operation for that row** with no error, and the reported row count is lower. That's useful for deliberate filtering, and a nasty bug when you just forgot `RETURN NEW;`. To reject a row loudly, use `RAISE EXCEPTION`.

## SQL|PG Ch 24 — Functions, procedures & triggers|Q4
### Answer
- **IMMUTABLE**: same inputs → same result forever; it doesn't read tables or settings (e.g. `lower(text)`).
- **STABLE**: same result within one statement; it may read tables or settings (e.g. `now()`, lookups).
- **VOLATILE** (default): may change on every call or have side effects (e.g. `random()`, inserts).

Only IMMUTABLE functions can be used in **expression indexes** and generated columns. If you mark a function IMMUTABLE that actually depends on a table or the time zone, the index stores values that later become wrong, and queries return wrong rows. The planner may also pre-compute it at the wrong time.

## SQL|PG Ch 24 — Functions, procedures & triggers|Q5
### Answer
**Good use:** an audit trail (copy the old and new row into `audit_log`), or keeping a denormalised column such as `updated_at` correct whatever the writer.

**Downsides:**
1. **Hidden side effects**: Java developers reading the service don't see it, which surprises people and causes double application.
2. **Hard to test, version and debug** compared with app code.
3. **Performance**: row triggers fire for every row in bulk updates, and chained triggers can cascade.

(Also, ordering between several triggers is by name.)

## SQL|PG Ch 25 — Materialized views & partitioning|Q1
### Answer
A view whose **result is stored** like a table, so it's fast to read but stale until refreshed: `REFRESH MATERIALIZED VIEW daily_totals;`. It's good for expensive reports (daily totals per branch) where minutes-old data is fine.

`REFRESH MATERIALIZED VIEW CONCURRENTLY` lets readers keep querying the old data during the refresh, but it needs a **`UNIQUE` index** on the materialized view and is slower. Schedule refreshes (cron, `pg_cron`, or the app).

## SQL|PG Ch 25 — Materialized views & partitioning|Q2
### Answer
**B.** A plain refresh replaces the contents under an exclusive lock, so every `SELECT` on the view blocks for the duration. Use `CONCURRENTLY` (with a unique index) for views that are read during refreshes.

## SQL|PG Ch 25 — Materialized views & partitioning|Q3
### Answer
Declarative **range partitioning** by month:
```sql
CREATE TABLE transactions (
  id bigint GENERATED ALWAYS AS IDENTITY,
  account_id bigint NOT NULL,
  amount numeric(19,2) NOT NULL,
  created_at timestamptz NOT NULL,
  PRIMARY KEY (id, created_at)
) PARTITION BY RANGE (created_at);

CREATE TABLE transactions_2026_11 PARTITION OF transactions
  FOR VALUES FROM ('2026-11-01') TO ('2026-12-01');
```
**Benefits:** **partition pruning** (a query for November reads only that partition), and **instant retention** (`DROP TABLE` or `DETACH PARTITION` on an old month instead of a huge `DELETE` that causes bloat). Each partition's indexes are smaller, too.

## SQL|PG Ch 25 — Materialized views & partitioning|Q4
### Answer
PostgreSQL enforces uniqueness **per partition**. A unique or primary key on a partitioned table must therefore **include all the partition key columns**, or it couldn't guarantee uniqueness across partitions. The usual fix is `PRIMARY KEY (id, created_at)`; `id` still comes from one identity sequence, so it stays unique in practice.

## SQL|PG Ch 25 — Materialized views & partitioning|Q5
### Answer
1. **Queries that don't filter on the partition key** (e.g. `WHERE account_id = 7` on a table partitioned by month) must scan **every** partition, which is slower than one well-indexed table.
2. **Too many or too small partitions** (thousands of daily partitions, or a table of a few GB) add planning overhead and lock-management cost for every query, without a benefit.

Partition for data lifecycle and pruning on big tables, not as a default.

## SQL|PG Ch 26 — Performance & maintenance|Q1
### Answer
Because of MVCC (Ch 21), updates and deletes leave **dead row versions** behind. `VACUUM`:
1. Marks the space of dead rows **reusable** for future writes, and cleans up index entries.
2. Updates the **visibility map**, which makes index-only scans possible and future vacuums cheaper.
3. **Freezes** old transaction ids, preventing **transaction-id wraparound** (which would eventually force a shutdown).

**Autovacuum** does this automatically. Tune it for big, busy tables rather than turning it off.

## SQL|PG Ch 26 — Performance & maintenance|Q2
### Answer
**B.** Plain `VACUUM` runs alongside normal traffic and only truncates empty pages at the very end of the file. `VACUUM FULL` rewrites the table compactly but holds an **`ACCESS EXCLUSIVE`** lock for the whole time, which is downtime on a busy table. `pg_repack` rebuilds it online. The real fix is preventing the bloat: avoid long transactions, and tune autovacuum.

## SQL|PG Ch 26 — Performance & maintenance|Q3
### Answer
`ANALYZE` samples the table and stores **statistics** (most common values, histograms, NULL fraction, distinct counts) that the **planner** uses to estimate row counts and choose plans (Ch 19).

Autovacuum runs auto-analyze after enough rows change, but run it yourself right after a **bulk load**, a big delete or a restore, or after creating an expression index or extended statistics. Otherwise the next queries are planned with stale numbers.

## SQL|PG Ch 26 — Performance & maintenance|Q4
### Answer
Each PostgreSQL connection is a **separate server process** (several MB of memory, plus setup cost), so connections are expensive.

- **HikariCP** (inside each Java app): keeps a small pool of open connections and lends them to threads.
- **PgBouncer** (a proxy in front of Postgres): multiplexes many client connections onto few server connections. In **transaction pooling** mode, a server connection is reused as soon as a transaction ends.

You use both when **many app instances** (pods), each with its own Hikari pool, would add up to more connections than Postgres handles well. Caveat: in transaction mode, session state such as `SET`, session advisory locks, `LISTEN` and (before PgBouncer 1.21) prepared statements doesn't carry over between transactions.

## SQL|PG Ch 26 — Performance & maintenance|Q5
### Answer
Up to **500** connections could be requested, so you get `FATAL: sorry, too many clients already` at peak. Even below the limit, hundreds of active connections fight over CPU and locks, so throughput drops.

Better: **small pools** (often 10 or fewer per pod; a classic starting point is about `2 × CPU cores` of the database server **in total**), measure, and add PgBouncer if you need many pods. A request waiting a few ms for a pooled connection beats 500 connections thrashing.

## SQL|PG Ch 26 — Performance & maintenance|Q6
### Answer
- **`pg_stat_statements`** extension: aggregates every normalised query with calls, total and mean time, and rows. Sort by `total_exec_time` to find what costs the most overall.
- **`log_min_duration_statement = '500ms'`**: logs every query slower than the threshold.
- **`auto_explain`**: logs the plan of slow queries automatically.
- **`pg_stat_activity`**: shows what's running right now, including `wait_event` and `state`.

## SQL|PG Ch 27 — Security & row-level security|Q1
### Answer
```sql
GRANT USAGE ON SCHEMA bank TO bank_app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA bank TO bank_app;
GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA bank TO bank_app;  -- for serial columns
```
Don't grant `CREATE` on the schema or table ownership. The tables are owned by a separate migration role (Ch 1). Revoke what isn't needed, e.g. `DELETE` on `audit_log`.

## SQL|PG Ch 27 — Security & row-level security|Q2
### Answer
**B.** Before 15, `PUBLIC` (every role) could create objects in `public`, which was a security risk. Since 15, only the database owner (via the `pg_database_owner` role) can, unless you `GRANT CREATE ON SCHEMA public TO ...`.

## SQL|PG Ch 27 — Security & row-level security|Q3
### Answer
`GRANT ... ON ALL TABLES` only covers tables that **exist at that moment**. For future tables, set **default privileges** for the role that will create them:
```sql
ALTER DEFAULT PRIVILEGES FOR ROLE bank_owner IN SCHEMA bank
  GRANT SELECT ON TABLES TO reporting;
```
It applies to objects created later **by `bank_owner`** (the migration role). Re-run the `GRANT ... ON ALL TABLES` once for the tables that already exist.

## SQL|PG Ch 27 — Security & row-level security|Q4
### Answer
RLS adds a hidden `WHERE` filter, enforced by the database, to every query on a table:
```sql
ALTER TABLE accounts ENABLE ROW LEVEL SECURITY;
CREATE POLICY tenant_isolation ON accounts
  USING (tenant_id = current_setting('app.tenant_id')::bigint);
-- the app runs per transaction: SET LOCAL app.tenant_id = '42';
```
**Superusers**, roles with **`BYPASSRLS`**, and the **table owner** bypass it, unless you add `ALTER TABLE accounts FORCE ROW LEVEL SECURITY;` (which makes it apply to the owner too). One more reason not to run the app as the owner.

## SQL|PG Ch 27 — Security & row-level security|Q5
### Answer
It's **SQL injection** inside the database: `who` = `x' OR '1'='1` changes the query, and `tbl` could be anything. Quote identifiers with `format('%I')` and pass values as **parameters**:
```sql
EXECUTE format('SELECT count(*) FROM %I WHERE owner = $1', tbl)
  INTO n
  USING who;
```
`%I` quotes an identifier, `%L` quotes a literal, and `USING` passes values that are never parsed as SQL. (The Java-side rule is the same: bind parameters, never concatenate.)

## SQL|PG Ch 28 — Flyway migrations|Q1
### Answer
It keeps a table, **`flyway_schema_history`**, with one row per applied migration: version, description, script name, **checksum**, who ran it, when, and whether it succeeded.

On `migrate`, Flyway first **validates**: every applied versioned migration must still exist with the **same checksum**. Then it runs the pending versions **in order**, each recorded as it succeeds.

## SQL|PG Ch 28 — Flyway migrations|Q2
### Answer
**B.** The checksum covers the whole script text, comments included. Applied migrations are **immutable history**. `repair` rewrites the stored checksums to match the files, so use it deliberately, never to hide a real schema change.

## SQL|PG Ch 28 — Flyway migrations|Q3
### Answer
**Roll forward:** write a new migration (`V8__revert_x.sql`) that fixes or reverses the change; undo scripts are rarely trustworthy anyway once data has changed. Make changes **backward compatible** so the previous app version still works (**expand/contract**):
1. **Expand**: add the new column or table (nullable), and deploy code that writes both.
2. Backfill, then switch reads to the new structure.
3. **Contract**: drop the old column in a later release.

Then rolling back the *app* never requires rolling back the *schema*. Take a backup or snapshot before risky migrations.

## SQL|PG Ch 28 — Flyway migrations|Q4
### Answer
Flyway wraps each migration in a **transaction** (PostgreSQL DDL is transactional, Ch 20), but `CREATE INDEX CONCURRENTLY` refuses to run inside one.

Put it in its **own migration** (nothing else in the file), and mark that migration as non-transactional. Flyway's PostgreSQL support recognises this statement and runs that script outside a transaction (it refuses to mix it with transactional statements in one script unless `mixed` is enabled); you can also be explicit with a script config file (e.g. `V9__idx.sql.conf` with `executeInTransaction=false`). If it fails halfway, it can leave an **INVALID** index: drop it and re-run.

## SQL|PG Ch 28 — Flyway migrations|Q5
### Answer
Scripts **without a version**. They run **after** the versioned migrations, and **re-run whenever their checksum changes**. They suit objects you redefine as a whole: views, functions, triggers (`CREATE OR REPLACE VIEW ...`). Edit the file, and Flyway applies the new definition on the next migrate. Don't use them for tables or data changes.

## SQL|PG Ch 29 — JPA/Hibernate with PostgreSQL|Q1
### Answer
With **IDENTITY**, the id only exists after the row is inserted, so Hibernate must run each `INSERT` immediately to learn the id, and **JDBC insert batching is disabled** for that entity.

With **SEQUENCE** (and a pooled optimizer with `allocationSize`, e.g. 50), Hibernate fetches a block of ids with one `nextval`, assigns them in memory, and can **batch** the inserts. For high-volume inserts on Postgres, prefer `SEQUENCE`.

## SQL|PG Ch 29 — JPA/Hibernate with PostgreSQL|Q2
### Answer
**B.** The pooled optimizer turns one `nextval` value into a range of 50 ids. If the database sequence only moves by 1, the next `nextval` (from another pod, or after a restart) gives a range that **overlaps** the previous one. Keep them equal: `CREATE SEQUENCE acc_seq INCREMENT BY 50;` with `allocationSize = 50`. Schema validation (`ddl-auto=validate`) helps catch mismatches.

## SQL|PG Ch 29 — JPA/Hibernate with PostgreSQL|Q3
### Answer
```properties
spring.jpa.properties.hibernate.jdbc.batch_size=50
spring.jpa.properties.hibernate.order_inserts=true
spring.jpa.properties.hibernate.order_updates=true
spring.datasource.url=jdbc:postgresql://db/bank?reWriteBatchedInserts=true
```
`batch_size` groups statements, the `order_*` settings group them by table so batches aren't broken up, and pgJDBC's `reWriteBatchedInserts` turns a batch into multi-row `INSERT`s. You also need a non-IDENTITY id (Q1).

Verify with `hibernate.generate_statistics=true` (it reports JDBC batches executed) or with `pg_stat_statements`/datasource-proxy logs showing fewer, larger inserts.

## SQL|PG Ch 29 — JPA/Hibernate with PostgreSQL|Q4
### Answer
Fetch-joining a **collection** multiplies rows (one per account), so the database `LIMIT` can't count customers. Hibernate therefore loads **all matching rows** and pages them in Java memory. It's slow and memory-hungry, and in Hibernate 6 can be configured to fail instead (`hibernate.query.fail_on_pagination_over_collection_fetch=true`).

Fix: page **ids first** (`SELECT c.id ... ORDER BY ... LIMIT`), then fetch those customers with their accounts in a second query (`WHERE c.id IN :ids` with `JOIN FETCH`). Or page without the fetch join and load the collections in batches.

## SQL|PG Ch 29 — JPA/Hibernate with PostgreSQL|Q5
### Answer
Defaults: **`@ManyToOne` / `@OneToOne` are EAGER**, while **`@OneToMany` / `@ManyToMany` are LAZY**. Eager to-one associations load extra rows (and extra queries) everywhere, so teams set `@ManyToOne(fetch = FetchType.LAZY)` and fetch explicitly per use case.

`open-in-view` (default **true** in Spring Boot, with a startup warning) keeps the persistence context and a connection open through the whole web request, so lazy loading "works" during JSON serialisation. That hides N+1 queries and holds database connections longer. Many teams set it to `false` and fetch what each endpoint needs inside the service.

## SQL|PG Ch 30 — @Transactional, isolation & the transfer race|Q1
### Answer
Both transactions read balance **100**, both pass the check, and both write: the account is **overdrawn**, or one debit is lost (a **lost update**). `@Transactional` alone doesn't serialise them; READ COMMITTED lets both read the same committed value.

Fixes:
1. **Atomic conditional update**: `UPDATE accounts SET balance = balance - :amt WHERE id = :id AND balance >= :amt`, then check that the update count is 1.
2. **Pessimistic lock**: read with `SELECT ... FOR UPDATE` (`@Lock(LockModeType.PESSIMISTIC_WRITE)`), so the second transfer waits for the first, then sees the new balance. Lock both accounts in id order.
3. **Stronger isolation**: REPEATABLE READ or SERIALIZABLE, plus **retry** on SQLSTATE 40001 (next questions).

A `CHECK (balance >= 0)` constraint is a good last line of defence.

## SQL|PG Ch 30 — @Transactional, isolation & the transfer race|Q2
### Answer
**B.** At REPEATABLE READ, PostgreSQL won't let a transaction update a row that changed after its snapshot was taken. If the first transaction rolls back instead, the second proceeds. This differs from MySQL/InnoDB, where REPEATABLE READ updates use the latest committed row. So code moved between databases behaves differently.

## SQL|PG Ch 30 — @Transactional, isolation & the transfer race|Q3
### Answer
After the error, the current transaction is **aborted** (Ch 20): every further statement fails until rollback, and its snapshot is stale anyway. A retry has to **start a new transaction** and re-read the data.

Put the retry **outside** the transactional proxy, e.g. Spring Retry's `@Retryable(retryFor = ConcurrencyFailureException.class, ...)` on a caller, or a small loop around the service call. Spring translates 40001 (and the deadlock code 40P01) into a subclass of `ConcurrencyFailureException`; the exact subclass depends on the Spring/Hibernate version, so catch the parent. Limit the attempts, add backoff with jitter, and make sure the operation is **idempotent**, so a retry after an unclear commit can't double-transfer.

## SQL|PG Ch 30 — @Transactional, isolation & the transfer race|Q4
### Answer
- **Spring/JDBC:** sets the connection read-only, and pgJDBC then starts the transaction `READ ONLY`, so **any write fails** with *cannot execute UPDATE in a read-only transaction*.
- **Hibernate:** sets the flush mode to manual, so there is **no dirty checking or flush** at commit, which saves CPU and memory for big reads.

It doesn't route queries to a replica by itself (that needs a routing `DataSource`), and it's not a lock or isolation setting.

## SQL|PG Ch 30 — @Transactional, isolation & the transfer race|Q5
### Answer
The transaction keeps a **database connection** and the **row lock** for the whole HTTP call. Other transfers on that account queue up behind the lock, and with a few slow calls the **Hikari pool is exhausted**, so unrelated requests stall too. If the API times out after charging, the database rolls back, and the two systems disagree.

Keep transactions **short and database-only**: commit a `PENDING` record, call the API outside the transaction, then record the result in a second short transaction (or use an outbox and idempotency keys).

## SQL|PG Ch 31 — Testcontainers|Q1
### Answer
H2 isn't PostgreSQL: even in "PostgreSQL mode" it differs on `ON CONFLICT`, `jsonb`, partial and expression indexes, `RETURNING`, window frames, locking and isolation behaviour, error codes, and Flyway scripts using Postgres syntax. Tests can pass on H2 and fail in production, or not run at all.

**Testcontainers** starts the **real engine and version** in Docker, so your Flyway migrations and native queries are tested exactly as they'll run.

## SQL|PG Ch 31 — Testcontainers|Q2
### Answer
It tells Spring Boot to **create the datasource connection details from the container** (JDBC URL, username, password) automatically, so you don't need the older `@DynamicPropertySource` method that copies `pg.getJdbcUrl()` and so on into properties. Flyway then runs against that container on startup, and tests use a real, migrated schema.

## SQL|PG Ch 31 — Testcontainers|Q3
### Answer
**B.** Instance fields are started and stopped **per test method**. `static` gives one container **per test class**. To share one container across the **whole suite**, use the singleton pattern (a base class with a static container started once) or Spring Boot's `@ImportTestcontainers`/test configuration. Spring's test context caching then reuses the same `ApplicationContext`.

## SQL|PG Ch 31 — Testcontainers|Q4
### Answer
With `@Transactional` on the test, the test method runs inside **one transaction that is rolled back** at the end. Work done by the threads you start doesn't join it, but the data you set up in the test thread is **never committed**, so other threads may not even see it. Constraint checks deferred to commit, and real lock and commit behaviour, **never happen** as they would in production.

For concurrency tests: **don't** use a test transaction. Commit the setup, run the threads (each calling the real `@Transactional` service), use a `CountDownLatch` to start them together, assert the final committed state, and clean up by truncating tables.

## SQL|PG Ch 31 — Testcontainers|Q5
### Answer
Pin the **same major (ideally minor) version as production**, e.g. `postgres:16.4-alpine`. `latest` silently moves to a new major version, so tests can start failing (or passing) for reasons unrelated to your change, and behaviour (planner, defaults, privileges such as PG15's `public` change, Ch 27) differs from production. Upgrade the test image deliberately, together with the production upgrade.

## SQL|PG Ch 32 — Backup, restore & replication|Q1
### Answer
- **Logical (`pg_dump`)**: exports the SQL definitions and data of **one database**, from a consistent snapshot, without blocking normal reads and writes. It's portable across versions and can restore single tables, but it's slow to restore for big databases, and you can only restore to the moment of the dump. `pg_dumpall` adds roles and other cluster-wide objects.
- **Physical**: copies the **whole cluster's data files**. Together with **archived WAL**, it allows **point-in-time recovery** (next questions). It's fast for large databases but tied to the same major version.

Production usually runs physical backups with PITR, plus occasional logical dumps. And a backup you've never test-restored isn't a backup.

## SQL|PG Ch 32 — Backup, restore & replication|Q2
### Answer
**B.** `-Fc` is the **custom (compressed) archive format**, which only `pg_restore` reads. A plain-text dump (the default, `-Fp`) is restored with `psql -f`. The directory format (`-Fd`) also allows parallel *dumps* with `-j`.

## SQL|PG Ch 32 — Backup, restore & replication|Q3
### Answer
**Point-in-time recovery:** restore the last base backup onto a (new) server, configure `restore_command` to fetch the archived WAL, and set the target just before the mistake, e.g. `recovery_target_time = '2026-11-29 14:04:00+05:30'`. Create `recovery.signal` and start the server. PostgreSQL replays the WAL up to that moment and stops.

Then copy the lost rows back into production, or promote the recovered server. Logical dumps alone could only get you back to last night.

## SQL|PG Ch 32 — Backup, restore & replication|Q4
### Answer
The primary **streams its WAL** to one or more standbys, which replay it and can serve **read-only queries** (hot standby). It's used for failover and to offload reads.

- **Asynchronous** (default): the primary commits without waiting for the standby, so on failover, the last moments of commits can be **lost**.
- **Synchronous** (`synchronous_standby_names`): a commit waits until a standby confirms, so no loss, but every commit is slower and blocks if the standby is down.

Bug: **replication lag**. A user updates their profile (on the primary), and the next page reads from a replica that hasn't replayed it yet, so they see old data. Read your own writes from the primary, or route reads by freshness.

## SQL|PG Ch 32 — Backup, restore & replication|Q5
### Answer
Logical replication sends **row changes per table** (inserts, updates and deletes, decoded from WAL) to a subscriber that's a normal, writable database, possibly a **different major version**. Streaming replication copies the whole cluster byte for byte, and its replica is read-only.

Use logical replication for **near-zero-downtime major-version upgrades**, replicating a few tables to a reporting database, or consolidating databases. Limits: **DDL and sequence values are not replicated**, so apply schema changes on both sides yourself, and tables need a primary key (or replica identity) for updates and deletes.

## SQL|Concept checks — PG Ch 1 · Setup & tools|C1
### Answer
**B.** `\d name` describes one table: its columns, types, defaults and indexes.

## SQL|Concept checks — PG Ch 1 · Setup & tools|C2
### Answer
**B.** PostgreSQL listens on 5432 unless configured otherwise.

## SQL|Concept checks — PG Ch 2 · Data types|C1
### Answer
**B.** 3 billion is above integer's maximum of 2,147,483,647, so PostgreSQL rejects it.

## SQL|Concept checks — PG Ch 2 · Data types|C2
### Answer
**D.** PostgreSQL accepts true/false, yes/no, on/off, t/f, 1/0 and similar spellings, but not 'maybe'.

## SQL|Concept checks — PG Ch 3 · Creating tables|C1
### Answer
**B.** An identity column takes its values from an internal sequence.

## SQL|Concept checks — PG Ch 3 · Creating tables|C2
### Answer
**B.** Omitted columns take their DEFAULT.

## SQL|Concept checks — PG Ch 4 · Constraints|C1
### Answer
**B.** NULL >= 0 is NULL, and only FALSE fails a CHECK.

## SQL|Concept checks — PG Ch 4 · Constraints|C2
### Answer
**B.** A foreign key only accepts values that exist in the referenced column.

## SQL|Concept checks — PG Ch 5 · CRUD & RETURNING|C1
### Answer
**B.** RETURNING outputs one row per deleted row, with the listed columns.

## SQL|Concept checks — PG Ch 5 · CRUD & RETURNING|C2
### Answer
**A.** `RETURNING` is PostgreSQL's way; the others belong to other databases or don't exist.

## SQL|Concept checks — PG Ch 6 · Filtering & sorting|C1
### Answer
**A.** The second key only orders rows that tie on the first, here in descending order.

## SQL|Concept checks — PG Ch 6 · Filtering & sorting|C2
### Answer
**B.** IN is shorthand for a chain of equality checks joined by OR.

## SQL|Concept checks — PG Ch 7 · NULL handling|C1
### Answer
**B.** Comparisons with NULL are never true; IS NULL tests for it directly.

## SQL|Concept checks — PG Ch 7 · NULL handling|C2
### Answer
**A.** With `<>` any NULL gives NULL; IS DISTINCT FROM always returns true or false.

## SQL|Concept checks — PG Ch 8 · Joins|C1
### Answer
**C.** Foxes matches three players (3 rows) and Owls has none, so it appears once with NULL: 4 rows.

## SQL|Concept checks — PG Ch 8 · Joins|C2
### Answer
**C.** Only Foxes has matches, three of them; Owls is dropped.

## SQL|Concept checks — PG Ch 9 · Aggregation|C1
### Answer
**B.** One row per distinct team: Owls and Foxes.

## SQL|Concept checks — PG Ch 9 · Aggregation|C2
### Answer
**A.** The average of 10 and 20 is 15.

## SQL|Concept checks — PG Ch 10 · Subqueries & EXISTS|C1
### Answer
**A.** EXISTS is true as soon as one matching row is found.

## SQL|Concept checks — PG Ch 10 · Subqueries & EXISTS|C2
### Answer
**A.** The subquery lists Pune team ids, and IN keeps players whose team_id is in that list.

## SQL|Concept checks — PG Ch 11 · Set operations|C1
### Answer
**B.** UNION removes the duplicate Ana.

## SQL|Concept checks — PG Ch 11 · Set operations|C2
### Answer
**B.** EXCEPT subtracts the second result from the first.

## SQL|Concept checks — PG Ch 12 · CASE & conditional aggregation|C1
### Answer
**B.** 7 is not >= 10, but it is >= 5, so 'mid'.

## SQL|Concept checks — PG Ch 12 · CASE & conditional aggregation|C2
### Answer
**A.** FILTER restricts the rows that one aggregate sees, inside the same GROUP BY.

## SQL|Concept checks — PG Ch 13 · String, date & math functions|C1
### Answer
**A.** greatest picks the largest argument, least the smallest.

## SQL|Concept checks — PG Ch 13 · String, date & math functions|C2
### Answer
**A.** replace swaps every occurrence of the second string with the third.

## SQL|Concept checks — PG Ch 14 · CTEs & views|C1
### Answer
**A.** CTEs in one WITH list can refer to the ones defined before them.

## SQL|Concept checks — PG Ch 14 · CTEs & views|C2
### Answer
**B.** A CTE is scoped to the statement that defines it.

## SQL|Concept checks — PG Ch 15 · Upsert (ON CONFLICT)|C1
### Answer
**B.** DO NOTHING ignores conflicting rows without an error.

## SQL|Concept checks — PG Ch 15 · Upsert (ON CONFLICT)|C2
### Answer
**B.** greatest(12, 9) is 12, so the stored value stays.

## SQL|Concept checks — PG Ch 16 · Window functions|C1
### Answer
**B.** PARTITION BY splits rows into groups, and numbering starts again in each.

## SQL|Concept checks — PG Ch 16 · Window functions|C2
### Answer
**A.** The window's own ORDER BY decides numbering and running order; the final ORDER BY only sorts the output.

## SQL|Concept checks — PG Ch 17 · Recursive CTEs|C1
### Answer
**B.** The anchor query and the recursive query are combined with `UNION ALL` (or `UNION`).

## SQL|Concept checks — PG Ch 17 · Recursive CTEs|C2
### Answer
**C.** Each pass adds 1: Ben is 1, Cy is 2.

## SQL|Concept checks — PG Ch 18 · Indexes|C1
### Answer
**A.** CREATE INDEX ON table (column) builds a B-tree index.

## SQL|Concept checks — PG Ch 18 · Indexes|C2
### Answer
**A.** B-tree is the default access method.

## SQL|Concept checks — PG Ch 19 · EXPLAIN & ANALYZE|C1
### Answer
**A.** A sequential scan reads the whole table and filters rows as it goes.

## SQL|Concept checks — PG Ch 19 · EXPLAIN & ANALYZE|C2
### Answer
**A.** Inner nodes produce rows for the nodes above them.

## SQL|Concept checks — PG Ch 20 · Transactions & ACID|C1
### Answer
**A.** ROLLBACK undoes everything since BEGIN.

## SQL|Concept checks — PG Ch 20 · Transactions & ACID|C2
### Answer
**A.** Autocommit wraps every statement in its own transaction.

## SQL|Concept checks — PG Ch 21 · Isolation levels & MVCC|C1
### Answer
**A.** The isolation level is set with BEGIN (or SET TRANSACTION) at the start.

## SQL|Concept checks — PG Ch 21 · Isolation levels & MVCC|C2
### Answer
**A.** The old version stays for readers that still need it; the new one becomes visible on commit.

## SQL|Concept checks — PG Ch 22 · Locking|C1
### Answer
**A.** The row lock makes other writers wait for the lock holder.

## SQL|Concept checks — PG Ch 22 · Locking|C2
### Answer
**B.** NOWAIT reports an error instead of waiting.

## SQL|Concept checks — PG Ch 23 · JSONB|C1
### Answer
**A.** The `?` operator checks for a key, whatever its value.

## SQL|Concept checks — PG Ch 23 · JSONB|C2
### Answer
**A.** Arguments alternate key, value, key, value.

## SQL|Concept checks — PG Ch 24 · Functions, procedures & triggers|C1
### Answer
**A.** The function doubles its argument.

## SQL|Concept checks — PG Ch 24 · Functions, procedures & triggers|C2
### Answer
**B.** A row-level trigger fires once for every inserted row.

## SQL|Concept checks — PG Ch 25 · Materialized views & partitioning|C1
### Answer
**A.** A materialized view stores rows, so it can be indexed.

## SQL|Concept checks — PG Ch 25 · Materialized views & partitioning|C2
### Answer
**A.** Rows are routed to the partition whose range contains the key.

## SQL|Concept checks — PG Ch 26 · Performance & maintenance|C1
### Answer
**B.** MVCC writes a new version and leaves the old one until cleanup.

## SQL|Concept checks — PG Ch 26 · Performance & maintenance|C2
### Answer
**A.** It has `last_autovacuum`, `last_autoanalyze` and dead-row counts per table.

## SQL|Concept checks — PG Ch 27 · Security & row-level security|C1
### Answer
**B.** Without policies the default is deny.

## SQL|Concept checks — PG Ch 27 · Security & row-level security|C2
### Answer
**A.** SELECT is read-only access to that table.

## SQL|Concept checks — PG Ch 28 · Flyway migrations|C1
### Answer
**A.** Applied versions are recorded, so only pending ones run.

## SQL|Concept checks — PG Ch 28 · Flyway migrations|C2
### Answer
**A.** Versioned migrations are `V<version>__<description>.sql`.

## SQL|Concept checks — PG Ch 29 · JPA/Hibernate with PostgreSQL|C1
### Answer
**B.** Validate checks the mapping without changing tables.

## SQL|Concept checks — PG Ch 29 · JPA/Hibernate with PostgreSQL|C2
### Answer
**B.** The default is EnumType.ORDINAL.

## SQL|Concept checks — PG Ch 30 · @Transactional, isolation & the transfer race|C1
### Answer
**A.** The UPDATE reads and writes the row under its own row lock.

## SQL|Concept checks — PG Ch 30 · @Transactional, isolation & the transfer race|C2
### Answer
**B.** The second update waits for the first to commit, then adds 5 to 15.

## SQL|Concept checks — PG Ch 31 · Testcontainers|C1
### Answer
**A.** Testcontainers starts containers through Docker, so the machine needs it.

## SQL|Concept checks — PG Ch 31 · Testcontainers|C2
### Answer
**A.** It is a normal container started for the test run.

## SQL|Concept checks — PG Ch 32 · Backup, restore & replication|C1
### Answer
**A.** Only a real restore proves the backup is usable.

## SQL|Concept checks — PG Ch 32 · Backup, restore & replication|C2
### Answer
**A.** Replication copies every change, good or bad.
