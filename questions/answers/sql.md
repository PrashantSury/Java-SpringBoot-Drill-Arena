# SQL model answers (retired track)

Hidden in the app until you submit your own attempt. Keys are `Track|Topic|ID`. The queries use standard SQL with window functions (PostgreSQL / MySQL 8 / SQL Server), and the table names come from `archive/sql/day0N.sql`.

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
