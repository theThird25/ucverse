# UCverse implementation progress

## Local emulator acceptance and payment recovery, 2026-12-20

[Manual acceptance](MANUAL_ACCEPTANCE.md) covers isolated startup, synthetic identities, simulated payments and the optional [PayMongo test flow](PAYMONGO_TEST.md). These instructions supersede the historical simulator-only notes below. The SRS is unchanged.

The emulator profile uses loopback Auth and Firestore with a demo project and no service-account file. The backend reserves one hosted attempt per order. Lost session creation now returns VERIFYING without another POST. A signed webhook or administrator can supply a candidate session for a fresh server lookup. Recovery requires the original attempt metadata and verified payment evidence. The expiry transaction cancels unpaid orders and restores inventory even if the gateway is unavailable. Late or conflicting evidence is flagged for review.

Maven clean verify passed 58 tests without skips including the OpenAPI contract and three local emulator tests. A packaged backend using emulator and catalog-smoke profiles returned the demo product and rejected anonymous checkout. Web production build, Oxlint and mobile TypeScript passed. Expo Android, iOS and web production bundles were generated. The temporary emulator workflow also passed the full suite and stopped its own processes. Provider responses were mocked. Browser, device, actual test-mode payment and webhook delivery remain manual acceptance items.

## Phase K final integration, 2026-12-14

Ready for [Phase L manual acceptance](#phase-l-acceptance). This entry supersedes older readiness notes below. Historical H, I and J evidence remains intact. The active Windows 11 host DESKTOP-3MQKGNP uses `C:\Users\T H I R D Y\ucverse`. Use the [portable startup commands](../README.md#physical-device-startup) on either computer.

### Changes and evidence

- FR-092 follow-up on the same Windows host. PaymentExpirationService now isolates field decoding and cancellation for each pending order. A malformed timestamp previously stopped processing later orders in that scan. PaymentExpirationServiceTest verifies that a later failed payment at the exact deadline reaches the repository once. The malformed order remains unchanged. This isolated test does not exercise Firestore stock restoration. Updated README.md, AGENTS.md and this checklist. No contract changes.
- Rechecked the DOCX against the matrix for 182 FR rows with priorities and 64 NFR IDs. Reran the commands below. Metro initially lost both bundle connections in the sandbox. The offline retry returned 200 for both platforms. Vite, API health, catalog, PSGC, anonymous rejection and preflight probes reproduced the expected statuses. Docker CLI still unavailable.

- SecurityConfig already disabled Basic and form authentication. MerchApplication now excludes the unused generated user. MerchApplicationTests checks absence of a password provider, Basic and login rejection, configured and disallowed CORS origins, eligibility response and scheduler isolation. SchedulingConfig excludes scheduling only in catalog-smoke. The normal profile retains 30-minute expiration. The original startup request was blocked by automatic review over scheduled writes. The subsequent test used the isolated profile, loopback binding and disabled simulation.
- StudentVerificationController exposes the configured pickup point alongside canDeliver. Updated docs/openapi.json, web verification.service, mobile verification.types, both useStudentVerification hooks, FulfillmentSelector components, CheckoutPage and CheckoutScreen. Both order confirmation views remind NON_UC customers to bring ID. Mobile order.types reads the saved customer type. No new checkout endpoint or client-controlled eligibility.
- Web CartSummary links an interrupted checkout to its owner and bag even after selling the last unit. Recovery invalidates orders and stock. Removed the unused prepareCart path and its helpers from web checkout.service after checking callers. The active mobile prepareCart still validates reviewed lines. ProductRepository already rejects removal of stocked sizes and those referenced by pending or confirmed orders within the transaction. Live races remain untested.
- Updated AGENTS.md, README.md and this record. No dependency, environment, database, deployment or original SRS changes.

### Final verification

| Command or probe | Observed result |
|---|---|
| java -version, javac -version, .\mvnw.cmd -version | Oracle 26.0.2.1 at C:\Program Files\Java\jdk-26.0.2.1, Maven 3.10.2, release 25, Spring Boot 4.2.0 |
| .\mvnw.cmd clean verify | BUILD SUCCESS in 22.875 s. 39 passed, zero failures, errors or skips. 22 application, 4 checkout, 4 admin, 6 integration, 2 order reference and 1 expiration test. Executable JAR created. Deprecated API warning in ApiException. |
| OpenApiContract and Node deep comparison | 67 operations, generated and published JSON structurally equal. |
| npm run build and npm run lint in web | Passed. Vite main chunk 747.45 kB. Oxlint 25 warnings including synchronous effects and compiler compatibility. Vite root returned 200 on loopback port 5192. |
| npx tsc --noEmit and node --test --test-isolation=none tests/orders.test.mjs in mobile | Type check passed. 3 passed with Node module detection warning. No mobile lint script. |
| Expo start --localhost --port 8091 | Metro status and Android and iOS index bundles returned 200. No device UI tested. |
| node --check on seed-demo, repair-demo-auth and set-admin, git diff --check | Passed. No utilities executed against Firebase. |
| Loopback JAR, catalog-smoke on 18091 | Firebase initialized for ucverse-53220. GET products 200 (9 public), categories 200 (3), PSGC regions 200 (17). Anonymous customers/me and admin/dashboard both 401. Orders preflight 200 for http://localhost:5173. No generated password. Temporary servers stopped. |
| docker version and docker compose --env-file web/.env.local config --quiet | CLI absent. Engine, Compose, image builds, non-root execution and Java 25 runtime unverified. Retry README commands on a Docker host. |

The local LAN adapter matched 192.168.55.95. Recheck both mobile URLs at device startup. Firebase project IDs agreed across clients, backend and service account. Git ignores private files. Local rules deny direct access and the inventory history index covers productId and createdAt. Remote rules and indexes remain unknown. Seed source defines ten products, three categories, size stock, inactive and sold-out examples and four identities. Six images resolve directly and four use the existing placeholder. Public reads do not prove private fixtures or account state. Confirm the actual pickup point before testing. The default is generic. Follow README for separately approved demo setup.

### Scope and sign-off

The 182 FR rows include 135 Must, 23 Should, 6 Could and 18 Won't entries. The 132 distinct Must and 23 Should IDs have implementation paths under the revised scope. This is source coverage. Manual acceptance, load timing, accessibility, browser and OS support, real authentication, Firestore contention and academic approval remain open. FR-099 through 101 retain separate pickup and delivery states and restrict paid cancellation. Confirm these decisions and [revised payments](#payment-revision-for-academic-review) academically. NFR limitations appear in the matrix.

## Phase L acceptance

Use disposable records in a separately authorized test project. Run customer cases on web, Android and iOS. Capture each platform's outcome, date, version, order reference where relevant and redacted evidence. No manual case below has been executed. Use normal scheduling only in the approved test environment.

| Test | Requirements | Prerequisites | Steps | Expected | Actual | Status |
|---|---|---|---|---|---|---|
| L01 | NFR-056–059 | Fresh checkout, JDK 26 | Follow README on each PC and open health and catalog | Services start using local settings | — | Not tested |
| L02 | FR-001–017 | Guest, mixed stock | Search by mixed case, combine filters, sort and open related products | Only active items, zero stock visible, PHP prices, up to three related items | — | Not tested |
| L03 | FR-018–028 | Guest bag | Merge sizes, exceed stock, reload, sign in and remove unavailable lines | Valid quantities persist, totals and badge agree | — | Not tested |
| L04 | FR-029–033 | New email | Register with and without student ID, interrupt profile completion and return | Consent required, one profile, optional request pending | — | Not tested |
| L05 | FR-034–039,171 | Unverified email | Try checkout, verify email, reopen, reset password, restart and sign out | Checkout gated, refreshed account persists then clears | — | Not tested |
| L06 | FR-038,077–082 | Customer | Edit profile, save location, reopen and reuse address | Names, codes and ZIP preserved | — | Not tested |
| L07 | FR-042–050 | NON_UC | Submit student number, reject with note, resubmit, approve | Feedback visible and delivery unlocked only on approval | — | Not tested |
| L08 | FR-053–062 | NON_UC and pending | Try delivery, then pickup with valid and blank contact | Only pickup allowed, ID reminder and configured point visible | — | Not tested |
| L09 | FR-053–068 | Verified student | Select delivery, attempt cash, then use registered address with online payment | Cash unavailable, correct items and total | — | Not tested |
| L10 | FR-077–082, NFR-037 | Delivery session | Choose province and direct-city regions, interrupt directory and try manual entry | Cascade resets descendants, manual path works without stale codes | — | Not tested |
| L11 | FR-065–075 | Last unit in bag | Submit twice, interrupt response, reopen same bag and recover | One order, one deduction, unrelated edits retained | — | Not tested |
| L12 | FR-083–091,172–173 revised | Pending online order | Simulate successful GCash and reopen from another device | One reference and matching paid status | — | Not tested |
| L13 | FR-083–091 revised | Second online order | Fail Maya, inspect order, retry successfully | Failure preserved until successful retry | — | Not tested |
| L14 | FR-083–090 revised | Third online order | Simulate card success, leave payment and reopen | No financial fields, paid once, current total | — | Not tested |
| L15 | FR-092,103 | Unpaid and failed online orders, scheduler active, starting size stock recorded | Retry after 30 minutes, inspect orders and stock after two scans | Late payment blocked, both cancelled, each size restored once with no second adjustment | — | Not tested |
| L16 | FR-093–094 | Cash pickup | Prepare order, attempt completion unpaid, confirm cash as admin and complete | Only admin confirms cash, paid required | — | Not tested |
| L17 | FR-072,112–120 | Pickup and delivery orders | Read confirmation and My Orders, open details and refresh | Own records, totals, pickup or delivery, actors, status and no-email guidance | — | Not tested |
| L18 | FR-097–104,115 | Pending unpaid order | Cancel as customer, retry, inspect inventory and try paid cancellation | Exactly one restoration, no paid cancellation | — | Not tested |
| L19 | FR-125–129 | Admin and customer | Try admin routes as customer, sign in as admin, wait 30 minutes idle and test logout | Role enforced and sessions expire | — | Not tested |
| L20 | FR-131–136 | Known test orders | Reconcile dashboard against products, customers, verification and order records | Counts agree, sales use completed totals only | — | Not tested |
| L21 | FR-138–147 | Admin and historical order | Create, edit, deactivate and try deleting ordered product | Validation works, hidden from shop, snapshots preserved | — | Not tested |
| L22 | FR-149–152 | Admin | Create duplicate case variants, edit, delete assigned category | Unique names, assigned deletion blocked | — | Not tested |
| L23 | FR-097–104,143 | Size-specific stock | Stock in and out with reason, try negative stock and remove size on open order | Ledger matches stock, unsafe changes rejected | — | Not tested |
| L24 | FR-153–161 | Pending and verified users | Search, filter, open from order, approve, reject and revoke with note | Read-only details, audit recorded, old orders unchanged | — | Not tested |
| L25 | FR-099–110 | Admin and both fulfillment types | Filter orders, advance, try backward and terminal changes, cancel confirmed unpaid | Pickup ready and delivery shipped paths enforced | — | Not tested |
| L26 | FR-164–175 | Android and iOS devices | Scan QR, launch, go offline, retry, foreground and switch accounts | Bag retained, no stale protected data or admin UI | — | Not tested |
| L27 | FR-164–166,174 | Web, mobile and admin | Change stock on web, order from both clients and refresh all views | Same stock, platform, payment and fulfillment snapshots | — | Not tested |
| L28 | NFR-006–020 | Authorized test identities | Check anonymous, wrong-role, foreign order and own-resource access, review deployed rules | 401 or 403 as applicable, no private data leakage or direct client reads | — | Not tested |
| L29 | NFR-033–036,042–047 | Two concurrent sessions | Race last unit, checkout replay, payment versus cancellation, duplicate student approvals and categories | One winner per conflict, correct ledger and claims | — | Not tested |
| L30 | NFR-001–005,060 | Representative devices and network | Measure three runs per operation, restart services and verify persistence | Compare each timing with DOCX thresholds, no data loss | — | Not tested |
| L31 | NFR-021–032,053–055,061–062 | Browsers and phones | Inspect layouts, keyboard, targets, contrast, validation, accessibility and error recovery | Record browser and OS versions, measurements and exceptions | — | Not tested |
| L32 | NFR-048–052,056–059,063–064 | Docker-enabled second PC | Review project structure and README, validate Compose, build and run with approved test data | Document deviations, non-root containers, Java 26 runtime and reproducibility | — | Not tested |
| L33 | FR-167 | Approved demo project | Inspect authorized fixture counts, accounts and image fallbacks without reset | Ten products, three categories, inactive and sold-out examples and four roles | — | Not tested |

### Numbered SRS traceability

Original DOCX order and priorities are preserved. Each row points to the original wording by ID. The second appearances of FR-083, FR-084 and FR-165 are retained. Both means web and mobile customers. The NFR table has no priority column. M, S, C and W denote Must, Should, Could and Won't. Source evidence identifies where to inspect the implementation. Builds verify compilation only. Test names indicate related isolated coverage, never full acceptance. Pending means the matching Phase L scenario still needs a recorded result.

| ID | Priority | Platform | Implementation evidence | Automated evidence | Manual | Scope or limitation |
|---|---|---|---|---|---|---|
| FR-001 | M | Web + mobile | HomeScreen, ShopScreen and storefront navigation | Build | Pending | Confirm on target |
| FR-002 | S | Web + mobile | HomeScreen, ShopScreen and storefront navigation | Build | Pending | Confirm on target |
| FR-003 | M | Web + mobile | HomeScreen, ShopScreen and storefront navigation | Build | Pending | Confirm on target |
| FR-004 | M | Web + mobile + API | ProductService and catalog filters | Build + public GET | Pending | Confirm on target |
| FR-005 | M | Web + mobile + API | ProductService and catalog filters | Build + public GET | Pending | Confirm on target |
| FR-006 | M | Web + mobile + API | ProductService and catalog filters | Build + public GET | Pending | Confirm on target |
| FR-007 | M | Web + mobile + API | ProductService and catalog filters | Build + public GET | Pending | Confirm on target |
| FR-008 | M | Web + mobile + API | ProductService and catalog filters | Build + public GET | Pending | Confirm on target |

| FR-009 | M | Web + mobile + API | ProductService and catalog filters | Build + public GET | Pending | Confirm on target |
| FR-010 | M | Web + mobile + API | ProductService and catalog filters | Build + public GET | Pending | Confirm on target |
| FR-011 | M | Web + mobile + API | ProductService and catalog filters | Build + public GET | Pending | Confirm on target |
| FR-012 | M | Web + mobile + API | ProductService and catalog filters | Build + public GET | Pending | Confirm on target |
| FR-013 | C | Web + mobile | Outside delivery scope | — | N/A | Deferred |
| FR-014 | M | Web + mobile | ProductDetailsScreen and product detail route | Build | Pending | Confirm on target |
| FR-015 | M | Web + mobile | ProductDetailsScreen and product detail route | Build | Pending | Confirm on target |
| FR-016 | M | Web + mobile | ProductDetailsScreen and product detail route | Build | Pending | Confirm on target |
| FR-017 | M | Web + mobile | ProductDetailsScreen and product detail route | Build | Pending | Confirm on target |
| FR-018 | M | Web + mobile | CartContext, CartSummary and CartScreen | Isolated cart checks | Pending | Confirm on target |
| FR-019 | M | Web + mobile | CartContext, CartSummary and CartScreen | Isolated cart checks | Pending | Confirm on target |
| FR-020 | M | Web + mobile | CartContext, CartSummary and CartScreen | Isolated cart checks | Pending | Confirm on target |
| FR-021 | M | Web + mobile | CartContext, CartSummary and CartScreen | Isolated cart checks | Pending | Confirm on target |
| FR-022 | M | Web + mobile | CartContext, CartSummary and CartScreen | Isolated cart checks | Pending | Confirm on target |
| FR-023 | M | Web + mobile | CartContext, CartSummary and CartScreen | Isolated cart checks | Pending | Confirm on target |
| FR-024 | M | Web + mobile | CartContext, CartSummary and CartScreen | Isolated cart checks | Pending | Confirm on target |
| FR-025 | M | Web + mobile | CartContext, CartSummary and CartScreen | Isolated cart checks | Pending | Confirm on target |
| FR-026 | M | Web + mobile | CartContext, CartSummary and CartScreen | Isolated cart checks | Pending | Confirm on target |
| FR-027 | S | Web + mobile | CartContext, CartSummary and CartScreen | Isolated cart checks | Pending | Confirm on target |
| FR-028 | M | Web + mobile | CartContext, CartSummary and CartScreen | Isolated cart checks | Pending | Confirm on target |
| FR-029 | M | Both + API | AuthContext, RegisterPage, ProfileFormScreen and FirebaseTokenFilter | Build + MockMvc | Pending | Mobile splits account and profile steps |
| FR-030 | M | Both + API | AuthContext, RegisterPage, ProfileFormScreen and FirebaseTokenFilter | Build + MockMvc | Pending | Confirm on target |
| FR-031 | M | Both + API | AuthContext, RegisterPage, ProfileFormScreen and FirebaseTokenFilter | Build + MockMvc | Pending | Confirm on target |
| FR-032 | M | Both + API | AuthContext, RegisterPage, ProfileFormScreen and FirebaseTokenFilter | Build + MockMvc | Pending | Confirm on target |
| FR-033 | M | Both + API | AuthContext, RegisterPage, ProfileFormScreen and FirebaseTokenFilter | Build + MockMvc | Pending | Verify interrupted profile recovery |
| FR-034 | M | Both + API | AuthContext, RegisterPage, ProfileFormScreen and FirebaseTokenFilter | Build + MockMvc | Pending | Confirm on target |
| FR-035 | M | Both + API | AuthContext, RegisterPage, ProfileFormScreen and FirebaseTokenFilter | Build + MockMvc | Pending | Confirm on target |
| FR-036 | S | Both + API | AuthContext, RegisterPage, ProfileFormScreen and FirebaseTokenFilter | Build + MockMvc | Pending | Confirm on target |
| FR-037 | M | Both + API | AuthContext, RegisterPage, ProfileFormScreen and FirebaseTokenFilter | Build + MockMvc | Pending | Confirm on target |
| FR-038 | S | Both + API | AuthContext, RegisterPage, ProfileFormScreen and FirebaseTokenFilter | Build + MockMvc | Pending | Confirm on target |
| FR-039 | M | Both + API | AuthContext, RegisterPage, ProfileFormScreen and FirebaseTokenFilter | Build + MockMvc | Pending | Confirm on target |
| FR-040 | W | Both + API | Outside delivery scope | — | N/A | Excluded |
| FR-041 | W | Both + API | Outside delivery scope | — | N/A | Excluded |
| FR-042 | M | Both + admin + API | VerificationService and student verification screens | Build + role checks | Pending | Confirm on target |
| FR-043 | M | Both + admin + API | VerificationService and student verification screens | Build + role checks | Pending | Confirm on target |
| FR-044 | M | Both + admin + API | VerificationService and student verification screens | Build + role checks | Pending | Confirm on target |
| FR-045 | M | Both + admin + API | VerificationService and student verification screens | Build + role checks | Pending | Confirm on target |
| FR-046 | S | Both + admin + API | VerificationService and student verification screens | Build + role checks | Pending | Confirm on target |
| FR-047 | M | Both + admin + API | VerificationService and student verification screens | Build + role checks | Pending | Confirm on target |
| FR-048 | S | Both + admin + API | VerificationService and student verification screens | Build + role checks | Pending | Confirm on target |
| FR-049 | M | Both + admin + API | VerificationService and student verification screens | Build + role checks | Pending | Confirm on target |
| FR-050 | S | Both + admin + API | VerificationService and student verification screens | Build + role checks | Pending | Confirm on target |
| FR-051 | W | Both + admin + API | Outside delivery scope | — | N/A | Excluded |
| FR-052 | W | Both + admin + API | Outside delivery scope | — | N/A | Excluded |
| FR-053 | M | Both + API | Eligibility, FulfillmentSelector and OrderService | CheckoutRulesTest | Pending | Confirm on target |
| FR-054 | M | Both + API | Eligibility, FulfillmentSelector and OrderService | CheckoutRulesTest | Pending | Confirm on target |
| FR-055 | M | Both + API | Eligibility, FulfillmentSelector and OrderService | CheckoutRulesTest | Pending | Eligibility route supplies checkout options |
| FR-056 | M | Both + API | Eligibility, FulfillmentSelector and OrderService | CheckoutRulesTest | Pending | Confirm on target |
| FR-057 | M | Both + API | Eligibility, FulfillmentSelector and OrderService | CheckoutRulesTest | Pending | Approved pickup name pending |
| FR-058 | S | Both + API | Eligibility, FulfillmentSelector and OrderService | CheckoutRulesTest | Pending | Confirm on target |
| FR-059 | M | Both + API | Eligibility, FulfillmentSelector and OrderService | CheckoutRulesTest | Pending | Confirm on target |
| FR-060 | M | Both + API | CheckoutPage, CheckoutScreen and OrderRepository | CheckoutRulesTest | Pending | Confirm on target |
| FR-061 | M | Both + API | CheckoutPage, CheckoutScreen and OrderRepository | CheckoutRulesTest | Pending | Confirm on target |
| FR-062 | M | Both + API | CheckoutPage, CheckoutScreen and OrderRepository | CheckoutRulesTest | Pending | PH phone validation |
| FR-063 | M | Both + API | CheckoutPage, CheckoutScreen and OrderRepository | CheckoutRulesTest | Pending | Confirm on target |
| FR-064 | M | Both + API | CheckoutPage, CheckoutScreen and OrderRepository | CheckoutRulesTest | Pending | Confirm on target |
| FR-065 | M | Both + API | CheckoutPage, CheckoutScreen and OrderRepository | CheckoutRulesTest | Pending | Confirm on target |
| FR-066 | M | Both + API | CheckoutPage, CheckoutScreen and OrderRepository | CheckoutRulesTest | Pending | Confirm on target |
| FR-067 | M | Both + API | CheckoutPage, CheckoutScreen and OrderRepository | CheckoutRulesTest | Pending | Confirm on target |
| FR-068 | M | Both + API | CheckoutPage, CheckoutScreen and OrderRepository | CheckoutRulesTest | Pending | Confirm on target |
| FR-069 | M | Both + API | OrderRepository, checkout key and confirmation screens | IntegrationRulesTest | Pending | Confirm on target |
| FR-070 | M | Both + API | OrderRepository, checkout key and confirmation screens | IntegrationRulesTest | Pending | Confirm on target |
| FR-071 | M | Both + API | OrderRepository, checkout key and confirmation screens | IntegrationRulesTest | Pending | Confirm on target |
| FR-072 | M | Both + API | OrderRepository, checkout key and confirmation screens | IntegrationRulesTest | Pending | Verify details after failed and successful payment |
| FR-073 | M | Both + API | OrderRepository, checkout key and confirmation screens | IntegrationRulesTest | Pending | Confirm on target |
| FR-074 | M | Both + API | OrderRepository, checkout key and confirmation screens | IntegrationRulesTest | Pending | Confirm on target |
| FR-075 | M | Both + API | OrderRepository, checkout key and confirmation screens | IntegrationRulesTest | Pending | Confirm on target |
| FR-076 | W | Both + API | Outside delivery scope | — | N/A | Excluded |
| FR-077 | M | Both + API | PsgcService, location services and address forms | PSGC checks | Pending | Confirm on target |
| FR-078 | M | Both + API | PsgcService, location services and address forms | PSGC checks | Pending | Confirm on target |
| FR-079 | M | Both + API | PsgcService, location services and address forms | PSGC checks | Pending | Confirm on target |
| FR-080 | M | Both + API | PsgcService, location services and address forms | PSGC checks | Pending | Confirm on target |
| FR-081 | M | Both + API | PsgcService, location services and address forms | PSGC checks | Pending | Confirm on target |
| FR-082 | S | Both + API | PsgcService, location services and address forms | PSGC checks | Pending | Confirm on target |
| FR-083 | M | Both + API | PaymentService and simulated payment screens | Payment replay test | Pending | Revised simulation |
| FR-084 | M | Both + API | PaymentService and simulated payment screens | Payment replay test | Pending | Revised simulation |
| FR-085 | M | Both + API | PaymentService and simulated payment screens | Payment replay test | Pending | Revised simulation |
| FR-086 | M | Both + API | PaymentService and simulated payment screens | Payment replay test | Pending | Revised simulation |
| FR-087 | M | Both + API | PaymentService and simulated payment screens | Payment replay test | Pending | Revised simulation |
| FR-088 | M | Both + API | PaymentService and simulated payment screens | Payment replay test | Pending | Revised simulation |
| FR-089 | M | Both + API | PaymentService and simulated payment screens | Payment replay test | Pending | Revised simulation |
| FR-090 | M | Both + API | PaymentService and simulated payment screens | Payment replay test | Pending | Revised simulation |
| FR-091 | S | Both + API | PaymentService and simulated payment screens | Payment replay test | Pending | Revised payment scope |
| FR-092 | S | Both + API | PaymentExpirationService and OrderRepository.expireUnpaid | PaymentExpirationServiceTest covers scan isolation and deadline | Pending | L15 must verify timed stock restoration |
| FR-093 | M | Admin + API | PaymentService and AdminOrdersPage | Build + role checks | Pending | Revised payment scope |

| FR-094 | M | Admin + API | PaymentService and AdminOrdersPage | Build + role checks | Pending | Revised payment scope |
| FR-095 | W | Admin + API | Outside delivery scope | — | N/A | Excluded |
| FR-096 | W | Admin + API | Outside delivery scope | — | N/A | Excluded |
| FR-083 | M | Both + API | PaymentService and simulated payment screens | Payment replay test | Pending | Revised simulation |
| FR-084 | M | Both + API | PaymentService and simulated payment screens | Payment replay test | Pending | Revised simulation |
| FR-097 | M | Admin + API | OrderRepository and FulfillmentRepository | IntegrationRulesTest | Pending | Confirm on target |
| FR-098 | M | Admin + API | OrderRepository and FulfillmentRepository | IntegrationRulesTest | Pending | Confirm on target |
| FR-099 | M | Admin + API | OrderRepository and FulfillmentRepository | IntegrationRulesTest | Pending | Pickup uses READY_FOR_PICKUP |
| FR-100 | M | Admin + API | OrderRepository and FulfillmentRepository | IntegrationRulesTest | Pending | Delivery uses SHIPPED, pickup uses READY_FOR_PICKUP |
| FR-101 | M | Admin + API | OrderRepository and FulfillmentRepository | IntegrationRulesTest | Pending | Unpaid only, pending for customer, pending or confirmed for admin |
| FR-102 | M | Admin + API | OrderRepository and FulfillmentRepository | IntegrationRulesTest | Pending | Confirm on target |
| FR-103 | M | Admin + API | OrderRepository and FulfillmentRepository | IntegrationRulesTest | Pending | Confirm on target |
| FR-104 | M | Admin + API | OrderRepository and FulfillmentRepository | IntegrationRulesTest | Pending | Confirm on target |
| FR-105 | M | Admin + API | AdminOrdersPage, lifecycle helpers and order snapshots | Lifecycle tests | Pending | Confirm on target |
| FR-106 | M | Admin + API | AdminOrdersPage, lifecycle helpers and order snapshots | Lifecycle tests | Pending | Confirm on target |
| FR-107 | M | Admin + API | AdminOrdersPage, lifecycle helpers and order snapshots | Lifecycle tests | Pending | Confirm on target |
| FR-108 | S | Admin + API | AdminOrdersPage, lifecycle helpers and order snapshots | Lifecycle tests | Pending | Confirm on target |
| FR-109 | M | Admin + API | AdminOrdersPage, lifecycle helpers and order snapshots | Lifecycle tests | Pending | Confirm on target |
| FR-110 | S | Admin + API | AdminOrdersPage, lifecycle helpers and order snapshots | Lifecycle tests | Pending | Confirm on target |
| FR-111 | W | Admin + API | Outside delivery scope | — | N/A | Excluded |
| FR-112 | M | Both + API | OrdersPage, OrdersScreen and OrderService | IntegrationRulesTest | Pending | Confirm on target |
| FR-113 | M | Both + API | OrdersPage, OrdersScreen and OrderService | IntegrationRulesTest | Pending | Confirm on target |
| FR-114 | M | Both + API | OrdersPage, OrdersScreen and OrderService | IntegrationRulesTest | Pending | Confirm on target |
| FR-115 | C | Both + API | OrdersPage, OrdersScreen and OrderService | IntegrationRulesTest | Pending | Implemented for unpaid pending only |
| FR-116 | W | Both + API | Outside delivery scope | — | N/A | Excluded |
| FR-117 | M | Both + API | Order details, confirmation and OrderHistoryResponse | Lifecycle tests | Pending | Confirm on target |
| FR-118 | S | Both + API | Order details, confirmation and OrderHistoryResponse | Lifecycle tests | Pending | Legacy history may lack actors |
| FR-119 | S | Both + API | Order details, confirmation and OrderHistoryResponse | Lifecycle tests | Pending | Confirm on target |
| FR-120 | M | Both + API | Order details, confirmation and OrderHistoryResponse | Lifecycle tests | Pending | Confirm on target |
| FR-121 | C | Both + API | Outside delivery scope | — | N/A | Deferred |
| FR-122 | W | Both + API | Outside delivery scope | — | N/A | Excluded |
| FR-123 | W | Both + API | Outside delivery scope | — | N/A | Excluded |
| FR-124 | W | Both + API | Outside delivery scope | — | N/A | Excluded |
| FR-125 | M | Admin + API | SecurityConfig, FirebaseTokenFilter and admin routes | Build + MockMvc | Pending | Confirm on target |
| FR-126 | M | Admin + API | SecurityConfig, FirebaseTokenFilter and admin routes | Build + MockMvc | Pending | Confirm on target |
| FR-127 | M | Admin + API | SecurityConfig, FirebaseTokenFilter and admin routes | Build + MockMvc | Pending | Confirm on target |
| FR-128 | M | Admin + API | SecurityConfig, FirebaseTokenFilter and admin routes | Build + MockMvc | Pending | Confirm on target |
| FR-129 | S | Admin + API | SecurityConfig, FirebaseTokenFilter and admin routes | Build + MockMvc | Pending | Time 30 minutes of inactivity |
| FR-130 | W | Admin + API | Outside delivery scope | — | N/A | Excluded |
| FR-131 | M | Admin + API | Dashboard aggregation and dashboard page | Build + role checks | Pending | Confirm on target |
| FR-132 | M | Admin + API | Dashboard aggregation and dashboard page | Build + role checks | Pending | Confirm on target |
| FR-133 | M | Admin + API | Dashboard aggregation and dashboard page | Build + role checks | Pending | Confirm on target |
| FR-134 | M | Admin + API | Dashboard aggregation and dashboard page | Build + role checks | Pending | Confirm on target |
| FR-135 | M | Admin + API | Dashboard aggregation and dashboard page | Build + role checks | Pending | Confirm on target |
| FR-136 | S | Admin + API | Dashboard aggregation and dashboard page | Build + role checks | Pending | Confirm on target |
| FR-137 | C | Admin + API | Outside delivery scope | — | N/A | Deferred |
| FR-138 | M | Admin + API | ProductRepository, ProductService and inventory screens | AdminRulesTest | Pending | Confirm on target |
| FR-139 | M | Admin + API | ProductRepository, ProductService and inventory screens | AdminRulesTest | Pending | Confirm on target |
| FR-140 | M | Admin + API | ProductRepository, ProductService and inventory screens | AdminRulesTest | Pending | Confirm on target |
| FR-141 | M | Admin + API | ProductRepository, ProductService and inventory screens | AdminRulesTest | Pending | Confirm on target |
| FR-142 | M | Admin + API | ProductRepository, ProductService and inventory screens | AdminRulesTest | Pending | Confirm on target |
| FR-143 | M | Admin + API | ProductRepository, ProductService and inventory screens | AdminRulesTest | Pending | Confirm on target |
| FR-144 | M | Admin + API | ProductRepository, ProductService and inventory screens | AdminRulesTest | Pending | Confirm on target |
| FR-145 | M | Admin + API | ProductRepository, ProductService and inventory screens | AdminRulesTest | Pending | Confirm on target |
| FR-146 | M | Admin + API | ProductRepository, ProductService and inventory screens | AdminRulesTest | Pending | Confirm on target |
| FR-147 | M | Admin + API | ProductRepository, ProductService and inventory screens | AdminRulesTest | Pending | Confirm on target |
| FR-148 | C | Admin + API | Outside delivery scope | — | N/A | Deferred |
| FR-149 | M | Admin + API | Category transaction and AdminCategoriesPage | Build + role checks | Pending | Confirm on target |
| FR-150 | M | Admin + API | Category transaction and AdminCategoriesPage | Build + role checks | Pending | Confirm on target |
| FR-151 | M | Admin + API | Category transaction and AdminCategoriesPage | Build + role checks | Pending | Confirm on target |
| FR-152 | M | Admin + API | Category transaction and AdminCategoriesPage | Build + role checks | Pending | Confirm on target |
| FR-153 | M | Admin + API | AdminCustomersPage, AdminOrdersPage and verification review | Build + role checks | Pending | Confirm on target |
| FR-154 | M | Admin + API | AdminCustomersPage, AdminOrdersPage and verification review | Build + role checks | Pending | Confirm on target |
| FR-155 | M | Admin + API | AdminCustomersPage, AdminOrdersPage and verification review | Build + role checks | Pending | Confirm on target |
| FR-156 | M | Admin + API | AdminCustomersPage, AdminOrdersPage and verification review | Build + role checks | Pending | Confirm on target |
| FR-157 | M | Admin + API | AdminCustomersPage, AdminOrdersPage and verification review | Build + role checks | Pending | Confirm on target |
| FR-158 | S | Admin + API | AdminCustomersPage, AdminOrdersPage and verification review | Build + role checks | Pending | Confirm on target |
| FR-159 | S | Admin + API | AdminCustomersPage, AdminOrdersPage and verification review | Build + role checks | Pending | Confirm on target |
| FR-160 | S | Admin + API | AdminCustomersPage, AdminOrdersPage and verification review | Build + role checks | Pending | Confirm on target |
| FR-161 | S | Admin + API | AdminCustomersPage, AdminOrdersPage and verification review | Build + role checks | Pending | Confirm on target |
| FR-162 | C | Admin + API | Outside delivery scope | — | N/A | Deferred |
| FR-163 | W | Admin + API | Outside delivery scope | — | N/A | Excluded |
| FR-164 | M | Both + admin + API | REST clients, OrderRepository and product refresh | IntegrationRulesTest | Pending | Confirm on target |
| FR-165 | M | Both + admin + API | REST clients, OrderRepository and product refresh | IntegrationRulesTest | Pending | Refresh both clients |
| FR-166 | M | Both + admin + API | REST clients, OrderRepository and product refresh | IntegrationRulesTest | Pending | Confirm on target |
| FR-167 | M | Tools | seed-demo.cjs and fallback image | Node syntax | Pending | Source inspected only |
| FR-168 | M | Both + API | REST clients and firestore.rules | Build + MockMvc | Pending | Confirm on target |
| FR-165 | M | Both + admin + API | REST clients, OrderRepository and product refresh | IntegrationRulesTest | Pending | Refresh both clients |
| FR-169 | M | Mobile + API | Expo screens, AuthContext, API and checkout services | tsc + Metro | Pending | Confirm on target |
| FR-170 | M | Mobile + API | Expo screens, AuthContext, API and checkout services | tsc + Metro | Pending | Confirm on target |
| FR-171 | M | Mobile + API | Expo screens, AuthContext, API and checkout services | tsc + Metro | Pending | Restart on device |
| FR-172 | M | Mobile + API | Expo screens, AuthContext, API and checkout services | tsc + Metro | Pending | Revised simulation |
| FR-173 | S | Mobile + API | Expo screens, AuthContext, API and checkout services | tsc + Metro | Pending | Revised simulation |
| FR-174 | S | Mobile + API | Expo screens, AuthContext, API and checkout services | tsc + Metro | Pending | Older records may lack platform |
| FR-175 | M | Mobile + API | Expo screens, AuthContext, API and checkout services | tsc + Metro | Pending | Confirm on target |

| FR-176 | W | Mobile + API | Outside delivery scope | — | N/A | Excluded |
| FR-177 | W | Mobile + API | Outside delivery scope | — | N/A | Excluded |
| FR-178 | W | Mobile + API | Outside delivery scope | — | N/A | Excluded |
| FR-179 | W | Mobile + API | Outside delivery scope | — | N/A | Excluded |
| NFR-001 | — | All | Timed catalog, search, checkout, location and launch tests | Build only | Pending | Measure on target devices |
| NFR-002 | — | All | Timed catalog, search, checkout, location and launch tests | Build only | Pending | Measure on target devices |
| NFR-003 | — | All | Timed catalog, search, checkout, location and launch tests | Build only | Pending | Measure on target devices |
| NFR-004 | — | All | Timed catalog, search, checkout, location and launch tests | Build only | Pending | Measure on target devices |
| NFR-005 | — | All | Timed catalog, search, checkout, location and launch tests | Build only | Pending | Measure on target devices |
| NFR-006 | — | All | SecurityConfig, FirebaseTokenFilter, validation, rules and Git exclusions | Rules source only | Pending | Deployed rules unverified |
| NFR-007 | — | All | SecurityConfig, FirebaseTokenFilter, validation, rules and Git exclusions | Build only | Pending | Verify deployment and role boundaries |
| NFR-008 | — | All | SecurityConfig, FirebaseTokenFilter, validation, rules and Git exclusions | Build only | Pending | Verify deployment and role boundaries |
| NFR-009 | — | All | SecurityConfig, FirebaseTokenFilter, validation, rules and Git exclusions | MockMvc | Pending | Verify deployment and role boundaries |
| NFR-010 | — | All | SecurityConfig, FirebaseTokenFilter, validation, rules and Git exclusions | Build only | Pending | Verify deployment and role boundaries |
| NFR-011 | — | All | SecurityConfig, FirebaseTokenFilter, validation, rules and Git exclusions | Build only | Pending | Verify deployment and role boundaries |
| NFR-012 | — | All | SecurityConfig, FirebaseTokenFilter, validation, rules and Git exclusions | Build only | Pending | Verify deployment and role boundaries |
| NFR-013 | — | All | SecurityConfig, FirebaseTokenFilter, validation, rules and Git exclusions | MockMvc | Pending | Verify deployment and role boundaries |
| NFR-014 | — | All | SecurityConfig, FirebaseTokenFilter, validation, rules and Git exclusions | Build only | Pending | Verify deployment and role boundaries |
| NFR-015 | — | API + web | PaymentService, security configuration and hosting | Build only | Pending | Revised to authenticated simulation |
| NFR-016 | — | API + web | PaymentService, security configuration and hosting | Build only | Pending | Simulation has no card fields |
| NFR-017 | — | API + web | PaymentService, security configuration and hosting | CORS test | Pending | Check production TLS and CORS |
| NFR-018 | — | API + web | PaymentService, security configuration and hosting | Build only | Pending | Local HTTP only tested |
| NFR-019 | — | All | Customer and verification DTOs | Build only | Pending | Inspect authorized responses |
| NFR-020 | — | All | Customer and verification DTOs | Build only | Pending | Inspect authorized responses |
| NFR-021 | — | Both | Forms, order screens and responsive components | Build only | Pending | Field-level placement needs review |
| NFR-022 | — | Both | Forms, order screens and responsive components | Build only | Pending | Check fields, taps, keyboard and layouts |
| NFR-023 | — | Both | Forms, order screens and responsive components | Build only | Pending | 44 px target coverage unmeasured |
| NFR-024 | — | Both | Forms, order screens and responsive components | Build only | Pending | Check fields, taps, keyboard and layouts |
| NFR-025 | — | Both | Forms, order screens and responsive components | Build only | Pending | Check fields, taps, keyboard and layouts |
| NFR-026 | — | Both | Forms, order screens and responsive components | Build only | Pending | Check fields, taps, keyboard and layouts |
| NFR-027 | — | Both | Forms, order screens and responsive components | Build only | Pending | Check fields, taps, keyboard and layouts |
| NFR-028 | — | Both | Forms, order screens and responsive components | Build only | Pending | Check fields, taps, keyboard and layouts |
| NFR-029 | — | Both | Forms, order screens and responsive components | Build only | Pending | Check fields, taps, keyboard and layouts |
| NFR-030 | — | All | REST services, shared utilities and OpenAPI | Build only | Pending | Check client parity |
| NFR-031 | — | All | REST services, shared utilities and OpenAPI | 67 operations compared | Pending | Check client parity |
| NFR-032 | — | All | REST services, shared utilities and OpenAPI | Build only | Pending | Partial, client-specific DTOs remain |
| NFR-033 | — | API | OrderRepository and payment transactions | CheckoutRulesTest | Pending | Exercise races on test Firestore |
| NFR-034 | — | API | OrderRepository and payment transactions | Build only | Pending | Exercise races on test Firestore |
| NFR-035 | — | API | OrderRepository and payment transactions | Build only | Pending | Exercise races on test Firestore |
| NFR-036 | — | API | OrderRepository and payment transactions | IntegrationRulesTest | Pending | Revised to request ID replay |
| NFR-037 | — | Both + API | PsgcService and manual entry | Build only | Pending | Exercise timeout |
| NFR-038 | — | Both + API | Payment and authentication recovery | Build only | Pending | Revised to server response and refresh |
| NFR-039 | — | Both + API | Payment and authentication recovery | Build only | Pending | Test interruption on device |
| NFR-040 | — | Both + API | Payment and authentication recovery | Build only | Pending | Revised to authenticated recovery |
| NFR-041 | — | Both + API | Payment and authentication recovery | Build only | Pending | Test interruption on device |
| NFR-042 | — | API | Firestore repositories, counters, claims and indexes | Build only | Pending | Check remote indexes and contention |
| NFR-043 | — | API | Firestore repositories, counters, claims and indexes | Build only | Pending | Category revision lock differs from specified key |
| NFR-044 | — | API | Firestore repositories, counters, claims and indexes | Build only | Pending | Check remote indexes and contention |
| NFR-045 | — | API | Firestore repositories, counters, claims and indexes | Build only | Pending | Check remote indexes and contention |
| NFR-046 | — | API | Firestore repositories, counters, claims and indexes | Build only | Pending | Check remote indexes and contention |
| NFR-047 | — | API | Firestore repositories, counters, claims and indexes | Build only | Pending | Hashed claims differ from literal key |
| NFR-048 | — | All | Controllers, services, repositories and client tooling | Build only | Pending | Some services access Firestore directly |
| NFR-049 | — | All | Controllers, services, repositories and client tooling | Build only | Pending | Some checks repeated for UI feedback |
| NFR-050 | — | All | Controllers, services, repositories and client tooling | Build only | Pending | PSGC client retained, payment internal |
| NFR-051 | — | All | Controllers, services, repositories and client tooling | tsc and Oxlint | Pending | Oxlint on web, no mobile lint script |
| NFR-052 | — | All | Controllers, services, repositories and client tooling | Build only | Pending | Uses shared/ layout |
| NFR-053 | — | All | Web build, backend JAR and Expo bundles | Build only | Pending | Test browser and OS versions |
| NFR-054 | — | All | Web build, backend JAR and Expo bundles | Build only | Pending | Spring Boot 4.2.0 replaces 3.x |
| NFR-055 | — | All | Web build, backend JAR and Expo bundles | Build only | Pending | Minimum OS support unverified |
| NFR-056 | — | All | Dockerfiles, Compose, mobile config and README | Build only | Pending | Rehearse on second computer |
| NFR-057 | — | All | Dockerfiles, Compose, mobile config and README | Build only | Pending | Non-root source reviewed, engine missing |
| NFR-058 | — | All | Dockerfiles, Compose, mobile config and README | Metro bundles | Pending | Rehearse on second computer |
| NFR-059 | — | All | Dockerfiles, Compose, mobile config and README | Build only | Pending | Rehearse on second computer |
| NFR-060 | — | All | Persistent stores, UI, exception handlers and acceptance record | Build only | Pending | Manual evidence pending |
| NFR-061 | — | All | Persistent stores, UI, exception handlers and acceptance record | Build only | Pending | Manual evidence pending |
| NFR-062 | — | All | Persistent stores, UI, exception handlers and acceptance record | Build only | Pending | Manual evidence pending |
| NFR-063 | — | All | Persistent stores, UI, exception handlers and acceptance record | Build only | Pending | Passwords supplied privately |
| NFR-064 | — | All | Persistent stores, UI, exception handlers and acceptance record | Build only | Pending | Phase L results pending |

## Phase J mobile completion, 2026-12-14

On 2026-12-14 at 12:46 PM the user ran .\mvnw.cmd clean verify for Phase I. Oracle JDK 26.0.2.1, Maven 3.10.2 and Spring Boot 4.2.0 compiled 107 main and 6 test sources targeting release 25. BUILD SUCCESS in 17.583 seconds produced an executable JAR. All 34 tests passed with zero failures, errors or skips (CheckoutRulesTest 4, MerchApplicationTests 19, AdminRulesTest 4, IntegrationRulesTest 5, OrderReferenceTest 2). This resolves the earlier JDK verification gap.

Phase J clean verify passed 35 tests under the same toolchain after adding a history test. Mobile TypeScript, three isolated order tests, Metro Android and iOS bundling and the web build passed. Proceed to Phase K integration. Device acceptance remains scheduled for Phase L.

### Mobile SRS checklist

Implementation and isolated checks support the following assessment. Runtime acceptance remains open for each applicable group.

| SRS | Implemented behavior and Phase J changes |
| --- | --- |
| FR-169, FR-170, FR-174 | Expo Android and iOS customer flows use the shared REST API and platform header. No administrator screens. |
| FR-001 through 028 | Browse, combine filters and sort, inspect sizes, images and related items. Refresh stock and categories on return. Enforce merged limits, retain unavailable lines for removal and retry failed bag reads without overwriting stored items. |
| FR-029 through 052, FR-171 | Persistent Firebase authentication, email recheck on return, reset from account, profile limits, student ID validation and submission guards. Refresh eligibility when returning from verification. |
| FR-053 through 082, FR-175 | Check phone, fulfillment and address eligibility including PSGC fallback. Retry after network errors. Check a saved owner and cart attempt before stock validation, including when the last unit sold. Subtract purchased lines after confirmation. |
| Revised FR-083 through 096, FR-172, FR-173 | Simulated GCash, Maya and card, retry, authenticated order recovery, cash pickup and server expiry. Returning from simulation updates confirmation with the latest order. External payment flows superseded. |
| FR-097 through 120, FR-164 through 166 | Confirmation opens the correct customer's order. Refresh on foreground, avoid redundant polling, show cancellation results, distinguish paid cash and pickup states. New history entries expose actor labels without account IDs. Legacy labels remain blank. Expiry rechecks eligibility in the transaction. |
| FR-176 through 179 | Excluded by SRS. No admin app, store publishing, offline checkout or synchronized bag. |

### Verification and file inventory

- Mobile npx tsc --noEmit passed. No package lint or test script. Node 24 node --test mobile/tests/orders.test.mjs passed 3/3 with a module detection warning. Isolated client checks passed for session switches, 401/403, avoiding POST replay, bag subtraction and checkout line validation.
- Offline npx expo install --check exited successfully with limited validation. Installed Expo 58.1.3 and RN 0.88.2 checked against local package metadata. Local Expo start --localhost --port 8091 served Metro status and both platform index bundles with HTTP 200. No native UI launched.
- Backend .\mvnw.cmd -version and .\mvnw.cmd clean verify passed including regenerated OpenAPI comparison. Web npm run build passed with a 747.40 kB chunk warning. npm run lint exited successfully with 25 warnings. Node syntax checks for the three tools and git diff --check passed.
- Mobile screens changed (Screen.tsx suffix) include Home, Shop, ProductDetails, Cart, Account, AccountTab, ProfileForm, StudentVerification, Notifications, Orders, OrderDetails, ForgotPassword, VerifyEmail, Checkout, SimulatedPayment and OrderConfirmation.
- Other mobile files include AddToCartPanel, CartItemCard, CartContext, useForegroundRefresh, useStudentVerification, useCartProducts, navigation.types, checkout.service, order.types, checkout-key, order-lifecycle, profile-validation and tests/orders.test.mjs.
- Backend files include OrderRepository, FulfillmentRepository, PaymentExpirationService, OrderResponse, OrderHistoryResponse and IntegrationRulesTest. Web files include server-order.types.ts, AdminOrdersPage.tsx and OrderDetailsPage.tsx. Updated docs/openapi.json, both AGENTS files, README and this record.

### Phase L mobile manual acceptance checklist

All actual results pending. Use [startup instructions](../README.md#physical-device-startup), authorized disposable data, Android and iOS, web admin, verified student and NON_UC accounts. Record device, platform, order reference and observed result for each run.

| ID | Steps | Expected |
| --- | --- | --- |
| J01 | Open both LAN URLs, scan QR, browse, filter, sort and change stock from web. Background and reopen. | Images load, active listings and sizes reflect the change. |
| J02 | Merge guest items, restart offline, restore service, retry and sign in. | Bag survives, sizes stay separate, unavailable items can be removed. |
| J03 | Register, verify externally, reopen, reset password, edit profile, restart and sign out. | Email state refreshes, session persists until logout and protected data clears. |
| J04 | Submit student ID twice, approve on web and reopen checkout. Test registered and manual addresses. | Duplicate blocked, only verified student can select delivery, cash limited to pickup. |
| J05 | Interrupt last-unit checkout after submission, restart and check saved checkout. | One order, one deduction, unrelated edits retained. Admin sees correct platform. |
| J06 | Fail then retry each simulation. Interrupt and reopen payment. Let a separate unpaid online order expire. | One success per order, server status recovered, late payment blocked, stock restored once. |
| J07 | Open My Orders from confirmation, cancel eligible order, complete cash pickup and delivery on web, switch accounts. | Correct order, terminal actions blocked, payment and actor history consistent and private. |

Phase K can proceed. Live Firebase transactions, concurrency, deployed rules, LAN access, Docker Java 25 startup, browser acceptance and formal academic scope approval remain open. No live records or deployed configuration changed.

## Phase I integration and consistency

2026-12-14. Phase H and previous integration work retained. User verification succeeded as recorded above. Older verification reports below refer to earlier source revisions.

### SRS and implementation evidence

| Requirements | Changes or existing controls | Evidence and open work |
| --- | --- | --- |
| FR-164, FR-168 | Both clients use /api/v1 and Firebase Auth. Checked configured project ucverse-53220 including service account project ID without printing credentials. Local rules deny client data access. Session changes discard in-flight protected results. A current-token 401 ends the session without replaying a write. | Source and isolated client checks. No live connectivity or deployed-rule check. |
| FR-165 including duplicate row | Invalidate merchandise on mutations, checkout, recovery and cancellation. Refresh category data on focus when stale. Mobile refreshes current products before order submission without writing a shared cart. | Build and type checks. Device and browser refresh pending. |
| FR-166, FR-069, FR-097 through FR-104 | Reviewed lines use one order transaction across platforms. Per-user checkout records include a SHA-256 digest. Identical retries tolerate line reordering. Changed or legacy undigested requests require GET recovery. No counter reset. Strict integer and size checks protect checkout, adjustments and returns. Reject incomplete restoration data and invalid payment transitions. | Isolated Java tests passed. Live contention and rollback pending. |
| FR-167 | Inspected seed and reset modes, 10 products, three categories, inactive and active zero stock, size maps, admin and three verified-email customer scenarios. Added contact number to new verification fixtures. Six images exist and four use the existing fallback. | Utility syntax only. No seed, reset or repair executed. Current account state unknown. |
| FR-077 through FR-082, revised payment requirements | PSGC parent and label checks, bounded external requests, manual delivery fallback and ZIP validation. Payment replay checks ownership before returning a prior result. Preserved 30-minute deadline and paid cancellation restriction. | Isolated tests added. Real PSGC, payment and expiry checks pending. |
| NFR-039, 041 through 045, 047, 048 | Request deadlines, session guards, integer stock checks, local inventory history index and fewer repeated notification transactions. Existing category counter and student claims remain in place. | No latency or 24-hour claims. NFR-043 and 047 specify literal normalized document keys. Current category revision lock and hashed student keys differ. No migration performed. Index deployment and complete service/repository separation remain open. |

Older checkout IDs remain usable through the owner-scoped GET route. If a historical product lacks a complete integer stock map, inspect affected products, orders and inventory history read-only before proposing a separately approved reconciliation. Do not automatically rewrite any records.

### Verification

- Historical sandbox observation, superseded by the user run above. JAVA_HOME unset. PATH resolves Oracle javapath. Checked where.exe java, where.exe javac, java -version, javac -version and mvnw.cmd -version. Maven 3.10.2 reported Oracle 25.0.5.0.3. Neither specified 26 directory exists. A C drive search found only Java 25 compilers. No backend compilation, tests or startup attempted. The compiler target and Docker stages remain 25.
- Eight new test methods cover role boundaries, foreign payments, checkout recovery, checkout and payment replay, malformed stock, transitions and PSGC. The user subsequently verified all 34 tests.
- npm run build passed with a 747.40 kB main chunk warning. npm run lint passed with 25 warnings. Mobile npx tsc --noEmit passed. Temporary Vite and Expo Metro loopback checks returned HTTP 200. No browser or device acceptance performed.
- Isolated Node checks of transpiled client code passed for 401, 403, account changes during response parsing, no automatic POST replay, cart subtraction, duplicate lines, quantities, sizes and centavo totals. node --check passed for all three tools. git diff --check passed.
- Docker CLI absent. docker compose config --quiet could not run. No Docker startup. No live database or rule changes. The existing web/.env.local was preserved. Created ignored mobile/.env from public client settings and the current LAN address. Recheck LAN access on the target device. The approved campus pickup name still needs confirmation.

### Windows CMD verification

Run from the repository root. If this path is unavailable, substitute the actual Oracle 26.0.2.1 directory in the first set command. The final command checks the Maven runtime before running the build.

```bat
cd /d "%USERPROFILE%\ucverse\backend"
set "JAVA_HOME=C:\Program Files\Java\jdk-26.0.2.1"
if exist "%JAVA_HOME%\bin\javac.exe" set "PATH=%JAVA_HOME%\bin;%PATH%"
where java
where javac
java -version
javac -version
mvnw.cmd -version
mvnw.cmd -version | findstr /L /C:"Java version: 26.0.2.1, vendor: Oracle" && mvnw.cmd clean verify
```

After successful verification use the authorized test environment for startup. The scheduled expiration job can change eligible live orders. Run docker compose --env-file web/.env.local config --quiet from the project root when Docker is available.

### Manual acceptance additions

Use an authorized test database, a web admin, two customers, a phone and disposable records. Actual results for all rows are pending.

| ID | SRS | Steps | Expected | Actual / status |
| --- | --- | --- | --- | --- |
| I-01 | FR-164, 168 | Change accounts while loading orders. Request another customer's payments, checkout and notifications. | No previous account data. Foreign resources hidden. Guest 401 and wrong role 403. | Unrun / pending |
| I-02 | FR-165, 167 | Inspect demo fixtures. Edit price, category, visibility and size stock, then refresh both clients. | Values match admin. Inactive hidden, zero stock visible but unavailable. | Unrun / pending |
| I-03 | FR-069, 098, 166 | Race two purchases for one unit. Interrupt a response, retry with the same ID and then changed lines, recover by GET. | One sale, reference and counter increment. Changed retry conflicts. Unrelated cart edits retained. | Unrun / pending |
| I-04 | FR-097 through 104, revised payments | Race payment, cancellation, size removal and expiry at 30 minutes. Repeat cash confirmation. | Exactly one valid terminal payment or restoration. No negative stock, duplicate sale or lost size. | Unrun / pending |
| I-05 | FR-077 through 082 | Reuse registered address, change parents, mismatch codes and simulate directory outage with manual entry. | Invalid hierarchies rejected. Complete manual delivery works. | Unrun / pending |
| I-06 | FR-151, 157, 166 | Race case variants and two approvals for the same ID. Refresh eligibility, dashboard and both histories. | One winner each. Historical snapshots unchanged. | Unrun / pending |

### Phase I files

- Backend PsgcController, PsgcService, GlobalExceptionHandler, CustomerService, NotificationService, OrderService, OrderLifecycle, PaymentExpirationService, InventoryRepository, ProductRepository, ProductStock, OrderRepository and PaymentRepository. Tests in MerchApplicationTests, AdminRulesTest and IntegrationRulesTest.
- Web ProtectedRoute, useAdminProducts, useStoreCategories, ProductDeleteButton, AdminCategoriesPage, AdminOrdersPage, CheckoutPage, OrderDetailsPage, api.service, public-api.service and request-timeout.
- Mobile AuthContext, CheckoutScreen, api.service, checkout.service and ignored local environment. Shared product.types, tools/seed-demo.cjs, firestore.indexes.json, README.md and this combined progress and acceptance record.


## Phase H administrator acceptance

2026-12-14 follow-up on the existing Phase K workspace. The original SRS remains unchanged. This section supplements the manual record below. No live checks, rule deployments or data changes were made.

### SRS checklist

| Original requirements | Implementation and evidence | Outstanding verification |
| --- | --- | --- |
| FR-125?129 | Firebase login, browser persistence and claims. Sign-out returns to login. The 30-minute timer now covers the storefront too. Admin API errors handle invalid sessions and refresh claims on forbidden responses. MockMvc checks guest 401 and customer 403 across 34 admin operations and rejects admin checkout. | Browser refresh, multiple tabs, idle expiry, invalidated tokens and sign-out |
| FR-131?136 | All products, orders and profiles, pending and completed counts, completed-only centavos, verified students, NON_UC, pending requests, pickup and delivery. Removed stale server cache. Isolated tests cover refresh, totals and completed sales. | Compare with approved test records after mutations. Dashboard reads full collections separately, so simultaneous writes may require another refresh. |
| FR-138?147 | Search, filters, product maintenance, existing image references, size inventory, visibility and historical protection. Conflict handling now offers deactivation based on HTTP status. Size changes preserve inventory in a transaction. New sizes start empty. Removal requires zero stock and no pending or confirmed order using that size. Isolated tests cover preservation and inconsistent totals. | Product and inventory workflow, image rendering, historical protection, concurrent updates |
| FR-149?152 | Category PUT accepts optional create intent. Web sends true for create and false for edit. Transaction checks existence and case-insensitive name uniqueness. Legacy callers retain upsert behavior. Assigned categories remain protected. | Race two creates with identical IDs and case variants, then edit against deletion |
| FR-153?161 | Read-only profiles, completed spending, search and filters, order links, student decisions and revocation. Approval rechecks configured ID format. Admin responses expose original approval audit after revocation. Isolation test covers prior reviewer visibility. | Verify ID claim contention, notes, reviewer timestamps and eligibility on both clients |
| FR-097?110 and revised pickup payment | Existing transaction and lifecycle rules retained. Added order list payment method, historical unit price, filtered dashboard links and fulfillment labels. Cash requires unpaid ready pickup. Tests reject fractional and nonpositive amounts, paid repeats and failed cash while retaining online retries. | Firestore contention, stock movements, payment and status recovery. FR-099, FR-100 and FR-110 retain separate READY_FOR_PICKUP and SHIPPED states pending academic approval. |
| FR-111, 130, 137, 148, 162, 163 | Won't Have or optional. No courier integration, multi-role administration, new charts, uploads, exports or customer removal added. | None for this phase |

### Manual checks remaining

All items below are untested. Use authorized disposable test records only.

- [ ] Check direct route access and API errors as guest, customer and administrator. Confirm persistence, active token refresh, role revocation, sign-out, 30 minutes idle and return from a background tab.
- [ ] Check dashboard totals including cancelled orders and inactive products. Open sales and status links. Compare completed sales with the filtered order list.
- [ ] Create and edit categories and products, race duplicate names and IDs, block assigned category deletion, verify storefront visibility and try historical product deletion with deactivation fallback.
- [ ] Add sizes, record initial stock, stock out and adjust with reasons. Verify alerts, confirmations and dated history. Reject fractional and negative balances. Race size removal with checkout, cancellation and expiry. Confirm one sale and one eligible restoration.
- [ ] Search and filter read-only customers. Review from an order. Race two approvals for one ID, reject with a note, revoke with a reason and check both reviewers. Refresh both clients and verify historical classifications.
- [ ] Check pickup and delivery details, snapshots, payment history and status filters. Race last-unit orders, payment against cancellation, late simulation and duplicate cash confirmation. Verify one successful payment, no paid cancellation, terminal states and unchanged history.

### Verification and files

Maven Wrapper 3.10.2 clean verify passed on installed Oracle Java 25.0.5.0.3 targeting 25. The specified JDK 26 directory was absent. 26 tests passed with no failures, errors or skips, including generated OpenAPI comparison. Compiler deprecation and Lombok Unsafe warnings remain. Web production build passed with a 746.77 kB main chunk warning. Web lint passed with 25 warnings including React effects, purity and fast refresh. Mobile TypeScript passed after installing locked dependencies. Browser, device, Docker and live Firestore checks remain open.

- Backend files include AdminCategoryController, CategoryRequest, DashboardResponse, VerificationResponse, the category, product and verification repositories and services, PaymentRepository, DashboardService, MerchApplicationTests and AdminRulesTest.
- Web files include AuthContext, AdminLayout, useInventory, order-lifecycle, StockAdjustmentForm, ProductForm, ProductDeleteButton, AdminCategoriesPage, AdminDashboard, AdminOrdersPage, AdminVerificationPage, OrdersPage, OrderDetailsPage, dashboard.types and the admin-category, api, auth and verification services.
- Documentation includes README.md, docs/openapi.json and this combined traceability and acceptance checklist.


## 2026-12-14 · Phase K integration and verification

The original DOCX remains unchanged. Apply the payment revision in AGENTS.md. The workspace already contained uncommitted web and tools changes. Preserve them. No credentials, database records or Git history were changed during this batch.

| Scope | Changes and files | Evidence |
| --- | --- | --- |
| FR-060–075, FR-097–098 | CreateOrderRequest, OrderRepository, OrderResponse, web checkout.service.ts, server-order.types.ts, CheckoutPage, mobile checkout.types.ts and CheckoutScreen. Web submits device lines directly. Mobile checks its server cart against reviewed lines. Firestore checks availability and price, computes centavos, updates counters, sets hasOrders and assigns UC-sequence-suffix. Retry keys survive reload for identical inputs. | Compilation checks below. Concurrent transactions and lost responses need runtime tests. |
| FR-071, FR-105–106, FR-174 | AdminOrdersPage shows customer type and platform metadata. Old orders can lack both. | Check list and details with both clients. |
| FR-072, FR-112–117 | OrderConfirmationPage fetches by order ID under the signed-in account. CheckoutPage and SimulatedPaymentPage use the recoverable URL. Customer OrderDetailsPage and mobile order-lifecycle restrict cancellation to pending unpaid orders. Admin cancellation remains available for unpaid pending or confirmed orders. | Verify refresh, cross-account access and duplicate cancellation. |
| FR-083–096 | PaymentRepository and PaymentExpirationService share the exact deadline. application.properties uses app.payment.expiration-minutes. SchedulingConfig already enables the job. AdminPaymentController no longer exposes refunds. | Verify boundary, failed retries, simultaneous success attempts and stock restoration. |

## Payment revision for academic review

* FR-083–090 including duplicated FR-083/084 rows, FR-172–173. Both clients shall offer simulated GCash, Maya and card. The signed-in owner chooses a simulated result. The backend shall validate the order, amount, deadline and request ID, record the result once, and return authoritative status. Clients shall reload the order after interruption. No financial credentials, real funds, redirects, external webhooks, return pages or deep links are involved.
* FR-091–096. Allow failed attempts to retry before 30 minutes. Cancel expired unpaid online orders and restore stock once. Only administrators may confirm cash for pickup. Refunds and live payments remain excluded. Retain the paid cancellation block pending academic clarification.
* NFR-003, 014–015, 036, 038, 040, 050. Measure order save without simulated interaction. Retain Firebase secret isolation. Replace signature and event replay tests with ownership, invalid provider, idempotency, duplicate success and status recovery tests. Keep PSGC as the external address client.
* Revise the scope, integration tables, architecture and sequence diagrams, milestones, risks, glossary, payment schema, API appendix and acceptance tests. Show web/mobile to Spring Boot to Firestore. Replace hosted checkout, webhook and return paths with authenticated POST /api/v1/orders/{orderId}/payments/simulate and GET /api/v1/orders/{orderId}. Test success, failure, retry, leaving unpaid, expiry and cash pickup.

## Integration follow-up

* FR-044-050, FR-153-161. Registration and interrupted profile creation can submit a student number. CustomerService, CustomerRepository and VerificationRepository create a pending request atomically, keep applicants NON_UC and check legacy verified profiles plus a per-number claim at approval. Revocation requires an explicit flag and a note. The approval audit fields and historical orders are retained. AdminCustomersPage, AdminOrdersPage and AdminVerificationPage include search, review links, filters and contact information. Existing records may lack new fields.
* FR-053-079, 112-120, 174. GET /api/v1/orders/checkout/{checkoutId} looks up a prior submission under the signed-in UID before checkout resumes. Clients persist attempt IDs, pass X-Client-Platform and send PSGC codes with formatted delivery text. Pickup snapshots use PICKUP_POINT_NAME. Confirmation links to My Orders. Mobile AccountTabScreen and CartScreen support that route. Both clients persist simulated payment request IDs by order, provider and outcome.
* FR-125-135, 138-152, 164-168. SecurityConfig now allows customer verification and notification endpoints for CUSTOMER. Unmatched routes still deny access. AuthContext keeps the same user mounted during token refresh. AdminLayout checks 30-minute inactivity. ProductRepository checks category assignment inside the product transaction. CategoryRepository serializes name checks. Local firestore.rules denies direct client access and has not been deployed. Dashboard code counts completed-order sales. Seed source defines ten products, three categories, inactive and zero-stock merchandise and four demo identities. Updated the non-UC seed status and syntax checked the script without running it.
* New Firestore writes include counters/orders, counters/categoryNames and verifiedStudentNumbers. No migration, historical counter backfill or live data reset was performed. Older order references stay unchanged. The simulator is final. README.md covers local startup and demo accounts.

## Checks

* Web production build passed with Vite's bundle size warning. The configured web Oxlint script exited 0 with 31 warnings. CheckoutPage now derives the displayed phone and eligible fulfillment choices from the current profile and draft. Mobile local tsc --noEmit passed. Node syntax check passed for tools/seed-demo.cjs.
* The original sandbox-only Maven results are superseded. Running the installed wrapper in the normal Windows environment resolved the cache and archive issues. Maven 3.10.2 clean verify compiled 105 main sources and 3 test sources for release 25, ran 18 tests with zero failures, errors or skips, and packaged backend/target/merch-0.0.1-SNAPSHOT.jar. All 122 application class files use major 69. The Spring test context substitutes Firebase Auth, FirebaseApp, Firestore, the verification service and the scheduled expiration job. This does not establish live Firestore behavior.
* Scope remains open for full SRS sign-off. Use the original numbered requirements alongside this revision. FR-100 uses Shipped in the original path. Existing pickup uses READY_FOR_PICKUP. Confirm the academic wording and the paid cancellation policy before changing either. The original SRS was not edited.

## Verified Java environment

Windows 11 AMD64, UTF-8, Maven wrapper 3.10.2, Oracle JDK 26.0.2.1 at C:\Program Files\Java\jdk-26.0.2.1. Confirmed using mvnw.cmd -version. JDK 26 is authorized for local development, compilation and tests. No additional JDK is required. Use a process-local JAVA_HOME when the sandbox differs from CMD.

Final implementation decision (2026-12-21). Spring Boot 4.2.0 inherits maven.compiler.release from java.version (26). Both Docker stages use Eclipse Temurin 26.

Earlier verification (before migration). The clean verification build confirmed Java 25 bytecode. Compose configuration passed with web/.env.local. Actual container execution remains to be checked.

## Phase K changes and acceptance results

* NFR-007, 009, 012, 013, 017, 042 and 062. GlobalExceptionHandler returns the API error shape for business rejections and hides internal server failure details. OrderService checks the submitting account before repository access. application.properties rejects fractional JSON quantities and centavos. Removed the unused StudentDocumentService, its multipart settings and blank document-path writes. This also prevents attempts to create an uploads directory on startup as a non-root user.
* NFR-031. [OpenAPI 3.1](openapi.json) contains 67 operations on 57 paths and 45 schemas. OpenApiContract derives the route inventory from Spring with request and response types. All 155 schema references resolved. It describes transport shapes. Conditional business rules remain in the services.
* NFR-039. The mobile API client has a nine-second deadline including token retrieval, forwards cancellation, and checks for account switches before sending requests. A Node harness ran the transpiled mobile client with simulated transport. Account change, explicit cancellation, timeout (9,005 ms) and successful retry passed. Device timing is unverified.
* NFR-056-059 and 063. Backend and web Dockerfiles use non-root runtime users. Production Nginx listens on container port 8080. The Compose development web service still uses 5173. Update any standalone production port mapping accordingly. The Compose pickup setting is configurable. README.md and both client .env.example templates document setup. No private credential or live demo password is included.

### Automated acceptance checks

| Check | Result | Evidence |
|---|---|---|
| Guest catalog access | Pass | MockMvc read the active product query with an empty result |
| Invalid or missing authorization | Pass | Order endpoint returned 401 |
| Customer and administrator boundaries | Pass | Forbidden order management and checkout requests returned 403 |
| Unverified email | Pass | Checkout refused before database access |
| Changed account during checkout | Pass | No database call occurred |
| Other customer's order | Pass | Same 404 response as missing order |
| Delivery eligibility | Pass | Denied ineligible account, cash delivery and blank address |
| Invalid stock and price | Pass | Refused negative and fractional quantity and zero price |
| Payment permissions | Pass | Customer could neither simulate cash nor confirm pickup payment |
| Cancellation and fulfillment | Pass | Lifecycle unit tests checked paid and terminal states |
| Deadline | Pass | Exact boundary tested independently of scheduled job |
| CORS | Pass | Disallowed origin failed preflight |
| API contract | Pass | Spring route and DTO comparison |
| Live Firebase transactions, actual web and Expo flows | Not tested | Use the manual steps below |
| Docker image build and runtime | Not tested | Compose validation passed. Docker Desktop engine pipe unavailable |

### Manual test record

Use a designated test project and record the order reference and observed results without personal data. For each platform replace Not tested with Pass or Fail and a short observation.

| Scenario | Expected observation | Web | Mobile |
|---|---|---|---|
| Browse, search, filter, sort | Same active catalog and correct out-of-stock state | Not tested | Not tested |
| Bag and sign-in | Same-size lines merge, distinct sizes survive refresh and login | Not tested | Not tested |
| Registration and recovery | Profile and verification request saved once | Not tested | Not tested |
| Student verification | Delivery enabled only after approval | Not tested | Not tested |
| Pickup with cash | Pending unpaid order, administrator confirms cash before completion | Not tested | Not tested |
| Delivery with address | Verified student sees online methods and correct saved address | Not tested | Not tested |
| Simulated payment and retry | Failure then success, one paid transaction for each order | Not tested | Not tested |
| Interrupted checkout | One order, one stock deduction, bag retained until confirmation | Not tested | Not tested |
| Cancellation and expiry | Stock restored exactly once | Not tested | Not tested |
| History and status refresh | Same totals and current status on both platforms | Not tested | Not tested |

## Next verification batch

1. Follow README startup with Docker Desktop available or use the local Spring process. Confirm the selected Firebase project, actual pickup point, deployed rules and demo identities. Do not reset data.
2. On both clients browse as guest, filter and sort, merge sizes and refresh the bag. Register a pending student, interrupt registration, recover and verify email. Check guest 401, wrong-role 403, 404 when a second customer requests the first customer's order and admin-only cash confirmation.
3. Verify NON_UC and pending pickup only, verified delivery online only, registered address reuse, manual PSGC fallback and stock or price changes at submission. Test last-unit contention, dropped checkout responses, cart edits, duplicate submits and confirmation reload. Verify one order, one counter increment and accurate stock movements.
4. Simulate GCash, Maya and card success and failure. Retry and replay each request. Check unpaid and failed orders just before and at 30 minutes. Race cancellation with payment and confirm exactly one inventory restoration. Check cash confirmation and completion, terminal states, order snapshots, My Orders refresh and mobile foreground refresh.
5. Verify admin token refresh and inactivity, duplicate category and student ID races, revocation, historical product protection, inventory history, dashboard totals and cross-client visibility. Test registration with real configured student ID format and failed profile creation. Complete Docker runtime, accessibility, shared module parity, lint and performance checks. Record that NFR-054 names Spring Boot 3.x while the approved project uses 4.2.0. Browser, device, Firestore and concurrency behavior remain unverified.
