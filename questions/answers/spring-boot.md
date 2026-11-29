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

## Spring Boot|Labs Chapter 4 — Dependency injection|I1
### Answer
**Constructor injection**, for two reasons:
1. **Dependencies are explicit and `final`.** The object can't exist half-built or with a `null` collaborator, and a missing bean fails at **startup**.
2. **Easy to test.** `new TransferService(fakeRepo, fixedClock)` works without Spring or reflection.

Field injection hides dependencies, needs reflection to set them, and allows a mutable, partly built object. A constructor with too many parameters is also a useful design-smell signal.

## Spring Boot|Labs Chapter 4 — Dependency injection|I2
### Answer
Spring resolves **by type** first. With two `FeePolicy` beans:
- a bean marked **`@Primary`** wins;
- **`@Qualifier("flatFee")`** on the injection point picks one by name;
- as a fragile fallback, a parameter name equal to a bean name matches.

If none of these decide, startup fails with **`NoUniqueBeanDefinitionException`** ("expected single matching bean but found 2"). If you want all of them, inject a `List<FeePolicy>` or `Map<String, FeePolicy>`.

## Spring Boot|Labs Chapter 4 — Dependency injection|I3
### Answer
With constructor injection, A needs B to be built and B needs A, so Spring can't create either. Startup fails with **`BeanCurrentlyInCreationException`** ("circular reference"). Since Boot 2.6, circular references are also **forbidden by default** for field and setter injection (`spring.main.allow-circular-references=false`).

**Real fix: redesign.** Extract the shared logic into a third bean both depend on, or decouple with an event. `@Lazy` on one constructor parameter (an injected proxy) works, but only as a last resort.

## Spring Boot|Labs Chapter 4 — Dependency injection|K1
### Answer
**B.** startup fails with `NoUniqueBeanDefinitionException`. Spring will not guess between two candidates; it fails fast at startup.

## Spring Boot|Labs Chapter 4 — Dependency injection|K2
### Answer
**B.** no, Spring uses the only constructor. Since Spring 4.3 a single constructor is used without `@Autowired`.

## Spring Boot|Labs Chapter 4 — Dependency injection|K3
### Answer
**B.** `[Sms, Email, Push]`. Ordered beans first by their number, beans without `@Order` go last.

## Spring Boot|Labs Chapter 5 — Configuration and profiles|I1
### Answer
- **`@Value("${ledgerly.fee}")`**: fine for one or two loose values, but it has no grouping, no type-safe structure and no metadata.
- **`@ConfigurationProperties(prefix = "ledgerly.transfer")`**: binds a whole group onto a typed record or class, with relaxed binding (`daily-limit` → `dailyLimit`), IDE metadata, and one place to look.

**Validation:** add `@Validated` with `@NotNull`, `@Min` and similar on the properties. A missing or out-of-range key then **fails at startup** with a clear message, instead of failing in production on the first transfer.

## Spring Boot|Labs Chapter 5 — Configuration and profiles|I2
### Answer
Build **one jar** and supply production values from outside it:
- `application-prod.properties` (or YAML), activated with `spring.profiles.active=prod`;
- **environment variables** (`SPRING_DATASOURCE_URL`) or **command-line args** (`--ledgerly.fee=5`).

**Precedence**, highest first: command-line args > OS environment variables > profile-specific files > `application.properties`. Files outside the jar beat those inside it. Secrets come from env vars or a secret store and are never committed.

## Spring Boot|Labs Chapter 5 — Configuration and profiles|I3
### Answer
**An active profile adds:**
- its `application-{profile}` file **on top of** the base file (same keys override, everything else is kept);
- the beans marked `@Profile("prod")` (and drops those marked `@Profile("!prod")`).

**It does not:**
- remove base keys;
- rebuild or change the jar;
- disable beans that have no `@Profile`;
- catch typos: a key with a default silently keeps the default.

Several profiles can be active at once, and the last one wins on conflicts.

## Spring Boot|Labs Chapter 5 — Configuration and profiles|K1
### Answer
**C.** 150000. The command line has the highest priority.

## Spring Boot|Labs Chapter 5 — Configuration and profiles|K2
### Answer
**B.** still used. A profile adds a file on top; the base keys stay.

## Spring Boot|Labs Chapter 5 — Configuration and profiles|K3
### Answer
**B.** starts with `Ledgerly` and nobody notices. The default hides the typo. That is why required keys should have no default.

## Spring Boot|Labs Chapter 6 — How auto-configuration works|I1
### Answer
From each starter jar's **`META-INF/spring/org.springframework.boot.autoconfigure.AutoConfiguration.imports`** file (Boot 2.7+; older versions used `spring.factories`). `@EnableAutoConfiguration`, which is inside `@SpringBootApplication`, loads them through `AutoConfigurationImportSelector`.

They are **not** found by component scanning, and they are processed **after** your own configuration, which is why your beans can make them back off.

## Spring Boot|Labs Chapter 6 — How auto-configuration works|I2
### Answer
Its **conditions**, for example:
- **`@ConditionalOnClass`**: a JDBC/`DataSource` class (Hikari, an embedded driver such as H2) is on the classpath;
- **`@ConditionalOnMissingBean(DataSource.class)`**: you haven't defined your own;
- **`@ConditionalOnProperty`** / property-based conditions, such as `spring.datasource.url` or `spring.datasource.type`.

Also `@ConditionalOnWebApplication`, `@ConditionalOnBean` and others. If a class-level condition fails, none of the `@Bean` methods are evaluated.

## Spring Boot|Labs Chapter 6 — How auto-configuration works|I3
### Answer
Your `DataSource` bean is registered first, so Boot's **`@ConditionalOnMissingBean` fails and its bean backs off**. Yours is the only one.

**To check:** run with **`--debug`** (or `debug=true`) to print the **Condition Evaluation Report**, which lists positive and negative matches with the reason for each. `/actuator/conditions` shows the same data at runtime.

## Spring Boot|Labs Chapter 6 — How auto-configuration works|K1
### Answer
**B.** backs off. `@ConditionalOnMissingBean` sees your bean first and the default is skipped.

## Spring Boot|Labs Chapter 6 — How auto-configuration works|K2
### Answer
**B.** the `AutoConfiguration.imports` files. Boot reads the imports files; scanning does not find them.

## Spring Boot|Labs Chapter 6 — How auto-configuration works|K3
### Answer
**C.** not evaluated. When the class fails, Boot never looks at its methods.

## Spring Boot|Labs Chapter 7 — The bean lifecycle|I1
### Answer
**Order:**
1. Constructor
2. Dependency injection (fields and setters)
3. `Aware` callbacks
4. `BeanPostProcessor` before-init
5. **`@PostConstruct`** → `afterPropertiesSet()` → custom `initMethod`
6. `BeanPostProcessor` after-init (**proxies are created here**)
7. In use
8. On close: **`@PreDestroy`** → `destroy()` → `destroyMethod`

**Why `@PostConstruct` rather than the constructor:** setter- and field-injected dependencies (and `@Value` fields) are still `null` in the constructor. `@PostConstruct` runs once everything is injected, for example to warm a rate cache.

## Spring Boot|Labs Chapter 7 — The bean lifecycle|I2
### Answer
A **`BeanPostProcessor`** sees every bean before and after initialisation, and **may return a different object**. Spring's AOP auto-proxy creator uses `postProcessAfterInitialization` to wrap beans that have `@Transactional`, `@Async`, `@Cacheable` or `@PreAuthorize` in a **proxy**, and that proxy is what other beans get injected.

**Self-invocation:** `this.save()` inside the bean calls the raw target directly, never the proxy, so the advice (transaction, cache, security) is **skipped silently**.

## Spring Boot|Labs Chapter 7 — The bean lifecycle|I3
### Answer
**No.** Spring creates a prototype, hands it over and **stops tracking it**, so its **`@PreDestroy` is never called**.

The caller owns its cleanup: close it yourself (try-with-resources if it is `AutoCloseable`), or don't make resource-holding beans prototypes.

## Spring Boot|Labs Chapter 7 — The bean lifecycle|K1
### Answer
**B.** `@PostConstruct`. `@PostConstruct`, then `afterPropertiesSet`, then `initMethod`.

## Spring Boot|Labs Chapter 7 — The bean lifecycle|K2
### Answer
**B.** does not call it. Spring hands prototypes out and forgets them.

## Spring Boot|Labs Chapter 7 — The bean lifecycle|K3
### Answer
**B.** does not start, the call skips the proxy. Self-invocation goes to `this`, not the proxy; move `save()` to another bean or call through the proxy.

## Spring Boot|Labs Chapter 8 — How Spring handles requests|I1
### Answer
The **`DispatcherServlet`** (front controller):
1. **`HandlerMapping`** (`RequestMappingHandlerMapping`) finds the controller method that matches path, method, `consumes`, `produces`, params and headers, plus its interceptors.
2. A **`HandlerAdapter`** invokes it. Argument resolvers bind path variables, query params and headers, and an **`HttpMessageConverter`** (Jackson) reads the JSON body; validation runs here.
3. The return value is written by a **message converter** chosen by content negotiation on `Accept`.
4. Exceptions go through **`HandlerExceptionResolver`s** (`@ExceptionHandler`/advice, then the defaults).

No match gives 404 (`NoResourceFoundException` in Spring 6.1+).

## Spring Boot|Labs Chapter 8 — How Spring handles requests|I2
### Answer
The **most specific mapping wins**:
- a literal path beats a pattern (`/accounts/dormant` beats `/accounts/{number}`);
- fewer variables and wildcards beat more.

Then the **conditions** narrow the match: HTTP method, `consumes` (request `Content-Type`), `produces` (`Accept`), `params` and `headers`. A mapping whose conditions match more is more specific. Two mappings with identical conditions fail at **startup** with "Ambiguous mapping".

## Spring Boot|Labs Chapter 8 — How Spring handles requests|I3
### Answer
- **404**: no handler for the path at all.
- **405 Method Not Allowed**: the path exists but not for this HTTP method (an `Allow` header lists the valid ones).
- **406 Not Acceptable**: the path and method match, but the server can't produce what `Accept` asks for.
- **415 Unsupported Media Type**: it can't read the request body's `Content-Type`.

405, 406 and 415 all mean the path **does** exist.

## Spring Boot|Labs Chapter 8 — How Spring handles requests|K1
### Answer
**B.** 405. The path exists, the method doesn't.

## Spring Boot|Labs Chapter 8 — How Spring handles requests|K2
### Answer
**B.** `/accounts/dormant` wins, it is more specific. A literal path is more specific than a pattern; declaration order doesn't matter.

## Spring Boot|Labs Chapter 8 — How Spring handles requests|K3
### Answer
**C.** 415. The body type is not accepted.

## Spring Boot|Labs Chapter 9 — Requests and responses|I2
### Answer
Use **`ResponseEntity`** to control status, headers and body per call:
- **Create:** `ResponseEntity.created(URI.create("/accounts/" + id)).body(dto)`, which gives **201** + **`Location`** + body.
- **Delete:** `ResponseEntity.noContent().build()`, which gives **204** with no body (`ResponseEntity<Void>`), or 404 if it doesn't exist.
- **Read:** **200** + body, or **404** when not found (for example via a custom exception).

## Spring Boot|Labs Chapter 9 — Requests and responses|I3
### Answer
**Content negotiation** through `HttpMessageConverter`s:
- the request's **`Content-Type`** picks the reader (Jackson for `application/json`);
- the **`Accept`** header picks the writer.

Sending **`text/plain`** to an endpoint that consumes JSON gives **415** (`HttpMediaTypeNotSupportedException`).

**Unknown field:** Boot's Jackson defaults to `FAIL_ON_UNKNOWN_PROPERTIES = false`, so it is **silently ignored**. Set `spring.jackson.deserialization.fail-on-unknown-properties=true` (or add `@JsonIgnoreProperties(ignoreUnknown = false)`) to turn it into a 400.

## Spring Boot|Labs Chapter 9 — Requests and responses|K1
### Answer
**B.** 201 + `Location` + body. 201 Created, where it is, and what was created.

## Spring Boot|Labs Chapter 9 — Requests and responses|K3
### Answer
**B.** not written at all. `@JsonIgnore` removes the property from the JSON.

## Spring Boot|Labs Chapter 10 — Layers and DTOs|I1
### Answer
- **Controller:** HTTP only. Binds and validates input, calls the service, and maps the result to a status code and a DTO. It depends only on the service.
- **Service:** business rules and transactions, such as the PAN format and duplicate checks. It orchestrates repositories.
- **Repository:** persistence only: queries and saves, with no business decisions.

## Spring Boot|Labs Chapter 10 — Layers and DTOs|I3
### Answer
**Put the PAN rule in the service.** Then every entry point (REST, a batch import, a message listener) gets the rule, and the controller stays thin.

**Test** it with a plain unit test: `new CustomerService(fakeRepo)`, call `create(...)`, and assert the exception. It is fast, with no Spring context or MockMvc. Controller tests then only check the HTTP mapping (status codes and JSON).

## Spring Boot|Labs Chapter 10 — Layers and DTOs|K1
### Answer
**B.** stays the same. The DTO decides the JSON, so a new stored field stays hidden.

## Spring Boot|Labs Chapter 10 — Layers and DTOs|K2
### Answer
**B.** service. It's a business rule.

## Spring Boot|Labs Chapter 10 — Layers and DTOs|K3
### Answer
**C.** plain `new CustomerService(...)`. Plain Java, which is fast and needs no Spring.

## Spring Boot|Labs Chapter 11 — Updating and deleting|I3
### Answer
**Optimistic concurrency with versions:**
1. The entity has a **`@Version`** column, sent to the client as an **`ETag`** (for example `"3"`).
2. The client sends it back in **`If-Match`**.
3. If it no longer matches the current version, answer **412 Precondition Failed** (or **428** if `If-Match` is required but missing).

At the database level the update runs `… WHERE id = ? AND version = ?` and increments the version. A stale write matches 0 rows, so JPA throws `ObjectOptimisticLockingFailureException`, which you map to 409/412. No more silent last-write-wins.

## Spring Boot|Labs Chapter 11 — Updating and deleting|K1
### Answer
**B.** becomes `null`. PUT replaces the whole resource.

## Spring Boot|Labs Chapter 11 — Updating and deleting|K2
### Answer
**C.** POST. Each POST creates a new payee.

## Spring Boot|Labs Chapter 11 — Updating and deleting|K3
### Answer
**B.** 412. Precondition Failed.

## Spring Boot|Labs Chapter 12 — Validating input|I2
### Answer
Bean Validation checks only the object's **own** constraints. To go inside a nested object, put **`@Valid` on the field**: `@Valid @NotNull Beneficiary beneficiary`. The same applies to collection elements: `List<@Valid Item> items`.

Without it, the nested object's `@NotBlank` and similar constraints are silently ignored.

## Spring Boot|Labs Chapter 12 — Validating input|I3
### Answer
Put constraints straight on the parameters, for example `@PathVariable @Pattern(regexp = "[A-Z]{4}0[A-Z0-9]{6}") String ifsc` or `@RequestParam @Min(1) @Max(100) int size`.

Since **Spring 6.1 / Boot 3.2**, MVC has **built-in method validation**: a violation throws **`HandlerMethodValidationException`**, which maps to 400. Before that you needed `@Validated` on the class, which threw `ConstraintViolationException`.

**Custom validator and `null`:** by convention `isValid` **returns true for `null`**, so each constraint does one job. Null-ness is `@NotNull`'s job, and the field can still be optional.

## Spring Boot|Labs Chapter 12 — Validating input|K1
### Answer
**B.** the method runs with 0. The rules are ignored without `@Valid`.

## Spring Boot|Labs Chapter 12 — Validating input|K2
### Answer
**A.** valid. `@Max` is inclusive.

## Spring Boot|Labs Chapter 12 — Validating input|K3
### Answer
**B.** `MethodArgumentNotValidException` vs `HandlerMethodValidationException`. Two different exceptions; chapter 13 handles both.

## Spring Boot|Labs Chapter 13 — Handling errors|I1
### Answer
Use one **`@RestControllerAdvice`** that **extends `ResponseEntityExceptionHandler`** and returns **`ProblemDetail`** (`application/problem+json`) for everything:
- your domain exceptions get handlers;
- Spring MVC's own exceptions (400/405/415…) come from the base class (override `handleExceptionInternal` or `handleMethodArgumentNotValid` to add fields);
- a final generic handler returns a 500 **without** `e.getMessage()`.

**Unknown account → 404 Not Found. Insufficient funds → 422 Unprocessable Entity**: the request is well formed, but a business rule rejects it.

## Spring Boot|Labs Chapter 13 — Handling errors|I3
### Answer
The handler for the **closest exception type in the hierarchy** wins (`ExceptionDepthComparator`). A handler for `AccountNotFoundException` beats one for `RuntimeException`, which beats one for `Exception`.

`@ExceptionHandler` methods in the controller itself take precedence over advice. Between several advice classes, `@Order` / `@Priority` decides.

## Spring Boot|Labs Chapter 13 — Handling errors|K1
### Answer
**B.** `InsufficientFundsException`. The nearest exception type in the hierarchy wins.

## Spring Boot|Labs Chapter 13 — Handling errors|K3
### Answer
**B.** 422. 422: the request is understood and well-formed, the business rule refuses it.

## Spring Boot|Labs Chapter 14 — Filters and interceptors|I1
### Answer
- **Servlet `Filter`:** runs in the **servlet container, around the `DispatcherServlet`**, for every request (static resources and errors too). It doesn't know which controller will handle the request.
- **`HandlerInterceptor`:** runs **inside the `DispatcherServlet` after handler mapping** (`preHandle`, `postHandle`, `afterCompletion`), and it sees the `HandlerMethod`.

**Correlation id → filter** (earliest, covers everything). **Per-endpoint key check → interceptor**, because it knows the handler and its annotations (or use Spring Security).

## Spring Boot|Labs Chapter 14 — Filters and interceptors|I2
### Answer
A filter:
1. reads `X-Correlation-Id`, or generates a UUID;
2. calls **`MDC.put("cid", id)`** and echoes the id in the response header;
3. calls `chain.doFilter(...)`;
4. calls **`MDC.remove("cid")` in `finally`**.

The log pattern includes `%X{cid}`, so every log line gets the id.

**Why clear it:** MDC is **thread-local** and servlet threads are **pooled**. Without the cleanup, the next request on that thread inherits a stale id (or `cid=null` lines appear when it's set too late).

## Spring Boot|Labs Chapter 14 — Filters and interceptors|I3
### Answer
**Order:** use `@Order` / `Ordered`, or a `FilterRegistrationBean` with `setOrder(...)`. A lower value runs first, as the outer filter.

**Why advice can't help:** `@RestControllerAdvice` is applied by the `DispatcherServlet`'s exception resolvers. A filter runs **outside** the `DispatcherServlet`, so its exceptions never reach the advice: they go to the container and Boot's `/error` (often a 500). Write the error response in the filter yourself.

## Spring Boot|Labs Chapter 14 — Filters and interceptors|K1
### Answer
**B.** a `HandlerInterceptor`. Only the interceptor gets the chosen `HandlerMethod`.

## Spring Boot|Labs Chapter 14 — Filters and interceptors|K2
### Answer
**B.** `cid=null`. The correlation filter is inside the access log and removes the id before the log line is written.

## Spring Boot|Labs Chapter 14 — Filters and interceptors|K3
### Answer
**B.** never sees it. Filters run outside the `DispatcherServlet`, where the advice lives.

## Spring Boot|Labs Chapter 15 — Plain SQL with JdbcClient|I1
### Answer
```java
Optional<Account> a = jdbc.sql("select * from account where number = :n")
    .param("n", n).query(Account.class).optional();   // or .list() / .single()

int rows = jdbc.sql("update account set status = :s where number = :n")
    .param("s", "FROZEN").param("n", n).update();

KeyHolder kh = new GeneratedKeyHolder();
jdbc.sql("insert into account(number, balance) values (:n, :b)")
    .param("n", n).param("b", b).update(kh, "id");
long id = kh.getKey().longValue();
```
Note that `.single()` throws if there are 0 rows, so use `.optional()` when the row may be missing.

## Spring Boot|Labs Chapter 15 — Plain SQL with JdbcClient|I2
### Answer
**Concatenation** lets input become **SQL**: `' OR 1=1 --` rewrites the `WHERE` clause and returns every account, and worse inputs can modify data.

A **named parameter** (`:owner`) is sent separately as a **bind value** of a `PreparedStatement`. It is never parsed as SQL, so it stays data. For `LIKE`, put the `%` in the **parameter value** (`"%" + name + "%"`), not around `:owner` inside quotes.

## Spring Boot|Labs Chapter 15 — Plain SQL with JdbcClient|I3
### Answer
`update()` **returns the number of affected rows**. **0 means nothing matched** (wrong number, or the condition failed), and there is **no exception**, so you must check it and answer 404 or 422.

**A withdrawal that never overdraws** is one atomic, conditional statement:
```sql
update account set balance = balance - :amt
 where number = :n and balance >= :amt
```
If 1 row changed it succeeded; 0 rows means insufficient funds (or an unknown account). There is no select-then-update race.

## Spring Boot|Labs Chapter 15 — Plain SQL with JdbcClient|K1
### Answer
**B.** 0. 0 rows matched, 0 rows changed. No exception, which is why you must check.

## Spring Boot|Labs Chapter 15 — Plain SQL with JdbcClient|K2
### Answer
**B.** nothing. Inside quotes `:pattern` is literal text, not a parameter.

## Spring Boot|Labs Chapter 15 — Plain SQL with JdbcClient|K3
### Answer
**B.** `"where number = :n"` + `.param("n", n)`. The value never becomes part of the SQL.

## Spring Boot|Labs Chapter 16 — JPA entities|I1
### Answer
It needs **`@Entity`** and an **`@Id`**, and the class must not be `final` (the provider subclasses it for proxies).

It needs a **no-arg constructor** (protected is fine) because the JPA provider creates instances **by reflection** when it loads rows, and creates **lazy proxies** as subclasses. Neither can call your constructor with arguments.

## Spring Boot|Labs Chapter 16 — JPA entities|I2
### Answer
- **`EnumType.STRING`** stores the name (`CURRENT`). The default `ORDINAL` stores the position (`1`), so inserting or reordering a constant **silently corrupts** existing rows.
- **`BigDecimal`** is exact decimal arithmetic. `double` is binary floating point (`0.1 + 0.2 != 0.3`), so money drifts. Map it with `precision`/`scale` (for example `numeric(19,2)`) and choose a `RoundingMode` explicitly.

## Spring Boot|Labs Chapter 16 — JPA entities|I3
### Answer
The generated id is **`null` until persist**, so an id-based `hashCode` changes after saving. The entity is then "lost" in a `HashSet` (`contains` returns false).

Two options:
1. `equals` compares ids **only when they are non-null** (`id != null && id.equals(other.getId())`), and `hashCode` returns a **constant** (for example `getClass().hashCode()`).
2. Use an immutable natural/business key, such as the account number.

Use `instanceof` rather than `getClass()` equality, because of Hibernate proxies.

## Spring Boot|Labs Chapter 16 — JPA entities|K1
### Answer
**B.** `1`. The default is `EnumType.ORDINAL`.

## Spring Boot|Labs Chapter 16 — JPA entities|K2
### Answer
**B.** false. The set put it in the bucket for `hash(null)`, then looks in the bucket for `hash(1)`.

## Spring Boot|Labs Chapter 16 — JPA entities|K3
### Answer
**B.** `BigDecimal` with `add`. `new BigDecimal("0.10").add(new BigDecimal("0.20"))` is exactly `0.30`.

## Spring Boot|Labs Chapter 17 — Repositories and query methods|I1
### Answer
**`JpaRepository<Account, Long>`** gives you CRUD (`save`, `findById`, `findAll`, `deleteById`, `count`, `existsById`), batch operations, `flush`, paging and sorting. Spring generates the implementation (a proxy) at startup.

A **derived query** is **parsed from the method name**. `findByCustomerIdAndBalanceGreaterThan(id, y)` becomes `where a.customerId = ?1 and a.balance > ?2` (`GreaterThan` is **exclusive**). The name is validated at startup, so a typo in a property fails the boot.

## Spring Boot|Labs Chapter 17 — Repositories and query methods|I2
### Answer
Switch to **`@Query`** when a name gets unreadable, or when you need joins, aggregates, projections or something the naming grammar can't express.

**JPQL** queries **entities and fields** (`select a from Account a where a.customer.id = :id`), is portable and checked at startup. **SQL** (`nativeQuery = true`) uses **tables and columns** and database-specific features. Using a table name like `accounts` in JPQL fails at startup.

## Spring Boot|Labs Chapter 17 — Repositories and query methods|I3
### Answer
**`@Modifying`** marks a `@Query` as an `UPDATE`/`DELETE` (run with `executeUpdate`). It is required, and it must run **inside a transaction**.

A bulk update goes straight to the database and **bypasses the persistence context**, so entities already loaded stay stale (still `ACTIVE`). **`clearAutomatically = true`** clears the context afterwards, so later reads re-fetch. **`flushAutomatically = true`** flushes pending changes before the update.

## Spring Boot|Labs Chapter 17 — Repositories and query methods|K1
### Answer
**A.** 1 account. Only 52000; `GreaterThan` excludes 15000.

## Spring Boot|Labs Chapter 17 — Repositories and query methods|K2
### Answer
**B.** fails at startup (no entity named `accounts`). JPQL needs the entity name `Account`.

## Spring Boot|Labs Chapter 17 — Repositories and query methods|K3
### Answer
**B.** ACTIVE. The bulk update bypassed the already-loaded object; `clearAutomatically = true` fixes it.

## Spring Boot|Labs Chapter 18 — Pagination and sorting|I1
### Answer
Add a **`Pageable`** parameter: `Page<Txn> findByAccountId(Long id, Pageable p)`, called with `PageRequest.of(page, size, Sort.by("bookedAt").descending().and(Sort.by("id")))`. Controllers can bind `Pageable` from `?page=&size=&sort=`.

**`Page`** gives the content plus `totalElements`, `totalPages`, `number` and `hasNext()`, which costs an **extra count query**. Pages start at **0**. Add a unique tie-breaker (`id`) for a stable order.

## Spring Boot|Labs Chapter 18 — Pagination and sorting|I2
### Answer
A **`Slice`** knows only its content and **whether there is a next slice** (it fetches `size + 1` rows). It runs **no count query**.

It's better for "load more" or infinite scroll on large tables, where `count(*)` is expensive and nobody needs the total.

## Spring Boot|Labs Chapter 18 — Pagination and sorting|I3
### Answer
An unchecked `sort` lets the client pick **any property**:
- an unknown one throws `PropertyReferenceException`, which becomes a **500**;
- sorting by sensitive fields leaks information;
- sorting by unindexed columns can force full scans.

**Whitelist** the allowed sort properties. Also **cap the page size** (`spring.data.web.pageable.max-page-size`, which defaults to 2000, so set something like 100) so nobody requests 20,000 rows.

## Spring Boot|Labs Chapter 18 — Pagination and sorting|K1
### Answer
**B.** rows 41–45. Page 0 = 1–20, page 1 = 21–40, page 2 = 41–45.

## Spring Boot|Labs Chapter 18 — Pagination and sorting|K2
### Answer
**A.** `Page`. Only `Page` needs the total.

## Spring Boot|Labs Chapter 18 — Pagination and sorting|K3
### Answer
**B.** 500 with a "No property" message. Spring Data fails on the unknown property and the client sees a 500.

## Spring Boot|Labs Chapter 19 — Projections and aggregations|I1
### Answer
Use **projections**:
- **Interface-based:** `interface TxnLine { String getDescription(); BigDecimal getAmount(); }`. A closed projection selects only those columns.
- **Class / record DTO:** `select new com.ledgerly.TxnLine(t.description, t.amount) from Txn t …`, or return the record type from a derived query.
- **Dynamic:** `<T> List<T> findByAccountId(Long id, Class<T> type)`.

Each one fetches only the needed columns, with no full entities and no dirty-checking overhead.

## Spring Boot|Labs Chapter 19 — Projections and aggregations|I2
### Answer
**Aggregate in the database:**
```sql
select new com.ledgerly.CategoryTotal(t.category, coalesce(sum(t.amount), 0))
from Txn t where t.account.id = :id group by t.category
```
**`SUM` over no rows returns `NULL`, not 0**, so wrap it in `coalesce` (or handle `null` in Java) before doing any arithmetic.

## Spring Boot|Labs Chapter 19 — Projections and aggregations|I3
### Answer
**Use native SQL** for database-specific features: window functions, CTEs, upserts, JSON operators, hints, or a hand-tuned query.

**What you give up:**
- portability;
- startup validation of entity and field names (table renames break at runtime);
- some conveniences, such as automatic count queries for paging (you supply `countQuery`) and mapping straight to entities and relationships.

## Spring Boot|Labs Chapter 19 — Projections and aggregations|K1
### Answer
**B.** null. SQL `SUM` over no rows is `NULL`.

## Spring Boot|Labs Chapter 19 — Projections and aggregations|K2
### Answer
**B.** only the getters' columns. Only `description` and `amount` are selected.

## Spring Boot|Labs Chapter 19 — Projections and aggregations|K3
### Answer
**B.** `txn` and `account_number`. Native SQL talks to the table directly.

## Spring Boot|Labs Chapter 20 — Entity relationships|I1
### Answer
The **`@ManyToOne` side owns the relationship**, because it holds the foreign key:
```java
// Account
@ManyToOne(fetch = FetchType.LAZY) @JoinColumn(name = "customer_id")
private Customer customer;
// Customer
@OneToMany(mappedBy = "customer")
private List<Account> accounts = new ArrayList<>();
```
Make `@ManyToOne` **LAZY**, because it defaults to EAGER.

## Spring Boot|Labs Chapter 20 — Entity relationships|I2
### Answer
**`mappedBy = "customer"`** tells JPA that the collection is the **inverse mirror** of `Account.customer`. Without it, JPA sees two separate relationships and creates a **surprise join table**. Only the owning side is written, so setting just `customer.getAccounts().add(a)` saves the account with a **`null` `customer_id`**.

A helper keeps both sides in sync:
```java
void addAccount(Account a) { accounts.add(a); a.setCustomer(this); }
```

## Spring Boot|Labs Chapter 20 — Entity relationships|I3
### Answer
Jackson follows customer → accounts → each account's customer → accounts … forever, giving a **`StackOverflowError`** (infinite recursion).

**Fix:** return **DTOs** (the best option, which also stops leaking entities). Alternatively, use `@JsonManagedReference` / `@JsonBackReference`, or `@JsonIgnore` on the back reference.

## Spring Boot|Labs Chapter 20 — Entity relationships|K1
### Answer
**B.** `account`. The "many" side holds the foreign key.

## Spring Boot|Labs Chapter 20 — Entity relationships|K2
### Answer
**B.** null. Only the owning side (`acc.customer`) is written.

## Spring Boot|Labs Chapter 20 — Entity relationships|K3
### Answer
**B.** two, plus a join table. Without `mappedBy` JPA maps it separately with a join table.

## Spring Boot|Labs Chapter 21 — Cascading and transactions|I1
### Answer
**`cascade = CascadeType.ALL`** (PERSIST, MERGE, REMOVE…) on `Customer.payees` propagates operations from the parent: saving the customer saves new payees.

**`orphanRemoval = true`** **deletes** a payee that is removed from the collection, instead of only nulling its foreign key.

Use both only for children that are truly owned by the parent, and never cascade REMOVE from a `@ManyToOne`.

## Spring Boot|Labs Chapter 21 — Cascading and transactions|I2
### Answer
The proxy opens **one transaction** around the method, so the debit and credit **commit together or roll back together**.

**Default rollback:** only **unchecked exceptions** (`RuntimeException`) and `Error`. A **checked exception commits** unless you set `rollbackFor = Exception.class`. **Catching and swallowing** an exception inside the method also means commit.

## Spring Boot|Labs Chapter 21 — Cascading and transactions|I3
### Answer
`@Transactional` is applied by a **proxy**. `this.payOne(row)` from the same class calls the target directly and never passes the proxy, so **no transaction** starts. Private methods are never proxied either.

**Fixes:**
- put `@Transactional` on the public entry method;
- move the method to **another bean**;
- use `TransactionTemplate` for per-row transactions (for example in a salary batch);
- inject the bean's own proxy (a last resort).

## Spring Boot|Labs Chapter 21 — Cascading and transactions|K1
### Answer
**B.** committed. Checked exceptions commit unless listed in `rollbackFor`.

## Spring Boot|Labs Chapter 21 — Cascading and transactions|K2
### Answer
**B.** with no transaction. The call never passes the proxy.

## Spring Boot|Labs Chapter 21 — Cascading and transactions|K3
### Answer
**A.** deleted. The orphan is deleted.

## Spring Boot|Labs Chapter 22 — The persistence context|I1
### Answer
**States:**
- **transient** (new, unknown to JPA);
- **managed** (in the persistence context);
- **detached** (the context closed, or the object was built outside it);
- **removed**.

A **managed** entity is **dirty-checked**: at flush, Hibernate compares it with the snapshot taken at load and issues an `UPDATE` (one, even after several changes). So inside a `@Transactional` method you don't need `save()`.

## Spring Boot|Labs Chapter 22 — The persistence context|I2
### Answer
The **persistence context** is an identity map scoped to the transaction (`EntityManager`). It holds **at most one instance per id**, so a repeated `findById(1)` is served from memory with **no extra select**, and the same row is always the same object (`==`).

## Spring Boot|Labs Chapter 22 — The persistence context|I3
### Answer
A **detached** entity was managed once (or carries an id from a web form) but isn't tracked now. Changes to it aren't saved.

- **`merge`** copies its state onto a **managed** instance (loading it if needed) and **returns that managed copy**. The argument stays detached.
- **Spring Data `save`** calls `persist` if the entity is new and `merge` otherwise, so **use the returned object**.

**Flush happens** before commit, before a JPQL query touching affected tables (`FlushMode.AUTO`), or on an explicit `flush()`. That's why constraint violations can appear only at commit.

## Spring Boot|Labs Chapter 22 — The persistence context|K1
### Answer
**B.** one `UPDATE`. Dirty checking writes the change.

## Spring Boot|Labs Chapter 22 — The persistence context|K2
### Answer
**A.** 1 select. The second call is served from the context.

## Spring Boot|Labs Chapter 22 — The persistence context|K3
### Answer
**B.** not saved. `detached` is still detached; only `m` is managed.

## Spring Boot|Labs Chapter 23 — Fetching and the N+1 problem|I1
### Answer
**N+1:** one query loads N parents, then touching a **lazy** association on each one fires **one more query per parent**: 1 + N selects.

**How to spot it:**
- the SQL log (`logging.level.org.hibernate.SQL=debug`), showing the same select repeated with different ids;
- Hibernate statistics (`hibernate.generate_statistics`);
- query-count assertions in tests;
- APM traces.

## Spring Boot|Labs Chapter 23 — Fetching and the N+1 problem|I2
### Answer
- **`JOIN FETCH`** in JPQL loads the parents and children in one query. It's explicit and per-use-case, but it multiplies rows and **can't be paged** safely with collections (Hibernate pages in memory).
- **`@EntityGraph(attributePaths = "accounts")`** on a repository method gives the same effect declaratively, with no JPQL.
- **`@BatchSize(size = 50)`** on the association stays lazy but loads children with `IN (…)` batches, giving 1 + N/50 queries. It **works with paging** and is a good global safety net.

**Pick:** fetch join or entity graph for a known screen, and batch size with paging or as a default.

## Spring Boot|Labs Chapter 23 — Fetching and the N+1 problem|I3
### Answer
**`LazyInitializationException`:** a lazy association is touched **after the persistence context closed**, for example in the controller or during JSON serialisation once the `@Transactional` service has returned.

**Open-session-in-view** (Boot's default, with a warning) keeps the session open through the web layer, which hides the error. But it runs **lazy queries outside transactions** (hidden N+1), holds a **DB connection for the whole request**, and blurs layers.

Teams set `spring.jpa.open-in-view=false` and **fetch what each use case needs in the service** (fetch joins and DTOs).

## Spring Boot|Labs Chapter 23 — Fetching and the N+1 problem|K1
### Answer
**B.** 201 (at most). 1 for the accounts + 1 per distinct customer (up to 200).

## Spring Boot|Labs Chapter 23 — Fetching and the N+1 problem|K2
### Answer
**B.** 1 + 4. 200 / 50 = 4 batch selects.

## Spring Boot|Labs Chapter 23 — Fetching and the N+1 problem|K3
### Answer
**B.** `LazyInitializationException`. The persistence context is closed.

## Spring Boot|Labs Chapter 24 — Spring Security basics|I1
### Answer
- **Authentication:** *who are you?* Credentials are verified.
- **Authorization:** *what may you do?*
- **401 Unauthorized:** not authenticated (missing or invalid credentials).
- **403 Forbidden:** authenticated, but not allowed (for example a USER calling `/admin/**`).

## Spring Boot|Labs Chapter 24 — Spring Security basics|I2
### Answer
Define a `SecurityFilterChain` bean:
```java
http.authorizeHttpRequests(a -> a
    .requestMatchers(HttpMethod.GET, "/rates").permitAll()
    .requestMatchers("/admin/**").hasRole("ADMIN")
    .requestMatchers("/accounts/**").authenticated()
    .anyRequest().denyAll());
```
Rules are checked **in order and the first match wins**. Put **specific matchers before general ones**, and **`anyRequest()` last**: Spring Security refuses matchers after it. A broad rule placed early hides later, stricter ones.

## Spring Boot|Labs Chapter 24 — Spring Security basics|I3
### Answer
CSRF abuses the browser's habit of **automatically sending cookies** with cross-site requests. A stateless API authenticated by an **`Authorization` header** (Bearer or Basic) can't be forged that way, because another site can't make the browser add that header. So CSRF is disabled there; otherwise every POST fails with 403.

**Keep CSRF** whenever authentication rides on **cookies**: session login, form apps, or a JWT stored in a cookie.

## Spring Boot|Labs Chapter 24 — Spring Security basics|K1
### Answer
**B.** 403. Authenticated, not authorized.

## Spring Boot|Labs Chapter 24 — Spring Security basics|K2
### Answer
**B.** 401. `/accounts/**` matched first.

## Spring Boot|Labs Chapter 24 — Spring Security basics|K3
### Answer
**B.** `ROLE_ADMIN`. `hasRole` prefixes `ROLE_`.

## Spring Boot|Labs Chapter 25 — Users from the database|I1
### Answer
You provide a **`UserDetailsService`** bean. Its `loadUserByUsername(username)` reads your user table and returns a `UserDetails` (username, **hashed** password, authorities, and enabled/locked flags), or throws `UsernameNotFoundException`.

The `DaoAuthenticationProvider` calls it, then calls **`PasswordEncoder.matches(raw, storedHash)`**. On success, the `Authentication` (with authorities) goes into the `SecurityContext`.

## Spring Boot|Labs Chapter 25 — Users from the database|I2
### Answer
Store only a **slow, salted, one-way hash**: **BCrypt** (or Argon2, scrypt or PBKDF2) through a `PasswordEncoder`. Usually that is `DelegatingPasswordEncoder` with a `{bcrypt}` prefix, so you can upgrade later.

- **SHA-256 is fast** (billions of guesses a second on GPUs) and unsalted unless you add a salt yourself, so rainbow tables and brute force work.
- **BCrypt** adds a random per-hash salt (the same password gives different hashes) and a tunable cost factor.
- **Plain text** is a breach waiting to happen.

Compare with `matches`, never `equals`.

## Spring Boot|Labs Chapter 25 — Users from the database|I3
### Answer
The same vague **"Bad credentials"** for both cases stops **username enumeration**, where an attacker learns which accounts exist (Spring hides `UsernameNotFoundException` by default through `hideUserNotFoundExceptions`).

**Never log:** passwords (raw or hashed), tokens, OTPs or PINs, or full card numbers or PANs. Log the username, the outcome and a correlation id instead.

## Spring Boot|Labs Chapter 25 — Users from the database|K1
### Answer
**B.** two different strings. A new random salt each time.

## Spring Boot|Labs Chapter 25 — Users from the database|K2
### Answer
**B.** `Bad credentials`. `hideUserNotFoundExceptions` is on by default.

## Spring Boot|Labs Chapter 25 — Users from the database|K3
### Answer
**B.** salted and deliberately slow. Salt defeats rainbow tables; slowness defeats brute force.

## Spring Boot|Labs Chapter 26 — JWT fundamentals|I1
### Answer
A JWT is `header.payload.signature`, with each part **base64url-encoded, without padding**.
- **Header:** `{"alg":"HS256","typ":"JWT"}`
- **Payload:** claims (`sub`, `iat`, `exp`, `roles`…)
- **Signature:** `HMAC-SHA256(secret, base64url(header) + "." + base64url(payload))`

**To verify:** recompute the HMAC over the first two parts with the shared secret, **compare in constant time**, then check the claims.

## Spring Boot|Labs Chapter 26 — JWT fundamentals|I2
### Answer
**No.** A normal (JWS) JWT is only **encoded and signed**. Anyone can base64-decode the payload and read it. The signature protects **integrity**, not secrecy.

- **OK in the payload:** the user id (`sub`), roles and scopes, `iat`, `exp`, `iss`, `aud`, `jti`.
- **Never:** PINs, passwords, balances or account lists, or sensitive personal data. (JWE can encrypt, but don't design around putting secrets in tokens.)

## Spring Boot|Labs Chapter 26 — JWT fundamentals|I3
### Answer
Check:
1. **The signature**, with the **expected, fixed algorithm**. Reject `alg: none` and algorithm swaps; never trust the header's `alg`.
2. **`exp`**: the token is valid only while `exp > now`, with small clock skew. Also check `nbf` if present.
3. **`iss` and `aud`**: it is your token, meant for this API.
4. Then use `sub` (and roles) to authorise.

Any failure means no authentication, so the response is 401.

## Spring Boot|Labs Chapter 26 — JWT fundamentals|K1
### Answer
**A.** read the claims. Base64 is not encryption.

## Spring Boot|Labs Chapter 26 — JWT fundamentals|K2
### Answer
**B.** rejects (bad signature). The recomputed HMAC no longer matches.

## Spring Boot|Labs Chapter 26 — JWT fundamentals|K3
### Answer
**B.** expired. The rule is `exp > now`; at `exp` it is expired.

## Spring Boot|Labs Chapter 27 — JWT login and the JWT filter|I1
### Answer
1. **`POST /auth/login`** with a username and password. The `AuthenticationManager` authenticates (`UserDetailsService` + `PasswordEncoder`), and the server returns a **signed JWT** (`sub`, roles, `exp` about 15 minutes).
2. **Every later request** sends `Authorization: Bearer <token>`.
3. The **JWT filter** verifies it, builds an `Authentication` and sets the `SecurityContext`.
4. The URL and method rules authorise, and the controller runs.

There is no HTTP session (`SessionCreationPolicy.STATELESS`).

## Spring Boot|Labs Chapter 27 — JWT login and the JWT filter|I2
### Answer
It is a `OncePerRequestFilter`, added to the **security chain** with `http.addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class)`. Don't annotate it with `@Component`, or Boot also registers it as a plain servlet filter and it runs twice.

It puts an **`Authentication`** (for example `UsernamePasswordAuthenticationToken(principal, null, authorities)`) into **`SecurityContextHolder`**, which lasts for this request only. Nothing goes in a session.

## Spring Boot|Labs Chapter 27 — JWT login and the JWT filter|I3
### Answer
- **Missing header:** just **continue the chain**. Public endpoints such as `/auth/login` must still work, and protected ones get a 401 from the entry point.
- **Expired or forged token:** don't authenticate (clear the context). Then either continue, so the rules answer 401, or write a 401 through the `AuthenticationEntryPoint`.

**Why not throw:** the filter runs **outside the `DispatcherServlet`**, so `@ControllerAdvice` can't map the exception. It ends as a 500 or Boot's error page.

## Spring Boot|Labs Chapter 27 — JWT login and the JWT filter|K1
### Answer
**B.** continue; the rules decide. Public endpoints (like `/auth/login`) must still work.

## Spring Boot|Labs Chapter 27 — JWT login and the JWT filter|K2
### Answer
**B.** 401. Nobody turned the token into a user.

## Spring Boot|Labs Chapter 27 — JWT login and the JWT filter|K3
### Answer
**B.** `SecurityContextHolder` (per request, stateless). STATELESS: no session, a fresh context per request.

## Spring Boot|Labs Chapter 28 — Roles and authorities|I1
### Answer
- An **authority** is any granted string (`GrantedAuthority`), for example `transfer:write`.
- A **role** is just an authority **with the `ROLE_` prefix** by convention (`ROLE_TELLER`): a coarse job function.

**`hasRole("TELLER")` adds the prefix** and checks for `ROLE_TELLER`. **`hasAuthority("TELLER")` checks the exact string**, so it fails for a role. Don't write `hasRole("ROLE_X")`.

## Spring Boot|Labs Chapter 28 — Roles and authorities|I2
### Answer
Use **`hasAuthority`** for **fine-grained permissions** that aren't roles: `transfer:write`, `report:read`, or OAuth scopes (`SCOPE_accounts`). For example, "only customers with an activated transfer permission may send money."

Use **`hasRole`** for job-function groups (TELLER, MANAGER). `hasAuthority("ROLE_X")` is the same check as `hasRole("X")`.

## Spring Boot|Labs Chapter 28 — Roles and authorities|I3
### Answer
**Authorities in the JWT:**
- **Gain:** no database lookup per request; stateless; works across services.
- **Cost:** the token is a **snapshot**. A removed permission keeps working **until the token expires**, which is why access tokens are short-lived and refresh re-reads the database. Tokens also grow.

**A role hierarchy** (`ROLE_ADMIN > ROLE_MANAGER > ROLE_TELLER`) makes higher roles **pass checks for lower roles**. It expands **roles only**, not unrelated authorities such as `report:read`.

## Spring Boot|Labs Chapter 28 — Roles and authorities|K1
### Answer
**B.** `hasRole("TELLER")`. `hasRole` adds `ROLE_`; `hasAuthority("TELLER")` looks for the bare string.

## Spring Boot|Labs Chapter 28 — Roles and authorities|K2
### Answer
**B.** 403. The hierarchy expands roles, not other authorities.

## Spring Boot|Labs Chapter 28 — Roles and authorities|K3
### Answer
**B.** still works until it expires. The token is a snapshot; that is why access tokens are short-lived.

## Spring Boot|Labs Chapter 29 — Method security|I1
### Answer
**`@EnableMethodSecurity`** makes Spring wrap beans with secured methods in an **AOP proxy**.
- **`@PreAuthorize("hasRole('TELLER')")`** evaluates SpEL **before** the call. A denial throws **`AccessDeniedException`**, which becomes 403.
- **`@PostAuthorize("returnObject.owner == authentication.name")`** runs **after** the method and can deny based on the result. Because the method already ran, use it **only for reads**.

Rules on the service protect REST, batch and message-listener callers alike.

## Spring Boot|Labs Chapter 29 — Method security|I2
### Answer
Reference a bean from SpEL:
```java
@PreAuthorize("@accountSecurity.isOwner(#accountId, authentication)")
public void close(Long accountId) { … }
```
`AccountSecurity` is a `@Component` that loads the account and compares its owner with `authentication.getName()`. You can also use a custom `PermissionEvaluator` with `hasPermission(...)`.

**Testing:**
- unit-test the bean;
- call the service in a Spring test with **`@WithMockUser(username = "asha", roles = "USER")`**, asserting `AccessDeniedException` for a non-owner and success for the owner;
- add MockMvc tests for the 403.

## Spring Boot|Labs Chapter 29 — Method security|I3
### Answer
The check is **proxy-based**, so it is skipped for:
- **self-invocation** (`this.close(3)`);
- private or final methods;
- objects created with `new` instead of by Spring;
- a missing **`@EnableMethodSecurity`**, in which case nothing is enforced.

**To avoid it:** secure the public service methods that outside callers use, move internal calls to another bean, and **write a test that proves the denial** happens.

## Spring Boot|Labs Chapter 29 — Method security|K1
### Answer
**B.** account closed. The internal call never goes through the proxy.

## Spring Boot|Labs Chapter 29 — Method security|K2
### Answer
**B.** `@PostAuthorize`. Only after the call is `returnObject` known.

## Spring Boot|Labs Chapter 29 — Method security|K3
### Answer
**B.** 403. `AccessDeniedException` is translated by the security filter into 403.

## Spring Boot|Labs Chapter 30 — Access and refresh tokens|I1
### Answer
- The **access token** is short-lived (5–15 minutes) and sent on **every** request. It is verified statelessly, and a stolen one is useful only briefly.
- The **refresh token** is long-lived (days), sent **only to `/auth/refresh`**, and stored server-side, so it **can be revoked**.

Together they keep the user logged in without re-entering the password, while limiting the damage of a leak.

## Spring Boot|Labs Chapter 30 — Access and refresh tokens|I2
### Answer
- **Rotation:** every `/auth/refresh` returns a **new** refresh token and marks the old one used or revoked.
- **Reuse detection:** if an already-used token comes in again, someone copied it. You can't tell the thief from the user, so **revoke the whole family** (all the user's refresh tokens) and force a login.
- **Storage:** keep only a **hash** (for example SHA-256) in the database, with the user, expiry, revoked flag and family id. Check `revoked` before `expired`, and make refresh tokens expire. On the client, use secure storage (an httpOnly secure cookie or the platform keychain).

## Spring Boot|Labs Chapter 30 — Access and refresh tokens|I3
### Answer
**Logout** means **revoking the refresh token(s)** on the server. The access token itself keeps working **until `exp`**: it's stateless, so nobody is asked.

**To cut off a stolen access token:**
- keep its lifetime short;
- **denylist its `jti`** (for example in Redis until `exp`);
- or keep a per-user **token version / "valid after" timestamp** that the filter checks;
- in an emergency, rotate the signing key (which logs everyone out).

## Spring Boot|Labs Chapter 30 — Access and refresh tokens|K1
### Answer
**A.** access token. The refresh token goes only to `/auth/refresh`.

## Spring Boot|Labs Chapter 30 — Access and refresh tokens|K2
### Answer
**B.** revoke all the user's refresh tokens. You cannot tell the thief from the user, so end the session for both.

## Spring Boot|Labs Chapter 30 — Access and refresh tokens|K3
### Answer
**B.** works until it expires. Stateless means nobody is asked; it simply expires.

## Spring Boot|Labs Chapter 31 — Security errors|I1
### Answer
- **401** means not authenticated. It comes from the **`AuthenticationEntryPoint`**, called by `ExceptionTranslationFilter` (or by the auth filters) when the user is anonymous or authentication failed.
- **403** means authenticated but not allowed. It comes from the **`AccessDeniedHandler`**, when an `AccessDeniedException` hits a known user.

## Spring Boot|Labs Chapter 31 — Security errors|I2
### Answer
Authentication and authorization failures happen in the **security filter chain, before the `DispatcherServlet`**, so `@ControllerAdvice` is never reached.

**To customise:**
```java
http.exceptionHandling(e -> e
    .authenticationEntryPoint(problemJsonEntryPoint)
    .accessDeniedHandler(problemJsonDeniedHandler));
```
Write a `ProblemDetail` JSON in both, and wire the entry point into `httpBasic(...)` / `oauth2ResourceServer(...)` too. Don't leak the reason (for example "user not found") in a 401.

## Spring Boot|Labs Chapter 31 — Security errors|I3
### Answer
A `@PreAuthorize` denial throws `AccessDeniedException` **inside the controller call**, so it **does** reach MVC's exception handling. A catch-all **`@ExceptionHandler(Exception.class)`** grabs it and returns **500 instead of 403**.

**Fix:** add a more specific handler for `AccessDeniedException` (and `AuthenticationException`) that **re-throws** it, so `ExceptionTranslationFilter` produces the 403/401, or that returns a 403 `ProblemDetail` itself.

## Spring Boot|Labs Chapter 31 — Security errors|K1
### Answer
**B.** the `AuthenticationEntryPoint`. The advice is never reached.

## Spring Boot|Labs Chapter 31 — Security errors|K2
### Answer
**B.** 403. Known user, missing permission.

## Spring Boot|Labs Chapter 31 — Security errors|K3
### Answer
**B.** 500. The catch-all wins unless a more specific handler re-throws.

## Spring Boot|Labs Chapter 32 — Caching|I1
### Answer
**`@EnableCaching`** plus a `CacheManager` (a `ConcurrentMap` by default; Caffeine or Redis in practice). A **proxy** intercepts annotated methods:
- **`@Cacheable("rates")`**: on a hit, return the cached value **without running the method**; on a miss, run it and store the result.
- **`@CachePut`**: **always runs** the method and updates the entry.
- **`@CacheEvict`**: removes the entry (or `allEntries = true`), for example after an update.

Without `@EnableCaching`, nothing is cached.

## Spring Boot|Labs Chapter 32 — Caching|I2
### Answer
**Default key:** **all parameters** (a `SimpleKey`). So `statement(1, month, "pdf")` and `"csv"` are separate entries.

**Customise:**
- `key = "#currency"` or a `KeyGenerator`;
- **`condition`** (evaluated before the call: whether to use the cache);
- **`unless = "#result == null"`** (evaluated after: whether to store).

**What goes wrong:**
- a key that **misses a parameter** returns wrong data for different inputs;
- per-user data keyed **without the user id** leaks between users;
- key objects without proper `equals`/`hashCode`;
- caching `null`s or errors.

## Spring Boot|Labs Chapter 32 — Caching|I3
### Answer
**Keep it fresh:**
- set a **TTL** and a size bound in the provider (Caffeine `expireAfterWrite`, Redis TTL) to match how fresh the data must be;
- **evict or put on writes**;
- cache only data that is immutable or changes slowly: **last month's** statement yes, **this month's** no.

**Traps:**
- no `@EnableCaching`;
- **self-invocation** skips the cache;
- local caches **diverge across instances** (use Redis or short TTLs);
- unbounded caches cause OOM;
- callers mutating cached objects.

## Spring Boot|Labs Chapter 32 — Caching|K1
### Answer
**B.** 1. Hits come from memory.

## Spring Boot|Labs Chapter 32 — Caching|K2
### Answer
**B.** `@CachePut`. `@Cacheable` skips the method on a hit.

## Spring Boot|Labs Chapter 32 — Caching|K3
### Answer
**B.** two builds. The default key includes `format`, so pdf and csv are different entries.

## Spring Boot|Labs Chapter 33 — Transactions and locking|I1
### Answer
**Lost update:** two transactions read the same balance and both write. The second overwrites the first's change.

- **Optimistic:** a **`@Version`** column, with the update running `… WHERE id = ? AND version = ?`. The stale writer matches 0 rows and gets an **`OptimisticLockException`**. No locks are held.
- **Pessimistic:** **`SELECT … FOR UPDATE`** (`@Lock(PESSIMISTIC_WRITE)`). The row is **locked until commit**, and other writers wait.

`@Transactional` alone does **not** prevent the race.

## Spring Boot|Labs Chapter 33 — Transactions and locking|I2
### Answer
- **Optimistic** when conflicts are **rare** and a retry is cheap, such as most user edits.
- **Pessimistic** for **hot rows** with constant conflicts (the busiest account, 50 updates a second) or when retries are costly.

**Handling an optimistic conflict:**
- for system operations, **retry the whole operation in a new transaction**, with capped attempts and backoff;
- for a user edit, return **409/412** and let them reload;
- **never retry business errors** such as insufficient funds.

## Spring Boot|Labs Chapter 33 — Transactions and locking|I3
### Answer
**Isolation** is what a transaction can see of others' uncommitted or concurrent work:
- READ UNCOMMITTED: dirty reads possible;
- **READ COMMITTED** (PostgreSQL's default): no dirty reads, but a repeated read can change;
- REPEATABLE READ;
- SERIALIZABLE: as if transactions ran one at a time.

**Propagation** is what happens when a transactional method calls another:
- **REQUIRED** (the default) joins the current transaction;
- **REQUIRES_NEW** suspends the outer transaction and runs **its own**, which commits or rolls back independently. For example, an audit row stays even if the transfer rolls back;
- also MANDATORY, NESTED (a savepoint) and others.

## Spring Boot|Labs Chapter 33 — Transactions and locking|K1
### Answer
**B.** the second gets an optimistic locking exception. Its `WHERE version = 3` matches nothing.

## Spring Boot|Labs Chapter 33 — Transactions and locking|K2
### Answer
**B.** pessimistic lock. With constant conflicts, optimistic retries keep failing; queueing is cheaper.

## Spring Boot|Labs Chapter 33 — Transactions and locking|K3
### Answer
**B.** stays. It committed independently.

## Spring Boot|Labs Chapter 34 — AOP|I1
### Answer
- **Aspect:** a class holding cross-cutting logic (`@Aspect` **+ `@Component`**).
- **Pointcut:** *where* it applies, for example `@annotation(Audited)` or `execution(* com.ledgerly.service..*(..))`.
- **Advice:** *what and when*: `@Before`, `@AfterReturning`, `@AfterThrowing`, `@After`, `@Around`.

Use **`@Around`** when you must control the call: time it, change arguments or the result, retry, or skip it. It must call **`pjp.proceed()`, return its value, and let exceptions propagate**.

## Spring Boot|Labs Chapter 34 — AOP|I2
### Answer
At startup, an auto-proxy `BeanPostProcessor` wraps each matching bean in a **runtime proxy**. Callers go proxy → advice → target.

- **JDK dynamic proxy:** implements the bean's **interfaces**, so it needs an interface and only intercepts interface methods.
- **CGLIB:** generates a **subclass**, so it works without an interface, but it **can't override `final`** methods or classes.

Spring Boot defaults to **CGLIB** (`proxyTargetClass = true`).

## Spring Boot|Labs Chapter 34 — AOP|I3
### Answer
**Self-invocation** (`this.transfer()`) calls the target directly, never the proxy. A **final or private method** can't be overridden by the CGLIB subclass. Either way the aspect is **skipped silently**.

The same limits apply to every proxy-based feature: **`@Transactional`, `@Async`, `@Cacheable`, `@PreAuthorize`, `@Retryable`**. Fixes: move the method to another bean, or use AspectJ weaving if you truly need it.

## Spring Boot|Labs Chapter 34 — AOP|K1
### Answer
**B.** `@Around`. Only `@Around` controls `proceed()`.

## Spring Boot|Labs Chapter 34 — AOP|K2
### Answer
**B.** none. `this.` never reaches the proxy.

## Spring Boot|Labs Chapter 34 — AOP|K3
### Answer
**A.** a CGLIB subclass. Boot sets `proxyTargetClass=true`; JDK proxies need an interface.

## Spring Boot|Labs Chapter 35 — Calling other services with RestClient|I1
### Answer
Build it from the auto-configured `RestClient.Builder` with a `baseUrl`, then:
```java
ScreenResult r = rest.get().uri("/screen/{name}", name)
    .retrieve()
    .onStatus(HttpStatusCode::is4xxClientError,
        (req, res) -> { throw new PayeeRejectedException(res.getStatusCode()); })
    .onStatus(HttpStatusCode::is5xxServerError,
        (req, res) -> { throw new SanctionsUnavailableException(); })
    .body(ScreenResult.class);
```
Without `onStatus`, it throws `RestClientResponseException` subclasses. Map these to **your own exceptions**, and then to your own `ProblemDetail`. Use `{name}` URI variables, not string concatenation.

## Spring Boot|Labs Chapter 35 — Calling other services with RestClient|I2
### Answer
**Timeouts:** with no timeout, a slow partner **holds your request threads**. The pool runs out and your whole service goes down (a cascading failure). Set **connect and read timeouts** on the request factory.

**Safe to retry:** idempotent calls (GET, PUT with the same body) on **transient** failures (503, timeouts, connection resets), with **capped attempts and backoff**. **Never retry** a 4xx, and never blindly retry a **non-idempotent POST** (money, `/reports`): it may already have arrived. Resend only with the **same idempotency key**.

## Spring Boot|Labs Chapter 35 — Calling other services with RestClient|I3
### Answer
Use **`@RestClientTest`** (or bind to the builder) with **`MockRestServiceServer`**. It **expects** the requests (URL, method, body) and returns canned responses, including 4xx/5xx and slow responses, **without opening a port**.

Alternatives: WireMock (a real HTTP stub) or contract tests. Unit-test the error-to-exception mapping separately.

## Spring Boot|Labs Chapter 35 — Calling other services with RestClient|K1
### Answer
**A.** retry a few times. A GET is safe to repeat; cap the attempts.

## Spring Boot|Labs Chapter 35 — Calling other services with RestClient|K2
### Answer
**B.** no, it may already have arrived. The partner may have filed it; resend only with the same idempotency key.

## Spring Boot|Labs Chapter 35 — Calling other services with RestClient|K3
### Answer
**A.** `MockRestServiceServer`. `FakeSanctions` is a real server on a port.

## Spring Boot|Labs Chapter 36 — Actuator|I1
### Answer
Actuator gives production endpoints: **`health`**, `info`, **`metrics`** / `prometheus`, `env`, `beans`, `conditions`, `loggers`, `threaddump`, `heapdump` and others.

**To expose them safely:**
- expose only what you need: `management.endpoints.web.exposure.include=health,info,prometheus`, **never `*`**;
- show health details only `when-authorized`;
- put them on a separate management port or internal network, and secure them with Spring Security;
- treat `env` and `heapdump` as dangerous, because they can **leak secrets**. A status-only `/actuator/health` is safe to expose publicly.

## Spring Boot|Labs Chapter 36 — Actuator|I2
### Answer
**Custom health check:** a `@Component` implementing **`HealthIndicator`** whose `health()` returns `Health.up()` or `Health.down().withDetail("gateway", "timeout").build()`.

- **Liveness:** "is the app itself alive?" (not deadlocked or broken). If it fails, Kubernetes **restarts** the pod.
- **Readiness:** "can it take traffic now?" (warming up, or a dependency is down). If it fails, the pod is **taken out of the load balancer**.

External dependencies (database, payment gateway) belong in **readiness, never liveness**: restarting healthy pods won't fix the partner. The probes are `/actuator/health/liveness` and `/actuator/health/readiness` (auto-enabled on Kubernetes).

## Spring Boot|Labs Chapter 36 — Actuator|I3
### Answer
Inject a **`MeterRegistry`**:
```java
Counter.builder("ledgerly.transfers").tag("outcome", "success")
    .register(registry).increment();
```
Use a **`Timer`** (or `@Timed` / the Observation API) for durations and a **`Gauge`** for current values. Exports go to `/actuator/prometheus`.

Use **one metric name with low-cardinality tags** (`outcome`, `channel`). **Never tag with ids** (account or customer ids): it explodes the number of time series.

## Spring Boot|Labs Chapter 36 — Actuator|K1
### Answer
**B.** stop sending them traffic until it's back. Restarting healthy pods doesn't fix the partner.

## Spring Boot|Labs Chapter 36 — Actuator|K2
### Answer
**A.** `/actuator/health` (status only). `env` can leak secrets.

## Spring Boot|Labs Chapter 36 — Actuator|K3
### Answer
**A.** one counter `ledgerly.transfers` with tag `outcome`. One name, a small fixed set of tag values; ids would explode the number of series.

## Spring Boot|Labs Chapter 37 — Events and scheduling|I1
### Answer
`publisher.publishEvent(new TransferCompleted(...))`. By default, **`@EventListener`** methods run **synchronously, in the same thread and transaction**. So an SMS would be sent even if the transfer **later rolls back**.

**`@TransactionalEventListener(phase = AFTER_COMMIT)`** runs only **after a successful commit**, so no SMS goes out for a rolled-back transfer. Note that it runs outside the original transaction: its failure can't undo the transfer, and database writes in it need `REQUIRES_NEW`.

## Spring Boot|Labs Chapter 37 — Events and scheduling|I2
### Answer
**`@Async`** (it needs **`@EnableAsync`**) runs the method on **another thread** through a proxy. The caller doesn't wait; it gets `void` or a `CompletableFuture`.

**Watch out for:**
- configuring a **bounded** `ThreadPoolTaskExecutor` (core and max size, queue capacity) and deciding what happens when it's full;
- exceptions from `void` methods are **lost** unless you set an `AsyncUncaughtExceptionHandler`;
- **no propagation** of the transaction or security context;
- self-invocation skips it;
- graceful shutdown.

## Spring Boot|Labs Chapter 37 — Events and scheduling|I3
### Answer
**`@EnableScheduling`** + `@Scheduled(cron = "0 0 1 * * *", zone = "Asia/Kolkata")`, or `fixedDelay` (waits for the previous run to **finish**) / `fixedRate` (counts from the previous **start**).

**On several instances, every instance runs every schedule**, so interest gets posted three times on three pods. Fixes:
- a **distributed lock** (for example ShedLock on a database table);
- leader election;
- run the job once as a separate worker or Kubernetes `CronJob`.

**Also make the job idempotent**, for example with a unique constraint per account per day.

## Spring Boot|Labs Chapter 37 — Events and scheduling|K1
### Answer
**A.** is sent anyway. It ran inside the transaction, before the rollback.

## Spring Boot|Labs Chapter 37 — Events and scheduling|K2
### Answer
**B.** `fixedDelay`. `fixedRate` counts from the previous *start*.

## Spring Boot|Labs Chapter 37 — Events and scheduling|K3
### Answer
**B.** three times. Each pod runs its own scheduler; use a lock.

## Spring Boot|Labs Chapter 38 — Project: the transfers service|I1
### Answer
**`POST /transfers`**, with:
- a body `TransferRequest(from, to, amount, remark)`, validated: required fields, `amount > 0` as a `BigDecimal` with scale 2, `from ≠ to`;
- an **`Idempotency-Key`** header.

On success: **201 Created** + `Location: /transfers/{id}` + a `TransferResponse` DTO (id, status, amount, timestamps).

Errors as `ProblemDetail`:
- **400** for validation;
- **404** (or 403 for others' accounts) for an unknown account;
- **422** for insufficient funds or a limit exceeded;
- **409** when an idempotency key is reused with a different body.

## Spring Boot|Labs Chapter 38 — Project: the transfers service|I2
### Answer
Use **one `@Transactional` service method**:
1. **Lock both account rows** (`PESSIMISTIC_WRITE`) **in a fixed order** (sorted by account number), so A→B and B→A can't **deadlock**.
2. Check the balance.
3. Debit, credit, and write the ledger entries.
4. Commit.

**Partial failure:** if the credit throws, the **whole transaction rolls back** and the debit is undone. **Don't catch** that exception inside the transaction. Optimistic `@Version` with a retry is the alternative for low contention.

## Spring Boot|Labs Chapter 38 — Project: the transfers service|I3
### Answer
**Double-submit:** the client sends a unique **`Idempotency-Key`** per logical transfer.
- Store the key (with a **unique constraint**), a hash of the request and the result **in the same transaction**.
- A repeat with the same key and body returns the **stored response** (200 with the original transfer).
- The same key with a different body is rejected.

"Same amount" is not idempotency.

**Tests:**
- unit tests for the rules;
- a repository/integration test (Testcontainers);
- a **rollback test** (the credit fails, so the debit is undone);
- a **concurrency test** (many threads with a `CountDownLatch` on the same accounts, with final balances asserted);
- a repeat-key test;
- MockMvc tests for the statuses.

## Spring Boot|Labs Chapter 38 — Project: the transfers service|K1
### Answer
**A.** 1000.00. The exception rolls back the whole transaction.

## Spring Boot|Labs Chapter 38 — Project: the transfers service|K2
### Answer
**B.** 200, the original transfer. The client gets the same answer as the first time.

## Spring Boot|Labs Chapter 38 — Project: the transfers service|K3
### Answer
**A.** deadlock. Lock in a fixed order to avoid it.

## Spring Boot|Labs Chapter 39 — Project: secure transfers|I1
### Answer
`/auth/login` issues a JWT with `sub` and roles (CUSTOMER, TELLER, AUDITOR). A stateless `SecurityFilterChain` validates it (a custom JWT filter or `oauth2ResourceServer().jwt()`).

- **URL rules** handle **coarse areas by role**: `/auth/**` permitAll, `/audit/**` hasRole AUDITOR, everything else authenticated.
- **Method security** (`@PreAuthorize` / `@PostAuthorize` on services) handles rules that depend on **the data**: ownership and amounts.

## Spring Boot|Labs Chapter 39 — Project: secure transfers|I2
### Answer
For every account id the client sends, **load the account and compare its owner with the authenticated user** (`authentication.getName()`), for example with `@PreAuthorize("@accountSecurity.owns(#req.from(), authentication)")`.

You can't trust the id because it is **client input**: anyone can put someone else's `ACC-1` in the body. That is an **IDOR** (insecure direct object reference). Being logged in proves identity, not ownership. Answer **403** (not 404) for accounts that aren't yours or don't exist, so you don't reveal which ones exist. Don't use `@PostAuthorize` on writes.

## Spring Boot|Labs Chapter 39 — Project: secure transfers|I3
### Answer
Use **MockMvc + spring-security-test** and cover:
- no token → **401**;
- an expired or forged token → **401**;
- a valid token with the wrong role (a customer calling `/audit/**`) → **403**;
- a customer using another customer's account → **403**;
- the owner → **201**.

Use `@WithMockUser` for service-level method-security tests.

**401** means *not authenticated* (we don't know who you are). **403** means *authenticated but not allowed*.

## Spring Boot|Labs Chapter 39 — Project: secure transfers|K1
### Answer
**B.** the money moves. The URL rule only knows "a customer may POST".

## Spring Boot|Labs Chapter 39 — Project: secure transfers|K2
### Answer
**A.** the URL rules. A whole area, by role.

## Spring Boot|Labs Chapter 39 — Project: secure transfers|K3
### Answer
**B.** `@PostAuthorize`. It sees `returnObject`.

## Spring Boot|Labs Chapter 40 — Interview: Spring core|I2
### Answer
Boot loads the auto-configuration classes listed in each starter's **`AutoConfiguration.imports`**, **after** your own beans. Each one is guarded by **conditions**: `@ConditionalOnClass` (is the library there?), **`@ConditionalOnMissingBean`** (did you define one?) and `@ConditionalOnProperty`.

**To override:**
- **define your own bean**, and the default **backs off** (your `FxRates` → one bean);
- set properties (`spring.datasource.*`);
- or exclude the class (`@SpringBootApplication(exclude = …)` / `spring.autoconfigure.exclude`).

**`--debug`** prints the condition report that explains why.

## Spring Boot|Labs Chapter 40 — Interview: Spring core|I3
### Answer
**Profiles** choose which `application-{profile}` files and `@Profile` beans are active. **`@ConfigurationProperties`** binds a prefix onto a **typed, validated record**.

Together: the base file sets `ledgerly.transfer.daily-limit=200000`, and `application-prod` overrides **only the keys that differ** (`100000`). The **same record** gets the right values per environment, while env vars and command-line args still win.

**What goes wrong:**
- a typo silently falls back to a default (so add `@Validated` + `@NotNull` to fail at startup);
- the record isn't registered without `@ConfigurationPropertiesScan` / `@EnableConfigurationProperties`.

## Spring Boot|Labs Chapter 40 — Interview: Spring core|I4
### Answer
**`@Transactional`** on a public service method makes Spring's **proxy** start a transaction before the call (taking a connection, autocommit off). It **commits** after the method returns and **rolls back on a `RuntimeException`/`Error`**. In a transfer, the debit and credit are **atomic**.

**Two silent failures:**
1. **Self-invocation** (`this.transfer()` from the same class) or a private method: no proxy, so **no transaction**.
2. A **checked exception** (or one you catch and swallow): it **commits** the debit by default. Fix with `rollbackFor = Exception.class` or by rethrowing an unchecked exception.

Neither throws an error, so they are easy to miss.

## Spring Boot|Labs Chapter 40 — Interview: Spring core|K1
### Answer
**B.** the default behaviour plus a concrete example. Behaviour plus an example beats a definition.

## Spring Boot|Labs Chapter 40 — Interview: Spring core|K2
### Answer
**A.** self-invocation; a checked exception doesn't roll back. Both are silent: no error, just no transaction behaviour.

## Spring Boot|Labs Chapter 40 — Interview: Spring core|K3
### Answer
**A.** 1. The default backs off.

## Spring Boot|Labs Chapter 41 — Interview: data and web|I1
### Answer
**Flow:**
1. Client → **filters** (security/JWT, correlation id) → **`DispatcherServlet`** → handler mapping → argument binding and **validation**.
2. **Controller** → **service** (`@Transactional`) → **repository** → Hibernate → JDBC pool (Hikari) → **database**.
3. Back: entity → **DTO** → Jackson → response.

**Status codes:**
- 200 read; **201 + `Location`** create; 204 delete;
- 400 validation; 401/403 security; 404 unknown; 409 conflict; **422** business rule;
- 500 unexpected, with no internals in the body.

**Error bodies:** one **`ProblemDetail`** shape via `@RestControllerAdvice` (extending `ResponseEntityExceptionHandler`), plus the security entry point and denied handler for 401/403.

## Spring Boot|Labs Chapter 41 — Interview: data and web|I2
### Answer
- **Entity states:** transient, **managed** (dirty-checked, auto-flushed, no `save` needed), detached (`merge` returns the managed copy), removed.
- **N+1:** a lazy association loaded once per row gives 1 + N queries. Fix it with a **fetch join / `@EntityGraph`** (a known screen) or **`@BatchSize`** (with paging), and keep **open-in-view off**.
- **Transactions** sit on the service and define the unit of work. They roll back on unchecked exceptions and are proxy-based.
- **Locking:** **`@Version`** (optimistic, rare conflicts, retry or 409) vs **`FOR UPDATE`** (pessimistic, hot rows). Lock in a fixed order to avoid deadlocks.

## Spring Boot|Labs Chapter 41 — Interview: data and web|I3
### Answer
**Validation:**
- Bean Validation on request DTOs with **`@Valid`**: a failure throws `MethodArgumentNotValidException`, which gives a 400 with field errors;
- on path and query params, **built-in method validation** throws `HandlerMethodValidationException`, also a 400;
- business rules live in the **service** and give a 422.

**Web-layer tests:**
- **`@WebMvcTest`** + **MockMvc**, with the service mocked (`@MockitoBean` in Boot 3.4+ / 4). Assert the status, JSON and `ProblemDetail` fields, and cover the 400/404/422 paths;
- security with spring-security-test (401/403);
- a few full `@SpringBootTest` end-to-end tests.

## Spring Boot|Labs Chapter 41 — Interview: data and web|I4
### Answer
1. **Login:** `POST /auth/login` → `AuthenticationManager` (`UserDetailsService` + BCrypt) → a signed short-lived JWT (`sub`, roles, `exp`), optionally with a refresh token.
2. **Each request:** `Bearer` token → **JWT filter** (checks the signature, `alg` and `exp`) → `Authentication` in the **`SecurityContext`** (stateless).
3. **Authorisation:** URL rules (by role) → **`@PreAuthorize`** on services (roles + **ownership**).

**401** (no or invalid token): the **`AuthenticationEntryPoint`**. **403** (a known user who isn't allowed, for example Asha asking for Ravi's record): **`AccessDeniedException`** → `AccessDeniedHandler`. Keep a catch-all `@ExceptionHandler` from turning the 403 into a 500.

## Spring Boot|Labs Chapter 41 — Interview: data and web|K3
### Answer
**B.** 403. Known user, not allowed.

## Spring Boot|Concept checks — Ch 1 · Maven / pom|C1
### Answer
**B.** The driver must be there when the app runs, but no code compiles against it, so `runtime` is enough.

## Spring Boot|Concept checks — Ch 1 · Maven / pom|C2
### Answer
**B.** The Boot parent imports dependency management for every starter, so the version is chosen to match your Boot release.

## Spring Boot|Concept checks — Ch 2 · first Spring Boot app|C1
### Answer
**B.** Component scanning starts at the main class's package, so `com.shelf.web` isn't scanned and no handler exists for the path.

## Spring Boot|Concept checks — Ch 2 · first Spring Boot app|C2
### Answer
**B.** The return value goes through an HTTP message converter; with the web starter that is Jackson, configured automatically.

## Spring Boot|Concept checks — Ch 3 · beans / singleton|C1
### Answer
**B.** A singleton is one object shared by all threads; `lookups++` is read, add, write, so concurrent calls can overwrite each other.

## Spring Boot|Concept checks — Ch 3 · beans / singleton|C2
### Answer
**C.** Unless you say otherwise, Spring creates one instance per application context.

## Spring Boot|Concept checks — Ch 4 · Dependency injection|C1
### Answer
**B.** Since Spring 4.3, a class with a single constructor is autowired through it without the annotation.

## Spring Boot|Concept checks — Ch 4 · Dependency injection|C2
### Answer
**B.** Spring throws `NoUniqueBeanDefinitionException` because two beans match one injection point.

## Spring Boot|Concept checks — Ch 5 · Configuration and profiles|C1
### Answer
**B.** Profile-specific files override the default file for the same key.

## Spring Boot|Concept checks — Ch 5 · Configuration and profiles|C2
### Answer
**B.** OS environment variables rank above `application.properties`, and relaxed binding maps `LIBRARY_MAXHOLDS` to `library.max-holds`.

## Spring Boot|Concept checks — Ch 6 · How auto-configuration works|C1
### Answer
**B.** The condition sees your bean and skips creating the default.

## Spring Boot|Concept checks — Ch 6 · How auto-configuration works|C2
### Answer
**B.** Auto-configurations guarded by `@ConditionalOnClass` only apply when those classes are on the classpath.

## Spring Boot|Concept checks — Ch 7 · The bean lifecycle|C1
### Answer
**B.** The object must exist before it can be injected into, and `@PostConstruct` runs once injection is done.

## Spring Boot|Concept checks — Ch 7 · The bean lifecycle|C2
### Answer
**B.** Destroy callbacks run once, as the container shuts down.

## Spring Boot|Concept checks — Ch 8 · How Spring handles requests|C1
### Answer
**B.** `DispatcherServlet` is the front controller; it asks the handler mappings which method fits.

## Spring Boot|Concept checks — Ch 8 · How Spring handles requests|C2
### Answer
**B.** The path matches but the method doesn't, so Spring returns 405 with an `Allow` header.

## Spring Boot|Concept checks — Ch 9 · Requests and responses|C1
### Answer
**B.** 7 is part of the path; `format=short` is in the query string.

## Spring Boot|Concept checks — Ch 9 · Requests and responses|C2
### Answer
**B.** `ResponseEntity.created(uri).body(...)` sets the status, the header and the body together.

## Spring Boot|Concept checks — Ch 10 · Layers and DTOs|C1
### Answer
**B.** Jackson serializes every readable property; a DTO with only safe fields avoids the leak.

## Spring Boot|Concept checks — Ch 10 · Layers and DTOs|C2
### Answer
**B.** Business rules belong in the service, so every caller gets them, whatever the entry point.

## Spring Boot|Concept checks — Ch 11 · Updating and deleting|C1
### Answer
**B.** PUT replaces the resource with the given state, so repeating it changes nothing more.

## Spring Boot|Concept checks — Ch 11 · Updating and deleting|C2
### Answer
**B.** 204 says the request succeeded and there is nothing to send back.

## Spring Boot|Concept checks — Ch 12 · Validating input|C1
### Answer
**B.** Bean Validation only runs when `@Valid` (or `@Validated`) asks for it.

## Spring Boot|Concept checks — Ch 12 · Validating input|C2
### Answer
**B.** A `MethodArgumentNotValidException` is raised and Spring maps it to 400.

## Spring Boot|Concept checks — Ch 13 · Handling errors|C1
### Answer
**B.** Advice applies to all controllers, so the mapping lives in one place.

## Spring Boot|Concept checks — Ch 13 · Handling errors|C2
### Answer
**A.** The advice's `@ExceptionHandler` catches it and sets 404.

## Spring Boot|Concept checks — Ch 14 · Filters and interceptors|C1
### Answer
**A.** Filters run around the whole servlet request, before and outside Spring MVC's routing.

## Spring Boot|Concept checks — Ch 14 · Filters and interceptors|C2
### Answer
**B.** Filters wrap the servlet request before `DispatcherServlet` (and its interceptors) ever see it.

## Spring Boot|Concept checks — Ch 15 · Plain SQL with JdbcClient|C1
### Answer
**B.** Bound values are never parsed as SQL, so input can't change the query.

## Spring Boot|Concept checks — Ch 15 · Plain SQL with JdbcClient|C2
### Answer
**B.** `optional()` wraps zero or one row in an `Optional`.

## Spring Boot|Concept checks — Ch 16 · JPA entities|C1
### Answer
**A.** JPA needs an identifier and a way to instantiate the class before filling it from a row.

## Spring Boot|Concept checks — Ch 16 · JPA entities|C2
### Answer
**B.** The database generates the identity value, so Hibernate must insert the row to get it.

## Spring Boot|Concept checks — Ch 17 · Repositories and query methods|C1
### Answer
**B.** Derived query methods are parsed from their names when the repository is created.

## Spring Boot|Concept checks — Ch 17 · Repositories and query methods|C2
### Answer
**B.** Spring Data validates derived queries when it builds the repository bean, so the app fails to start.

## Spring Boot|Concept checks — Ch 18 · Pagination and sorting|C1
### Answer
**B.** Spring Data binds `page`, `size` and `sort`.

## Spring Boot|Concept checks — Ch 18 · Pagination and sorting|C2
### Answer
**B.** A unique tie-breaker gives a stable, repeatable order.

## Spring Boot|Concept checks — Ch 19 · Projections and aggregations|C1
### Answer
**B.** For closed projections Spring Data builds a query that selects just the projected properties.

## Spring Boot|Concept checks — Ch 19 · Projections and aggregations|C2
### Answer
**B.** The database aggregates far fewer bytes than shipping every row to Java.

## Spring Boot|Concept checks — Ch 20 · Entity relationships|C1
### Answer
**B.** The `mappedBy` side is the inverse; the `@ManyToOne` side maps the `member_id` column.

## Spring Boot|Concept checks — Ch 20 · Entity relationships|C2
### Answer
**A.** mappedBy points to the owning field on the other entity.

## Spring Boot|Concept checks — Ch 21 · Cascading and transactions|C1
### Answer
**B.** PERSIST cascades from the member to every hold in the collection.

## Spring Boot|Concept checks — Ch 21 · Cascading and transactions|C2
### Answer
**B.** REMOVE cascades the delete to every child in the collection.

## Spring Boot|Concept checks — Ch 22 · The persistence context|C1
### Answer
**B.** Managed entities are compared with their loaded state and changes are flushed.

## Spring Boot|Concept checks — Ch 22 · The persistence context|C2
### Answer
**B.** Dirty checking writes at flush or commit. Once the service transaction has committed, nothing flushes later changes, so the new title is never written.

## Spring Boot|Concept checks — Ch 23 · Fetching and the N+1 problem|C1
### Answer
**C.** One for the members, then one per member when its holds are first touched.

## Spring Boot|Concept checks — Ch 23 · Fetching and the N+1 problem|C2
### Answer
**B.** A fetch join brings the association in the same SQL statement.

## Spring Boot|Concept checks — Ch 24 · Spring Security basics|C1
### Answer
**B.** Boot's default security configuration requires authentication for every request.

## Spring Boot|Concept checks — Ch 24 · Spring Security basics|C2
### Answer
**B.** They are authenticated, but not authorised, so 403 Forbidden.

## Spring Boot|Concept checks — Ch 25 · Users from the database|C1
### Answer
**B.** The contract is to throw; Spring Security turns it into a failed login.

## Spring Boot|Concept checks — Ch 25 · Users from the database|C2
### Answer
**B.** A slow one-way hash means a leaked table doesn't reveal passwords.

## Spring Boot|Concept checks — Ch 26 · JWT fundamentals|C1
### Answer
**B.** Encoding is reversible by anyone; only the signature needs the key.

## Spring Boot|Concept checks — Ch 26 · JWT fundamentals|C2
### Answer
**B.** The signature is computed over the payload, so any change makes verification fail.

## Spring Boot|Concept checks — Ch 27 · JWT login and the JWT filter|C1
### Answer
**B.** Spring Security and your code read the current user from the security context.

## Spring Boot|Concept checks — Ch 27 · JWT login and the JWT filter|C2
### Answer
**B.** Authorization needs the user already set, so the filter runs early in the chain.

## Spring Boot|Concept checks — Ch 28 · Roles and authorities|C1
### Answer
**B.** `hasRole` adds the `ROLE_` prefix before comparing.

## Spring Boot|Concept checks — Ch 28 · Roles and authorities|C2
### Answer
**B.** `/**` matches first and requires login, so the later permitAll is never reached.

## Spring Boot|Concept checks — Ch 29 · Method security|C1
### Answer
**A.** Method security must be switched on to create the proxies.

## Spring Boot|Concept checks — Ch 29 · Method security|C2
### Answer
**B.** The proxy wraps calls from outside the bean only.

## Spring Boot|Concept checks — Ch 30 · Access and refresh tokens|C1
### Answer
**B.** Stateless tokens can't easily be revoked, so a short lifetime limits damage.

## Spring Boot|Concept checks — Ch 30 · Access and refresh tokens|C2
### Answer
**A.** Rotation means every refresh issues a new token and retires the old one.

## Spring Boot|Concept checks — Ch 31 · Security errors|C1
### Answer
**B.** The entry point starts authentication, which for an API means answering 401.

## Spring Boot|Concept checks — Ch 31 · Security errors|C2
### Answer
**A.** Controller advice only handles exceptions from handler methods.

## Spring Boot|Concept checks — Ch 32 · Caching|C1
### Answer
**B.** The first call stores the result under key 7; the second returns it from the cache.

## Spring Boot|Concept checks — Ch 32 · Caching|C2
### Answer
**A.** Evicting or refreshing the entry keeps the cache in step with the data.

## Spring Boot|Concept checks — Ch 33 · Transactions and locking|C1
### Answer
**B.** The second UPDATE expects version 4, finds 5, and updates no rows, so JPA throws.

## Spring Boot|Concept checks — Ch 33 · Transactions and locking|C2
### Answer
**A.** It takes a row lock that blocks other writers until commit.

## Spring Boot|Concept checks — Ch 34 · AOP|C1
### Answer
**B.** `this` is the target object, not the proxy, so no advice runs.

## Spring Boot|Concept checks — Ch 34 · AOP|C2
### Answer
**A.** `proceed()` continues to the target method and returns its result.

## Spring Boot|Concept checks — Ch 35 · Calling other services with RestClient|C1
### Answer
**B.** `retrieve()` turns error statuses into exceptions unless you add `onStatus` handlers.

## Spring Boot|Concept checks — Ch 35 · Calling other services with RestClient|C2
### Answer
**B.** Without timeouts a hung service makes your threads wait indefinitely.

## Spring Boot|Concept checks — Ch 36 · Actuator|C1
### Answer
**B.** Boot exposes only `health` over the web by default.

## Spring Boot|Concept checks — Ch 36 · Actuator|C2
### Answer
**B.** It lists property sources and values; even masked, it reveals too much.

## Spring Boot|Concept checks — Ch 37 · Events and scheduling|C1
### Answer
**A.** Scheduling must be switched on for `@Scheduled` methods to be registered.

## Spring Boot|Concept checks — Ch 37 · Events and scheduling|C2
### Answer
**B.** It defers the listener until the surrounding transaction commits.

## Spring Boot|Concept checks — Ch 38 · Project: the transfers service|C1
### Answer
**B.** The service method is the unit of work, so both writes share one transaction.

## Spring Boot|Concept checks — Ch 38 · Project: the transfers service|C2
### Answer
**B.** An unchecked exception marks the transaction for rollback, undoing all its writes.

## Spring Boot|Concept checks — Ch 39 · Project: secure transfers|C1
### Answer
**B.** Only the verified token proves who is calling.

## Spring Boot|Concept checks — Ch 39 · Project: secure transfers|C2
### Answer
**B.** They are authenticated but not allowed; 404 is a common choice to avoid leaking existence.

## Spring Boot|Concept checks — Ch 40 · Interview: Spring core|C1
### Answer
**B.** Definitions come from config and scanning, and beans are created before the server accepts traffic.

## Spring Boot|Concept checks — Ch 40 · Interview: Spring core|C2
### Answer
**A.** Control over object creation and wiring moves from your code to the container.

## Spring Boot|Concept checks — Ch 41 · Interview: data and web|C1
### Answer
**B.** 201 says a new resource was created, and pairs with a `Location` header.

## Spring Boot|Concept checks — Ch 41 · Interview: data and web|C2
### Answer
**A.** Validation needs the object, so conversion comes first.

## Spring Boot|Concept checks — Course Practice|C1
### Answer
**B.** Spring knows about media types; the other three are your domain rules.

## Spring Boot|Concept checks — Course Practice|C2
### Answer
**A.** Duplicating Spring's handling adds risk and can change correct status codes.

## Spring Boot|Concept checks — Bank Project|C1
### Answer
**B.** A join table with foreign keys to both sides is the standard many-to-many design.

## Spring Boot|Concept checks — Bank Project|C2
### Answer
**B.** Store only a slow one-way hash; the plain password should never be saved.
