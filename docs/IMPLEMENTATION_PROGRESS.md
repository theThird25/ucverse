# UCverse implementation progress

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

Windows 11 AMD64, UTF-8, Maven wrapper 3.10.2, Oracle JDK 26.0.2.1 at C:\Users\alibo\.jdks\jdk-26.0.2.1. Confirmed using mvnw.cmd -version. JDK 26 is authorized for local development, compilation and tests. No additional JDK is required. Use a process-local JAVA_HOME when the sandbox differs from CMD.

Spring Boot 4.2.0 inherits maven.compiler.release from java.version (25). Retain Temurin 25 JDK and JRE in Docker. The clean verification build confirmed Java 25 bytecode. Compose configuration passed with web/.env.local. Actual container execution remains to be checked.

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
