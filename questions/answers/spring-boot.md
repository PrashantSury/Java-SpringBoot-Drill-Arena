# Spring Boot model answers

Hidden in the app until you submit your own attempt. Keys are `Track|Topic|ID`.

## Spring Boot|Course-practice — Day 02 (HTTP mapping)|Q1
### Answer
- **`@PathVariable`** binds a segment of the URL **path** that *identifies* a resource: `GET /students/{id}`.
- **`@RequestParam`** binds a **query-string** (or form) parameter for optional inputs such as filters, paging and sorting: `GET /students?page=2&city=Pune`.
- **`@RequestBody`** deserialises the HTTP **body** (JSON) into an object through an `HttpMessageConverter` (Jackson). Use it for create/update payloads, usually with `@Valid`.

Rule of thumb: *which* resource goes in the path, *how* to filter or view it goes in the query, *what* you are sending goes in the body.

## Spring Boot|Course-practice — Day 02 (HTTP mapping)|Q2
### Answer
`@RestController` = `@Controller` + **`@ResponseBody` on every method**. Return values are written straight into the response body by a message converter (JSON by default). Without it, the return value is treated as a **view name** to render.

## Spring Boot|Course-practice — Day 02 (HTTP mapping)|Q3
### Answer
**Yes, PUT must be idempotent.** It **replaces** the whole resource with the representation you send, so sending it 5 times leaves the same state as sending it once.

**PATCH** applies a **partial** change. It is *not guaranteed* to be idempotent (for example "add 100 to balance" or a JSON Patch `add` to an array).

Status codes:
- **create:** `201 Created` plus a `Location` header (usually from POST, or from a PUT to a client-chosen URI)
- **update:** `200 OK` with the body, or `204 No Content`
- **delete:** `204 No Content` (or `200` with a body). A missing id gives `404`.

## Spring Boot|Course-practice — Day 03 (HTTP semantics)|Q1
### Answer
**Idempotent:** making the same request N times has the same **effect on server state** as making it once. The responses may differ.

DELETE **is** idempotent. Deleting the same id a second time should return **`404 Not Found`** (or `204` if your API's contract is "make sure it's gone"). That **doesn't break** idempotency, because idempotency is about state, not the status code: after both calls the resource is gone.

## Spring Boot|Course-practice — Day 03 (HTTP semantics)|Q2
### Answer
- **`ResponseEntity`** gives you full control *at runtime*: status, headers and body chosen per call (201 with a `Location`, 200 vs 404, cache headers).
- **`@ResponseStatus`** sets a **fixed** status on a method or an exception class (`@ResponseStatus(CREATED)`, or `NOT_FOUND` on `StudentNotFoundException`). It is simpler, but you can't add dynamic headers.

**`Location` with 201:** it tells the client the URI of the **new resource** (RFC 9110), so it can GET it without guessing or building the URL itself:
```java
URI uri = ServletUriComponentsBuilder.fromCurrentRequest()
        .path("/{id}").buildAndExpand(saved.id()).toUri();
return ResponseEntity.created(uri).body(saved);
```

## Spring Boot|Course-practice — Day 03 (HTTP semantics)|Q3
### Answer
- **Missing required param:** `MissingServletRequestParameterException` → **400 Bad Request**.
- **Optional:** `@RequestParam(required = false) Integer x` (a wrapper or `Optional<Integer>`, never a primitive), or `defaultValue = "…"`, which also makes it not required.
- **`@Valid` on a plain `String`** does **nothing**. `@Valid` cascades validation *into an object's* constraints, and a `String` has none. To validate a single param, put constraints on it (`@NotBlank @Size(max = 50) String name`). Method validation then turns failures into a 400 (`HandlerMethodValidationException`).

## Spring Boot|Course-practice — Day 04 (request flow, DTOs, errors)|Q1
### Answer
1. `DispatcherServlet` asks `RequestMappingHandlerMapping` for the handler method.
2. `RequestResponseBodyMethodProcessor` resolves the `@RequestBody` argument. It picks **`MappingJackson2HttpMessageConverter`** (Jackson's `ObjectMapper`), which turns the JSON into a `StudentRequest`.
3. Because of `@Valid`, Bean Validation (Hibernate Validator) checks the constraints.
   - A field fails → **`MethodArgumentNotValidException`** → **400**. Your `@RestControllerAdvice` returns a `ProblemDetail` with the field errors.
   - **Malformed JSON** fails *before* validation, at conversion → **`HttpMessageNotReadableException`** → **400**.

In both cases the controller method is never called.

## Spring Boot|Course-practice — Day 04 (request flow, DTOs, errors)|Q2
### Answer
DTOs separate the **API contract** from the **persistence model**. Risks of exposing the entity:
1. **Over-posting / mass assignment.** A client sets fields it must not touch (`id`, `role`, `balance`, `createdAt`).
2. **Leaking data.** Internal or sensitive fields (password hash, internal flags) go out, plus JPA problems: lazy-loading exceptions, N+1 queries, infinite recursion on bidirectional relations.
3. **Coupling.** Renaming a column breaks clients, and you can't have different validation rules for create and update.

## Spring Boot|Course-practice — Day 04 (request flow, DTOs, errors)|Q3
### Answer
**`ProblemDetail`** is Spring's model of **RFC 9457** error bodies: `type`, `title`, `status`, `detail`, `instance` plus extension properties (for example `errorCode`), served as `application/problem+json`.

**409 Conflict, not 400:** the request is well-formed and valid, but it **conflicts with the current state** (the email is already taken). 400 means "your request is malformed", which the client can't fix by reformatting anything.

**Why `existsByEmail` isn't enough:** check-then-insert is a **race** (TOCTOU). Two concurrent requests both see "not exists" and both insert. Only a DB **unique constraint** is atomic. Catch `DataIntegrityViolationException` and map it to 409.

## Spring Boot|Course-practice — Part B2 / catch-all|B2.1
### Answer
**Body `{"name":`**
1. `DispatcherServlet` finds the handler.
2. The `@RequestBody` resolver asks Jackson to read the body. Jackson throws a parse/EOF error, which is wrapped in **`HttpMessageNotReadableException`**.
3. `ExceptionHandlerExceptionResolver` finds your `@ExceptionHandler(HttpMessageNotReadableException.class)`, which returns **400** `ProblemDetail` "Malformed Request" with a fixed `detail`.

**Valid JSON that fails `@Valid`**
1. Jackson succeeds.
2. Validation fails → **`MethodArgumentNotValidException`**.
3. Your handler for it → **400** with field errors.

The controller is never called in either case.

## Spring Boot|Course-practice — Part B2 / catch-all|B2.2
### Answer
Keep a **custom envelope** when:
- **existing clients already depend on it** (backward compatibility), or
- an organisation or gateway standard requires a specific shape, or
- you need structure that `ProblemDetail` expresses poorly, such as many errors for a batch request.

Otherwise prefer `ProblemDetail`: it's a standard, tools understand it, and extension properties like `errorCode` cover most needs.

## Spring Boot|Course-practice — Part B2 / catch-all|B2.3
### Answer
The parser message **leaks internals**: library class names (`com.fasterxml.jackson…`), fragments of the payload (which may contain PII or secrets) and type and field structure. That helps attackers and makes the text an unstable part of your contract.

The full cause goes to the **server log** (`log.warn("Malformed body", ex)`, with the request or trace id), and the response gets a **fixed generic `detail`**.

## Spring Boot|Course-practice — Part B2 / catch-all|B2.4
### Answer
**`type`** is a **URI that identifies the problem type**. It's the stable, machine-readable key clients branch on, and ideally it links to documentation (`https://api.bank.example/problems/insufficient-funds`).

**`about:blank`** means "nothing beyond the HTTP status". A public banking API needs clients to tell *insufficient funds* from *account frozen* (both 422) without parsing English text, so give each error a documented `type`.

## Spring Boot|Course-practice — Part B2 / catch-all|B2.5
### Answer
**422 Unprocessable Content.** The request is syntactically fine and understood, but it **breaks a business rule** (for example insufficient funds). That keeps "fix your request format" (**400**) apart from "valid request, refused by the rules" (**422**). RFC 9110 defines 422 for exactly this.

Use **409** instead when the conflict is with the current resource *state* (a duplicate). Choosing 400 everywhere is defensible only if it's consistent and every error carries a distinct `errorCode`/`type`.

## Spring Boot|Course-practice — Part B2 / catch-all|B2.6
### Answer
**What breaks:** `ExceptionHandlerExceptionResolver` (your handlers) runs **before** `DefaultHandlerExceptionResolver`, and `Exception.class` matches **everything**. Spring's own client errors become **500**: 405 (wrong method, and you lose the `Allow` header), 415 (wrong media type), 404 (`NoResourceFoundException`), 400s (missing param, type mismatch). Real bugs and client mistakes all look the same.

**How to avoid it:**
- Extend **`ResponseEntityExceptionHandler`**, which already maps the standard MVC exceptions to the correct status with a `ProblemDetail`, or add explicit handlers for the ones you care about.
- Keep the catch-all **only for the truly unexpected**: a generic 500 and an ERROR log.
- **Test** that 405 and 415 survive.

## Spring Boot|Course-practice — Part B2 / catch-all|B2.S
### Answer
Our `@ExceptionHandler(Exception.class)` resolver runs **first** and matches **every** exception, so `DefaultHandlerExceptionResolver` never got the chance to turn those exceptions into 405 and 415. They came out as 500.

## Spring Boot|Course-practice — Part B2 / catch-all|D13.2
### Answer
For 30 framework exceptions, choose **C: extend `ResponseEntityExceptionHandler`**. Spring already maps every standard MVC exception to the right status and a `ProblemDetail`. You override **`handleExceptionInternal`** once to add `errorCode`, and you stay correct when Spring adds new exceptions.

**Trade-off:** it's a bigger base class to understand, its default `detail` texts need review, and you must not also declare `@ExceptionHandler`s for the same exceptions (that's ambiguous and fails at startup). **B** (one handler each) is explicit and small for a few exceptions, but with 30 you'd have 30 handlers to write and must remember every new one.

## Spring Boot|Course-practice — Part B2 / catch-all|D13.3
### Answer
`"abc"` can't be converted to the `Long id`, so Spring throws **`MethodArgumentTypeMismatchException`** (a `TypeMismatchException`) → **400 Bad Request**.

The body is a `ProblemDetail` such as `title: "Invalid Parameter"`, `detail: "Parameter 'id' has an invalid value."`, `errorCode: INVALID_PARAMETER`, and `instance` set to the path. It must contain **no** exception class names and no `NumberFormatException` text.

## Spring Boot|Course-practice — Part B2 / catch-all|G2
### Answer
The client reads a **fixed generic sentence** ("An unexpected error occurred."), ideally with a **correlation / trace id** that support can look up.

The real cause, with the full stack trace, goes to the **server log at `ERROR`** and on to alerting and APM, never to the response.

## Spring Boot|Course-practice — Part B2 / catch-all|G3
### Answer
**Not strictly required.** Without it, Boot's `/error` handling still answers 500 for real bugs, but you lose the single error contract, so keeping it is reasonable.

To keep 405 and 415 as they are: extend `ResponseEntityExceptionHandler` (or add explicit handlers for `HttpRequestMethodNotSupportedException`, which must keep the `Allow` header, and `HttpMediaTypeNotSupportedException`), and keep the catch-all **last and narrowest in purpose**.

**Prove it** with MockMvc tests: `PATCH` gives **405** plus `Allow`, and `POST text/plain` gives **415**, both `application/problem+json`.

## Spring Boot|Course-practice — Part B2 / catch-all|T1
### Answer
The **status 400**, **content-type `application/problem+json`**, `$.status` and `$.title` assertions would all still pass. If the leak went into another property (an extra `cause` or `errors` field), even the `$.detail` equality would still pass.

Only the **body-wide "does not contain `Unexpected` / `JsonParseException` / `com.fasterxml`"** assertion catches every leak. That's why the spec added it.

## Spring Boot|Course-practice — Part B2 / catch-all|KC1
### Answer
**(b) `HttpMessageNotReadableException`.** The body is read and converted *before* it can be validated, so broken JSON fails at conversion.

## Spring Boot|Course-practice — Part B2 / catch-all|KC2
### Answer
**(b) `application/problem+json`**, as defined by RFC 9457.

## Spring Boot|Course-practice — Part B2 / catch-all|KC3
### Answer
**(b)** Your catch-all handles it and returns your 500. `ExceptionHandlerExceptionResolver` runs before `DefaultHandlerExceptionResolver`, so the broad handler wins.

## Spring Boot|Course-practice — Part B2 / catch-all|KC4
### Answer
**(b) 404.** No handler matches the path, so Spring throws `NoResourceFoundException` (Spring 6.1+), and `DefaultHandlerExceptionResolver` maps it to 404.

## Spring Boot|Course-practice — Part B2 / catch-all|KC5
### Answer
**(b) 500.** Your handler matches first, so the 404 is hidden.

## Spring Boot|Labs Chapter 1 — Maven / pom|Q1
### Answer
**`spring-boot-starter-parent`** picks it. The parent inherits the **`spring-boot-dependencies` BOM**, whose `<dependencyManagement>` pins a tested version for every starter and library.

When you upgrade the parent's version, **all starters move together** to the next compatible set. If you can't use the parent, import the BOM with `<scope>import</scope>` instead.

## Spring Boot|Labs Chapter 1 — Maven / pom|Q2
### Answer
- **`runtime`:** *not* needed to compile, but needed to run and test, and **packaged** in the jar. Examples: a JDBC driver, H2.
- **`provided`:** needed to **compile and test**, but **not packaged**, because the runtime environment supplies it. Example: the servlet API in an external Tomcat.

## Spring Boot|Labs Chapter 1 — Maven / pom|Grid
### Answer
| scope | compile classpath | test classpath | packaged jar |
|---|---|---|---|
| `compile` | ✅ | ✅ | ✅ |
| `provided` | ✅ | ✅ | ❌ |
| `runtime` | ❌ | ✅ | ✅ |
| `test` | ❌ | ✅ | ❌ |

## Spring Boot|Labs Chapter 1 — Maven / pom|WAR
### Answer
**B.** The servlet API is **packaged into `WEB-INF/lib`**, so there are now two copies: the WAR's and Tomcat's own. They can clash (Tomcat skips or refuses the jar, or a version mismatch causes `LinkageError` / `ClassCastException`).

**Fix:** use `provided` scope. With Boot, mark `spring-boot-starter-tomcat` as `provided`.

## Spring Boot|Labs Chapter 2 — first Spring Boot app|Q4
### Answer
`@SpringBootApplication` = three annotations:
1. **`@SpringBootConfiguration`**, a `@Configuration`: the class can declare `@Bean`s.
2. **`@EnableAutoConfiguration`**: adds beans conditionally, based on the classpath and properties (Tomcat plus MVC present → a web server and `DispatcherServlet`).
3. **`@ComponentScan`**: scans **the application class's package and everything below it**.

**Controller in a package above:** it is never scanned, so it isn't a bean, and `/accounts` returns **404**.

**Senior add-on:** run with **`--debug`** (or `debug=true`) to print the **condition evaluation report**, which lists each auto-configuration that matched or didn't and why. With Actuator you can also use `/actuator/conditions`.

## Spring Boot|Labs Chapter 2 — first Spring Boot app|Q1
### Answer
`RequestMappingHandlerMapping` matches the request's **path only**: `/accounts/above`, with the query string stripped. It compares it against each mapping's `PathPattern`, then checks the method, `params`, `consumes` and `produces` conditions.

In a path pattern, **`?` is a one-character wildcard**, so `"/accounts/above?balance=N"` needs `/accounts/above`, plus one more character, plus `balance=N`. No path looks like that, nothing matches, and the result is **404**. The query string is only read later, by the argument resolvers.

**Fix:** `@GetMapping("/accounts/above")` with `@RequestParam BigDecimal balance`.

## Spring Boot|Labs Chapter 2 — first Spring Boot app|Q2
### Answer
With `required = false` and the param missing, the resolved value is **`null`**. Spring can't put `null` into a primitive `int`, so it throws `IllegalStateException` ("…cannot be translated into a null value due to being declared as a primitive type"). The client sees **500**.

**`boolean` is special-cased:** a missing value becomes `false`, so the same line doesn't fail.

Two fixes:
1. **`@RequestParam(defaultValue = "0") int page`**: it stays primitive and documents the default, but you can't tell "absent" from "0".
2. **`Integer page`** (or `Optional<Integer>`): you can detect absence, but you must handle `null` yourself.

## Spring Boot|Labs Chapter 2 — first Spring Boot app|Q3
### Answer
Bind them into **one record** when there are more than about 3 filters, when they travel together, when they're reused across endpoints, or when there are **cross-field rules** (min ≤ max):
```java
record AccountFilter(@PositiveOrZero BigDecimal minBalance, String branch, ...) {}
@GetMapping("/accounts/above") List<Account> find(@Valid AccountFilter filter)
```
Spring data-binds the query params into the record's constructor (implicit `@ModelAttribute`, no `@RequestBody`).

**How validation changes:** constraints move onto the record's components, `@Valid` triggers them, and failures arrive together as a bind/argument-not-valid exception (**400 with field errors**). A class-level constraint covers cross-field rules. Six `@RequestParam`s rely on per-parameter method validation instead.

## Spring Boot|Labs Chapter 2 — first Spring Boot app|K26.1
### Answer
**B.** 404. The pattern is matched against the **path only**, and `?` is a one-character wildcard.

## Spring Boot|Labs Chapter 2 — first Spring Boot app|K26.2
### Answer
**C.** 500. An unannotated simple-type parameter is treated like `@RequestParam(required = false)`. The missing `amount` becomes `null`, which can't go into a primitive `int` (`IllegalStateException`). A missing `boolean` would just be `false`.

## Spring Boot|Labs Chapter 2 — first Spring Boot app|K26.3
### Answer
**B.** 20. `999 / 100 = 9`, the minimum raises it to `10`, and express doubles it to **20**. The minimum applies **before** doubling.

## Spring Boot|Labs Chapter 2 — first Spring Boot app|K28.1
### Answer
**B.** Auto-configuration. The web server factory is a bean that auto-configuration adds because Spring MVC and Tomcat are on the classpath.

## Spring Boot|Labs Chapter 2 — first Spring Boot app|K28.2
### Answer
**B.** The app starts, but component scanning begins at `ledgerly.boot` and only goes **down**, never up. `AccountController` (in `ledgerly`) isn't a bean, so `/accounts` returns 404.

## Spring Boot|Labs Chapter 2 — first Spring Boot app|K28.3
### Answer
**B.** `--debug` (or `debug=true`) prints the condition evaluation report.

## Spring Boot|Labs Chapter 2 — first Spring Boot app|K25.1
### Answer
**(B)** Spring's **message converter** (Jackson, through `@RestController` / `@ResponseBody`) serialises the returned list. The client sees **`Content-Type: application/json`**.

## Spring Boot|Labs Chapter 2 — first Spring Boot app|K25.2
### Answer
**A 500**, not a compile error. Spring can't find a URI variable called by the parameter's name, so it throws **`MissingPathVariableException`**. Spring treats that as a server-side mapping bug, so it's a 500, not a 400.

Fix: match the names, or use `@PathVariable("number")`.

## Spring Boot|Labs Chapter 2 — first Spring Boot app|K25.3
### Answer
It's an **identifier, not a quantity**. You never do arithmetic on it:
- **Leading zeros** must survive (`0012…` as a number would lose them).
- It may be longer than `long` allows.
- The masked form contains non-digits (`******4567`).

## Spring Boot|Labs Chapter 2 — first Spring Boot app|CQ
### Answer
- `@GetMapping("/accounts/{number}/masked")` matches the **path** `/accounts/1000234567/masked`.
- **`@PathVariable`** gets `1000234567`.
- **`@RequestParam`** gets `format=short`, from the query string.

**Why a missing required param gives 400, not 404:** the path **did** match a handler, so the resource exists. The *request* is incomplete (`MissingServletRequestParameterException`), and that's the client's error. **404** means no handler matches the path at all.

## Spring Boot|Labs Chapter 3 — beans / singleton|Q1
### Answer
**Singleton scope** means **one instance per bean definition per `ApplicationContext`**, shared by every caller. It is **not** the GoF singleton pattern, which means one per classloader, enforced by the class itself (a private constructor). Two contexts give you two Spring "singletons".

It does **not** make the bean thread-safe. Spring adds no locking. `total += fee` is a **read-modify-write on a field**. The field lives on the heap inside the one shared object, so request threads interleave and updates get lost. A **local variable** lives on each thread's own stack and is safe.

**Two real fixes:**
1. Make it **stateless**: compute in locals and return the value.
2. If you truly need a shared count, use an **`AtomicLong` / `LongAdder`** (one JVM), or a **DB atomic update** (many instances).

**`@Component` vs `@Bean`:** `@Component` goes on **your own class**, which component scanning finds. `@Bean` is a **factory method** in a `@Configuration` class, for classes **you don't own** (`Clock`, an `ObjectMapper`, third-party clients) or ones that need construction logic. You can't annotate someone else's source.

## Spring Boot|Labs Chapter 3 — beans / singleton|Q2
### Answer
**Why it drifts:** one shared bean, and `runningTotal = runningTotal.add(x)` is **read, add, write**. Two threads read the same old value and one update is lost. `BigDecimal` being immutable doesn't help, because the *field* is shared.

**Fix 1, in one JVM:** `synchronized`, or an `AtomicReference`/`LongAdder` holding paise. It's fast and simple, but every instance keeps **its own** total, and it's **lost on restart**.

**Fix 2, survives 3 instances and a restart:** keep the total in the **database** with an atomic statement, `UPDATE totals SET total = total + ? WHERE id = ?`, inside the transfer's transaction (or an append-only ledger plus `SUM`). It's correct everywhere, but every transfer costs a DB round-trip, and one hot row is a contention point. A ledger or sharded rows spread that load.

## Spring Boot|Labs Chapter 3 — beans / singleton|Q3
### Answer
**No.** The prototype is created **once**, when the singleton is built, and the same `Receipt` is reused for every transfer.

Ways to get a fresh one per call:
1. **`ObjectProvider<Receipt>`** (or JSR-330 `Provider<Receipt>`) injected, then call `getObject()` each time.
2. A **`@Lookup`** method that Spring overrides to return a new prototype.

A scoped proxy (`proxyMode = TARGET_CLASS`) also works. If `Receipt` has no dependencies, just `new Receipt()`.

## Spring Boot|Labs Chapter 3 — beans / singleton|L1
### Answer
**No.** Spring only creates and shares the instance. Mutable fields are as unsafe as in any shared object.

## Spring Boot|Labs Chapter 3 — beans / singleton|L2
### Answer
- **Method locals:** each thread has its own stack, so every call gets fresh locals. That comes from Java, not Spring.
- **Request-scoped beans:** a new instance per HTTP request, if you declare `@RequestScope`.
- **`@Transactional` plus the DB:** each call gets its own transaction (and connection bound to the thread). The DB's isolation and locks protect shared data.

Shared fields on a singleton get **nothing** for free.

## Spring Boot|Labs Chapter 3 — beans / singleton|L5
### Answer
(a) "At least ₹10" is a **floor** → `Math.max(amount / 100, 10)`.

(b) "At most ₹500" is a **cap** → `Math.min(amount * 2 / 100, 500)`.

(c) **"At least X" → `max`** (the result can't go below X). **"At most X" → `min`** (it can't go above X). Check with an extreme: a tiny amount must give 10, and only `max` does that.

## Spring Boot|Labs Chapter 3 — beans / singleton|L6
### Answer
**B.** `AtomicLong` with `addAndGet` makes the read-modify-write **atomic**. `volatile` only gives visibility, and `@Lazy` and `private` change nothing about concurrency.

## Spring Boot|Labs Chapter 3 — beans / singleton|L7
### Answer
**C.** One DB row updated with `total = total + ?`. A, B and D are each **per JVM**, so 3 instances would keep 3 different totals. Only the database is shared and atomic across instances (and survives a restart).

## Spring Boot|Labs Chapter 3 — beans / singleton|L8
### Answer
**B.** Once, when the singleton is built. Constructor injection happens one time.

## Spring Boot|Labs Chapter 3 — beans / singleton|K30.1
### Answer
**B.** No. Locals live on **each thread's own stack**, so every call gets its own `fee`.

## Spring Boot|Labs Chapter 3 — beans / singleton|K30.2
### Answer
**B.** No. `volatile` guarantees **visibility** (every read sees the latest write), not atomicity. `count++` is still read, add, write, and updates can be lost. Use `AtomicInteger.incrementAndGet()`.

## Spring Boot|Labs Chapter 3 — beans / singleton|WU
### Answer
- **A races:** a shared **mutable field** with a read-modify-write (`total += f`), so concurrent updates get lost.
- **B is safe:** the `final Clock` is set once in the constructor (safely published), it's immutable and only read.
- **C is safe:** the fee is computed in a **local**, so each thread has its own copy on its stack.

## Spring Boot|Banking app — Task 1.1 auth tables|Q4
### Answer
`existsByUsername` then `save` is **check-then-act**. Two concurrent requests both pass the check and both insert (a TOCTOU race).

A **unique index on `lower(username)`** is enforced **atomically by the database**. It's also **case-insensitive** (`Teller01` = `teller01`), and it protects every code path, including other services and scripts.

Keep the service check only for a friendly message. Catch `DataIntegrityViolationException` and return 409.

## Spring Boot|Banking app — Task 1.1 auth tables|Q5
### Answer
**B.** A plain `UNIQUE (username)` is case-sensitive, so `Teller01` and `teller01` would both get in.

## Spring Boot|Banking app — Task 1.1 auth tables|Q6
### Answer
**B.** The unique index. `@Transactional` doesn't serialise two separate transactions (under READ COMMITTED both see "not exists"). The index rejects the second commit.

## Spring Boot|Banking app — Task 1.1 auth tables|Q7
### Answer
**B.** Add **V3**. Flyway stores a **checksum** of every applied migration, so editing V2 fails validation on every database that already ran it, and it never re-runs anyway. `ddl-auto=update` is unversioned and unsafe for production schemas.
