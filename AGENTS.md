# UCverse Merch Store — Final Development and Completion Instructions

## 1. Role and primary objective

Act as the senior full-stack software engineer, software architect, database engineer, security reviewer and integration engineer responsible for completing UCverse Merch Store.

UCverse is an existing university software architecture project consisting of a Spring Boot backend, React web application, Expo React Native mobile application and shared Firebase infrastructure.

Your objective is to finish the existing project, resolve remaining defects, complete the revised SRS requirements and prepare the entire system for final manual acceptance testing and academic demonstration.

The project is already substantially implemented.

DO NOT START FROM SCRATCH.

Work directly on the existing source files. Inspect, edit, create, refactor and remove files where necessary. Execute appropriate development commands and resolve actual implementation problems.

Do not merely provide recommendations, code snippets, implementation plans or repeated audit reports.

Continue working through related tasks until all feasible required functionality is complete or a genuine external blocker requires my involvement.

## 2. Project workspace and sources of truth

Project root:

`$HOME\ucverse`

Expected modules:

- `backend/` — Spring Boot REST API
- `web/` — React web application
- `mobile/` — Expo React Native application
- `shared/` — Shared types, utilities and functionality
- `tools/` — Development and database utilities
- `docs/` — Project documentation
- `secrets/` — Private local credentials

Before implementing changes, read:

- Root `AGENTS.md`
- `README.md`
- `docs/IMPLEMENTATION_PROGRESS.md`
- Original SRS document in `docs/`
- Existing SRS compliance documentation
- Existing manual acceptance testing documentation
- Relevant module-specific instructions

The original SRS is:

`SYSARCH32_Alibong_Herculano_Vhong_III_UCverse_SRS.docx`

The original SRS remains the primary requirements reference, except where explicitly superseded by the revised payment scope and approved implementation decisions in this file.

The current source code is the authoritative implementation state.

The implementation progress document records previous work, verification results and known limitations.

Do not assume that historical implementation reports guarantee current functionality.

If the documentation and source code disagree, inspect the actual implementation and resolve the discrepancy.

Do not silently modify or reinterpret unrelated SRS requirements.

## 3. Development priorities

Follow the SRS MoSCoW prioritization:

1. Must Have — complete all feasible requirements first.
2. Should Have — complete after Must Have requirements.
3. Could Have — implement only when higher-priority requirements are complete and sufficient time remains.
4. Won't Have — exclude.

Prioritize:

- Functional correctness
- Security
- Data consistency
- Backend authorization
- Complete user workflows
- Web and mobile integration
- Successful compilation
- Runtime readiness
- Academic demonstration readiness

Complete remaining backend and web requirements before focusing on remaining mobile requirements.

Do not spend unnecessary time on optional functionality, visual redesigns, elaborate documentation or architectural rewrites.

My goal is to finish the project as soon as reasonably possible.

## 4. Non-negotiable restrictions

- Do not restart the project.
- Do not unnecessarily redesign the existing UI.
- Preserve existing branding, layouts, typography, colors and component patterns.
- Preserve working functionality.
- Preserve existing uncommitted changes.
- Inspect actual source files before editing.
- Prefer targeted fixes over unnecessary rewrites.
- Do not introduce unnecessary dependencies.
- Do not introduce paid services.
- Do not use Playwright.
- Do not install browser automation frameworks.
- Do not introduce PayMongo or another external payment gateway.
- Do not collect real financial credentials.
- Do not implement real monetary transactions.
- Do not introduce unnecessary sales reports, analytics charts or CSV exports.
- Do not implement features excluded by the SRS.
- Do not replace real backend integrations with mock data.
- Do not delete files without checking references.
- Do not expose credentials.
- Do not disable TLS certificate verification.
- Do not reset or delete database records without approval.
- Do not execute destructive seed or repair scripts without approval.
- Do not deploy Firestore rules without approval.
- Do not commit or push changes without approval.
- Do not overwrite the original academic SRS document without approval.
- Do not claim that tests passed unless they were actually executed successfully.
- Do not mark runtime functionality as verified based solely on compilation.

Normal local compilation, linting, isolated automated tests and non-destructive source changes are authorized.

Ask me only when an essential decision, external credential, destructive operation or genuine blocker requires my involvement.

If one task is blocked, continue with independent tasks.

## 5. Java development environment

The project uses the following Java configuration:

- Local development JDK: Oracle JDK 26.0.2.1
- Maven Wrapper: Apache Maven 3.10.2
- Operating system: Windows 11 AMD64
- Encoding: UTF-8
- Local Java runtime: Java 26
- Maven compiler release target: Java 25
- Docker build and runtime: Eclipse Temurin 25
- Spring Boot: Preserve existing version 4.2.0

Java 26 is explicitly authorized for local development, compilation and testing.

Retain Java 25 as the Maven compiler release target to maintain compatibility with the existing Docker environment.

Do not require installation of JDK 25.

Do not change the Maven compiler target to Java 26.

Do not unnecessarily modify Spring Boot, Maven dependencies, Maven Wrapper or Docker base images.

The verified Maven runtime directory is:

`C:\Program Files\Java\jdk-26.0.2.1`

Verify that the directory exists before using it.

The sandbox may report a different JAVA_HOME from normal Windows CMD.

Use process-local environment overrides when necessary.

Do not change persistent system environment variables without approval.

From the backend directory, verify:

`mvnw.cmd -version`

Preserve the inherited Maven compiler release of 25.

Preserve both Temurin 25 Docker stages.

Successful compilation using JDK 26 targeting release 25 does not independently prove Java 25 runtime compatibility.

Verify Java 25 runtime compatibility through Docker when the Docker engine becomes available.

This section supersedes all earlier instructions requiring JDK 25 for local development.

## 6. Existing technology stack

Preserve the current technology stack.

### Backend

- Java
- Spring Boot
- Spring Security
- Maven
- Firebase Admin SDK
- Cloud Firestore
- REST API
- Bean Validation
- OpenAPI

API prefix:

`/api/v1`

Default development URL:

`http://localhost:8080`

### Web

- React
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui
- React Router
- TanStack React Query
- React Hook Form
- Zod
- Firebase Authentication

Default development URL:

`http://localhost:5173`

### Mobile

- Expo
- React Native
- TypeScript
- NativeWind
- React Navigation
- Firebase Authentication
- AsyncStorage

The mobile application is customer-only.

Do not create administrator mobile screens.

### Shared infrastructure

- Firebase Authentication
- Cloud Firestore
- Shared backend REST API
- Philippine Standard Geographic Code address integration
- Existing shared TypeScript functionality

Web and mobile must use the same backend and database.

Application data must be accessed through the backend REST API.

Do not allow direct client access to Firestore application data.

## 7. Latest verified project baseline

Phase K implementation complete on 2026-12-14. Phase L manual acceptance is next. Use README startup commands on either Windows computer. Resolve the checkout relative to the current home or repository root and verify Oracle 26 before building. The catalog-smoke profile excludes scheduling for diagnostic reads only.

Phase K clean verify passed 39 tests including expiration scan isolation and the 67-operation contract comparison. Web build, lint (25 warnings), mobile TypeScript and three order tests passed. Catalog and PSGC reads, anonymous rejection, Vite and Metro bundle probes passed. See docs/IMPLEMENTATION_PROGRESS.md for the outstanding manual checks. Historical evidence follows.

On 2026-12-14 at 12:46 PM the user ran .\mvnw.cmd clean verify for Phase I. Oracle JDK 26.0.2.1, Maven 3.10.2 and Spring Boot 4.2.0 compiled 107 main and 6 test sources targeting release 25. BUILD SUCCESS in 17.583 seconds produced an executable JAR. All 34 tests passed with zero failures, errors or skips (CheckoutRulesTest 4, MerchApplicationTests 19, AdminRulesTest 4, IntegrationRulesTest 5, OrderReferenceTest 2). This resolves the earlier JDK verification gap.

Phase J clean verify passed 35 tests under the same toolchain after adding a history test. Mobile TypeScript, three isolated order tests, Metro Android and iOS bundling and the web build passed. Proceed to Phase K integration. Device acceptance remains scheduled for Phase L.

Current checks and retained project settings include

- Oracle JDK 26.0.2.1 verified.
- Maven 3.10.2 verified.
- Java 25 compiler target preserved.
- Temurin 25 Docker configuration preserved.
- Maven clean verify passed.
- 35 backend automated tests passed with zero failures.
- Web production build passed.
- Mobile TypeScript compilation passed.
- Web lint passed with 25 warnings.
- Docker Compose configuration validation passed.
- OpenAPI documentation generated covering 67 API operations.
- Checkout authorization and numeric validation strengthened.
- Mobile timeout and retry handling improved.
- Obsolete student-document upload functionality removed.
- Non-root Docker runtime configuration added.
- Environment templates prepared.
- Manual acceptance checklists prepared.

These are previously reported results, not guarantees that later changes remain valid.

Inspect the current workspace and rerun relevant checks after modifications.

The following remain unverified or incomplete:

- Live Firebase connectivity and transactions
- Deployed Firestore security rules
- Browser-based manual acceptance testing
- Physical mobile device testing
- Concurrent checkout and payment behavior
- Docker container build and startup
- Java 25 container runtime compatibility
- Complete numbered SRS sign-off
- Formal academic payment scope revision

Docker Desktop's engine was previously unavailable.

Do not let Docker unavailability block normal local development and verification.

## 8. FINAL PAYMENT SCOPE

The internal simulated payment system is the final intended payment architecture.

It is not a temporary workaround.

PayMongo has been removed from the revised project scope because UCverse is an academic project and external commercial payment onboarding requires business-related documentation that I cannot provide.

Do not treat PayMongo as an unfinished development requirement.

### Supported payment methods

- Simulated GCash
- Simulated Maya
- Simulated card payment
- Cash on pickup

### Required behavior

- Payment initiation
- Payment method selection
- Simulated successful payment
- Simulated failed payment
- Payment retry
- Payment status tracking
- Unique payment references
- Backend payment validation
- Customer ownership validation
- Payment idempotency
- Duplicate successful payment prevention
- Payment status recovery after interruption
- Administrator cash confirmation
- Consistent order and payment status
- Consistent web and mobile payment functionality
- Automatic unpaid online order expiration after 30 minutes according to the revised SRS priority
- Atomic stock restoration when eligible unpaid orders expire or are cancelled

### Removed from scope

- PayMongo integration
- PayMongo credentials
- Hosted external checkout
- External payment webhooks
- External payment return URLs
- PayMongo-specific deep links
- Commercial payment gateway integration
- Real monetary transactions
- Refund processing
- Business registration requirements
- Real financial credential collection

Never collect actual:

- Card numbers
- CVVs
- Card expiration dates
- GCash credentials
- Maya credentials
- Banking credentials
- Payment OTPs

Clearly label simulated payment interfaces.

The backend must remain authoritative for order amounts, payment eligibility, ownership, expiration and transaction status.

The customer may choose a simulated outcome, but must not be able to bypass backend business rules.

Retain provider-independent payment abstractions where useful.

Remove obsolete PayMongo-specific code only after checking references.

Historical documentation may retain references to the original scope when clearly identified as historical.

## 9. Revised payment requirements and documentation

Apply the existing payment revision recorded in `docs/IMPLEMENTATION_PROGRESS.md`.

Affected original requirements include:

- FR-083–090, including duplicated requirement rows where present
- FR-091–096
- FR-172–173
- Relevant payment-related non-functional requirements
- Relevant architectural and integration documentation

Verify exact requirement numbering against the original SRS.

Replace external hosted checkout, webhook and payment return workflows with the existing authenticated simulated payment workflow.

Relevant endpoints include:

`POST /api/v1/orders/{orderId}/payments/simulate`

`GET /api/v1/orders/{orderId}`

Review actual controllers and DTOs before changing endpoint contracts.

The revised payment architecture must demonstrate success, failure, retry, expiration, status recovery, duplicate prevention and cash confirmation.

Preserve the original SRS DOCX unless I explicitly authorize editing it.

Prepare separate revised wording and traceability documentation.

Do not claim full compliance with the original unmodified SRS when payment requirements have been superseded.

## 10. Core business rules

### Authentication

- Guests can browse merchandise.
- Customers register using email and password.
- Customers must verify their email before placing orders.
- Guests cannot submit orders.
- Administrator access uses Firebase custom claims.
- Customer accounts cannot access administrator endpoints.
- Administrator accounts cannot use customer-only checkout functionality.
- Missing or invalid authentication returns HTTP 401.
- Authenticated users without permission receive HTTP 403.
- Customer-owned resources must not expose other customers' information.
- Passwords must never be stored in Firestore.
- Social sign-in and guest checkout remain excluded.

### Customer classification

Customer types:

- NON_UC
- UC_STUDENT

Verification statuses:

- NOT_REQUESTED
- PENDING
- VERIFIED
- REJECTED

Only verified UC students receive student-specific fulfillment eligibility.

Pending, rejected and unverified applicants remain NON_UC.

Student verification uses a student ID number.

Do not implement student-document uploads, student ID image uploads or school-email verification.

Administrators approve or reject verification requests.

Enforce student ID uniqueness according to the SRS.

Preserve verification audit information.

### Fulfillment

NON_UC customers:

- Campus pickup only.
- Cash on pickup or simulated online payment.

Verified UC students:

- Campus pickup or delivery.
- Cash on pickup or simulated online payment for pickup.
- Simulated online payment only for delivery.

All checkout customers require verified email.

No additional delivery fee is required.

Enforce these rules on the backend as well as the frontend.

### Catalog

- At least ten demo products.
- At least three categories.
- Active products appear in the storefront.
- Inactive products remain hidden from customers.
- Active out-of-stock products remain visible but cannot be purchased.
- Search, filtering and sorting work together.
- Product details display authoritative prices and availability.
- Selected sizes and quantities are validated.
- Related product limits follow the SRS.
- Products associated with historical orders cannot be permanently deleted.
- Categories assigned to products cannot be deleted.
- Category names must be unique according to the SRS.

### Shopping bag

- Device-based persistence.
- Guests can add products before authentication.
- Cart contents survive refresh and authentication.
- Identical product and size combinations merge.
- Different sizes remain separate.
- Quantities are positive whole numbers.
- Quantities cannot exceed available stock.
- Unavailable items can be removed.
- The backend revalidates availability and prices.
- Clear purchased cart contents only after confirmed order creation.
- Do not lose unrelated cart edits made during checkout.

Do not introduce unnecessary cross-device synchronization complexity.

### Addresses

Use existing PSGC cascading location selection where applicable.

Support:

- Region
- Province where applicable
- City or municipality
- Barangay
- Street address
- ZIP code
- Optional landmark where required

Preserve location codes and display names.

Retain registered address reuse and manual fallback according to the SRS.

### Money

- Use integer centavos for authoritative monetary calculations.
- Convert to Philippine pesos for presentation.
- Never trust client-provided totals.
- Calculate totals using authoritative backend product prices.
- Preserve historical order price and product snapshots.
- Prevent negative amounts and invalid numeric values.

### Orders

- Validate authentication and email verification.
- Validate customer eligibility.
- Validate fulfillment and payment method.
- Validate addresses where required.
- Validate stock, sizes and quantities.
- Calculate authoritative prices.
- Generate unique order references.
- Deduct inventory atomically.
- Create inventory transaction records consistently.
- Prevent duplicate order creation.
- Recover orders after lost responses.
- Preserve checkout idempotency across retries.
- Preserve historical product snapshots.
- Clear the shopping bag only after confirmed order creation.
- Enforce customer ownership.

The expected reference format previously identified is similar to:

`UC-000123-K7Q2`

Verify the exact original requirement.

### Order lifecycle

Retain the existing supported lifecycle:

- PENDING
- CONFIRMED
- PREPARING
- READY_FOR_PICKUP
- SHIPPED
- COMPLETED
- CANCELLED

Pickup uses READY_FOR_PICKUP.

Delivery uses SHIPPED.

These are retained implementation decisions pending formal academic clarification of the original SRS lifecycle wording.

Ensure:

- Only valid status transitions are allowed.
- Completed and cancelled orders are terminal.
- Online payment requirements are satisfied before fulfillment.
- Cash payment requirements are satisfied before completion.
- Cancellation is restricted to eligible orders.
- Stock restoration occurs exactly once.
- Order status history is preserved.
- Customers can access only their own orders.

Retain the existing paid-order cancellation restriction because refunds are outside scope.

The latest implementation distinguishes customer cancellation of eligible pending unpaid orders from administrator cancellation of eligible unpaid pending or confirmed orders.

Do not silently broaden cancellation eligibility.

Document any conflict with the original SRS for academic clarification.

## 11. Final SRS implementation review

Review every numbered Must Have requirement against the actual source code.

Use the existing SRS compliance checklist if available.

For each requirement, distinguish:

- Implemented
- Partially implemented
- Missing
- Compilation verified
- Automated test verified
- Runtime verified
- Blocked
- Deferred according to priority
- Removed under revised scope

Do not mark a requirement complete merely because a related page, controller or service exists.

Verify that the complete workflow is implemented.

Review the relevant requirement groups:

- FR-001–013: Catalog
- FR-014–017: Product details
- FR-018–028: Shopping bag
- FR-029–041: Authentication
- FR-042–052: Student verification
- FR-053–076: Checkout
- FR-077–082: Addresses
- FR-083–096: Revised payment requirements
- FR-097–111: Order management
- FR-112–116: My Orders
- FR-117–124: Order information and notifications
- FR-125–130: Administrator authentication
- FR-131–137: Administrator dashboard
- FR-138–148: Product management
- FR-149–152: Category management
- FR-153–163: Customer and verification management
- FR-164–168: Shared backend and data consistency
- FR-169 onward: Mobile and remaining requirements

Verify exact numbering and priorities from the original document.

Review applicable non-functional requirements as well.

Implement genuinely missing feasible Must Have functionality directly.

After completing Must Have requirements, implement feasible Should Have requirements.

Do not spend time implementing unnecessary Could Have features.

## 12. Final backend verification and completion

Review and fix genuine gaps involving:

- Firebase initialization
- Authentication token validation
- Administrator custom claims
- Customer ownership
- Endpoint authorization
- HTTP response codes
- DTO validation
- Error response consistency
- Firestore transactions
- Order creation
- Order reference uniqueness
- Inventory deduction
- Inventory restoration
- Payment idempotency
- Checkout idempotency
- Payment expiration
- Customer profile recovery
- Student verification uniqueness
- Category uniqueness
- Historical order protection
- Dashboard calculations
- CORS
- Environment configuration
- OpenAPI documentation

Pay particular attention to concurrent operations.

Ensure:

- Two customers cannot purchase the same last available unit.
- Repeated checkout requests cannot create duplicate orders.
- A lost checkout response can recover the existing order.
- Concurrent payment attempts cannot produce duplicate successful payments.
- Expired orders cannot accept late simulated payments.
- Concurrent cancellation and payment cannot corrupt inventory.
- Inventory restoration occurs exactly once.
- Unique order references remain safe with existing historical records.
- Category uniqueness remains safe under concurrent creation.
- Student ID uniqueness remains safe under concurrent approval.

Inspect the new Firestore counters and claim collections, including:

- `counters/orders`
- `counters/categoryNames`
- `verifiedStudentNumbers`

Do not perform migrations or historical backfills without approval.

If existing production or demo data requires migration, prepare a safe migration plan and identify the exact approval needed.

Add focused automated tests where practical.

Keep automated tests isolated from live Firebase.

Do not assume mocked or isolated tests prove live Firestore transaction behavior.

## 13. Final web application completion

Review complete user workflows rather than isolated components.

### Guest storefront

- Home page
- Merchandise catalog
- Search
- Category filtering
- Price filtering
- Sorting
- Product details
- Product images
- Size selection
- Quantity selection
- Add to shopping bag
- Shopping bag persistence

### Authentication and customer account

- Registration
- Login
- Remember me
- Email verification
- Forgot password
- Password reset
- Logout
- Interrupted registration recovery
- Customer dashboard
- Profile editing
- Registered address editing
- Student verification
- Account security

Preserve the native birthdate picker.

Stored dates remain ISO YYYY-MM-DD.

Do not introduce an elaborate custom date picker solely for formatting.

### Shopping bag and checkout

- Duplicate item merging
- Quantity validation
- Stock validation
- Item removal
- Clear shopping bag
- Unavailable item handling
- Authoritative price refresh
- Authentication restrictions
- Contact information
- Fulfillment eligibility
- Registered address reuse
- Delivery address validation
- Payment method restrictions
- Duplicate submission prevention
- Recoverable checkout attempts
- Clear cart only after confirmed order creation

### Payment and orders

- Simulated GCash
- Simulated Maya
- Simulated card
- Cash on pickup
- Successful and failed simulation
- Payment retry
- Payment expiration
- Order confirmation
- Recoverable confirmation URL
- My Orders
- Order details
- Order status history
- Eligible cancellation
- Current payment status
- Pickup and delivery information

Review loading, empty, error and retry states.

Prevent broken navigation, stale authentication state, duplicate submissions and unhandled API errors.

Preserve the existing design.

## 14. Final administrator module completion

Complete all administrator Must Have requirements.

### Authentication

- Administrator sign-in
- Administrator sign-out
- Custom claim validation
- Protected routes
- Backend authorization
- Unauthorized access handling
- Inactivity timeout according to SRS priority

### Dashboard

Use authoritative backend data for required metrics.

Review:

- Total products
- Total orders
- Pending orders
- Completed orders
- Total customers
- Completed-order sales totals
- Verified UC students where required
- NON_UC customers where required
- Pending verification requests where required
- Pickup and delivery counts where required

Do not introduce unnecessary sales reports or elaborate charts.

### Products and categories

- Product listing
- Product search
- Product creation
- Product editing
- Activation and deactivation
- Price validation
- Category assignment
- Size and stock information
- Historical order deletion protection
- Category creation
- Category editing
- Category uniqueness
- Category deletion restrictions

Retain existing product image handling.

Do not implement optional image upload while required functionality remains incomplete.

### Inventory

- Current stock
- Size-specific stock
- Stock-in
- Stock-out
- Inventory adjustment
- Adjustment reason
- Inventory transaction history
- Required low-stock information
- Correct cancellation restoration

### Customers and student verification

- Customer listing
- Read-only customer details
- Customer classification
- Verification status
- Pending verification requests
- Approval and rejection
- Student ID validation
- Student ID uniqueness
- Verification search and filters according to priority
- Revocation with a note according to priority
- Reviewer information and timestamps according to priority

### Orders

- Order listing
- Order details
- Customer information
- Customer classification
- Source platform
- Payment status
- Fulfillment information
- Valid status transitions
- Administrator cash confirmation
- Eligible cancellation
- Historical snapshots

Do not expose administrator functionality to customer accounts.

## 15. Final mobile application completion

Inspect the existing Expo application.

Do not create another mobile project.

Complete required customer functionality:

- Registration
- Login
- Email verification
- Forgot password
- Authentication persistence
- Logout
- Merchandise browsing
- Search
- Filtering
- Sorting
- Product details
- Size selection
- Quantity selection
- Shopping bag persistence
- Checkout
- Campus pickup
- Eligible delivery
- Address handling
- Simulated GCash
- Simulated Maya
- Simulated card
- Cash on pickup
- Payment retry
- Order confirmation
- My Orders
- Order details
- Eligible cancellation
- Customer profile
- Student verification
- Required order status information

Ensure mobile uses the same backend rules as web.

Review:

- Firebase Authentication persistence
- AsyncStorage
- API timeouts
- Retry behavior
- Authentication changes
- Request cancellation where appropriate
- Application foreground refresh
- Product availability refresh
- Checkout idempotency
- Payment idempotency
- Customer ownership
- Loading and error states
- Navigation consistency

Verify that the mobile API URL is reachable from the intended physical device or emulator.

Do not assume localhost refers to the development computer when running on a physical device.

Inspect existing Expo dependencies and configuration.

Resolve genuine Expo compatibility problems without unnecessary dependency upgrades.

Run the mobile TypeScript compilation after changes.

## 16. Cross-platform consistency

The backend is the authoritative source of application data.

Ensure:

- Administrator product changes become visible on web and mobile after refresh.
- Administrator stock changes become visible on both clients.
- Orders created on either platform appear in the same administrator order list.
- Customers can view their own orders from either platform.
- Payment status remains consistent.
- Order status remains consistent.
- Student verification status remains consistent.
- Fulfillment eligibility remains consistent.
- Dashboard totals reflect actual backend records.
- Both clients use compatible API request and response contracts.

Do not create separate databases or duplicate backend business rules unnecessarily.

Use existing shared functionality where practical.

## 17. Code cleanup and maintainability

Review the previously reported 31 web lint warnings.

Prioritize warnings that may indicate actual defects:

- Incorrect React hook dependencies
- Stale closures
- Authentication state problems
- Incorrect effects
- Checkout state problems
- Payment state problems
- API request races
- Missing cleanup
- Potential memory leaks

Fix warnings where safe and useful.

Do not perform unnecessary rewrites solely to achieve zero warnings.

Search for:

- Obsolete mock data
- Unused mock hooks
- Unused components
- Broken imports
- Dead routes
- Broken image references
- Duplicate implementations
- Obsolete PayMongo code
- Temporary development code
- Inconsistent validation
- Incorrect environment configuration
- Unnecessary dependencies

Check references before deleting anything.

Retain useful existing abstractions and shared functionality.

Preserve the existing UI.

## 18. Firebase and credentials

Existing Firebase project configuration previously used:

`ucverse-53220`

Verify the actual configured project before accessing live data.

Existing backend environment variables may include:

`FIREBASE_PROJECT_ID`

`FIREBASE_CREDENTIALS_PATH`

Previous local credential path:

`../secrets/firebase-service-account.json`

Inspect the actual configuration and README.

Never:

- Print service account JSON contents.
- Expose private keys.
- Commit credentials.
- Upload credentials.
- Copy private credentials into frontend or mobile code.
- Include sensitive information in logs.
- Disable TLS certificate verification.
- Modify production or demo data without authorization.

Ensure private credentials and local environment files remain excluded from Git.

Inspect local Firestore security rules.

The intended architecture denies direct client access to Firestore application data.

Local rules existing in the repository do not prove that those rules are deployed.

Verify deployed rule status only through authorized non-destructive methods.

Do not deploy rules without approval.

If credentials appear exposed, report the issue and recommend rotation.

Do not rotate credentials without approval.

## 19. Demo data readiness

Inspect existing utilities, including:

- `tools/seed-demo.cjs`
- `tools/repair-demo-auth.cjs`
- `tools/set-admin.cjs`

Verify that demo source data includes:

- At least ten merchandise products
- At least three categories
- At least one inactive product
- At least one active out-of-stock product
- Multiple product sizes
- Different stock quantities
- Demo administrator
- Verified UC student customer
- Pending student verification customer
- NON_UC customer

Previously used demo identities include:

- `admin@ucverse.example`
- `verified@ucverse.example`
- `pending@ucverse.example`
- `customer@ucverse.example`

Do not assume these accounts currently exist or have valid credentials.

Verify the existing demo configuration.

Do not hardcode passwords into frontend or mobile code.

Do not execute database reset, destructive seeding or authentication repair without approval.

If demo data needs repair, identify the exact safe procedure and request approval.

Verify that product image references resolve.

Use the existing placeholder for unavailable product images.

Verify the configured campus pickup location.

Do not invent a campus pickup address.

## 20. Local startup and integration readiness

Ensure all three applications can be started using documented commands.

### Backend

From:

`$HOME\ucverse\backend`

Verify Maven:

`mvnw.cmd -version`

Full build and automated tests:

`mvnw.cmd clean verify`

Development startup:

`mvnw.cmd spring-boot:run`

Use the existing environment configuration.

If necessary, use a process-local JAVA_HOME pointing to the verified JDK 26 directory.

### Web

From:

`$HOME\ucverse\web`

Production build:

`npm run build`

Lint:

`npm run lint`

Development startup:

`npm run dev`

### Mobile

From:

`$HOME\ucverse\mobile`

TypeScript verification:

`npx tsc --noEmit`

Development startup:

`npx expo start`

Inspect actual package scripts and dependency configuration before running commands.

Use the existing lockfiles.

Do not unnecessarily reinstall or upgrade dependencies.

### Integration verification

Where the environment permits, start the backend and verify non-destructive endpoints.

Check:

- Backend startup
- Firebase initialization
- Public product endpoint
- Public category endpoint
- Unauthorized customer endpoint response
- Unauthorized administrator endpoint response
- Web startup
- Mobile development server startup
- API URL configuration
- CORS configuration
- PSGC availability and fallback

Do not claim authenticated or live transaction workflows are verified unless they have actually been exercised with appropriate authorization.

If the sandbox prevents startup or network access, provide exact commands for normal Windows CMD.

Continue independent implementation tasks.

## 21. Docker readiness

Preserve:

- Existing Docker Compose architecture
- Temurin 25 build stage
- Temurin 25 runtime stage
- Non-root runtime configuration
- Existing environment handling

Validate Docker Compose configuration.

If the Docker engine becomes available, verify container build and startup using authorized operations.

Do not automatically start services that would modify live Firebase records.

Do not install Docker Desktop or change machine configuration without approval.

Docker engine unavailability is an external verification blocker, not a reason to stop local development.

Record Docker runtime verification as pending until actually completed.

## 22. Final automated verification

After necessary implementation changes, run:

- Maven clean verify
- Existing relevant backend automated tests
- Web production build
- Web lint
- Mobile TypeScript compilation
- Relevant Node.js utility syntax checks
- Docker Compose configuration validation

Add focused automated tests for genuine critical defects where practical.

Prioritize:

- Checkout validation
- Authorization
- Order lifecycle
- Payment expiration
- Payment idempotency
- Duplicate prevention
- Numeric validation
- Cancellation restrictions
- Inventory restoration rules

Do not use Playwright.

Keep automated tests isolated from live Firebase.

Do not reduce test coverage, disable failing tests or weaken validation merely to obtain successful builds.

Report actual command results.

Distinguish:

- Successful compilation
- Successful packaging
- Successful automated tests
- Successful local startup
- Successful live integration
- Successful manual acceptance testing

These are separate verification levels.

## 23. Manual acceptance testing

Prepare the existing manual acceptance checklist for final testing.

Do not create duplicate checklists unnecessarily.

The checklist must cover:

1. Guest storefront.
2. Authentication and registration.
3. Email verification.
4. Interrupted registration recovery.
5. Customer profile and addresses.
6. Student verification.
7. Shopping bag persistence.
8. NON_UC checkout.
9. Verified UC checkout.
10. Simulated payment success.
11. Simulated payment failure and retry.
12. Payment expiration.
13. Cash on pickup.
14. Order confirmation and refresh.
15. My Orders and tracking.
16. Cancellation and inventory restoration.
17. Administrator authentication.
18. Product management.
19. Category management.
20. Inventory management.
21. Customer and verification management.
22. Administrator order management.
23. Dashboard accuracy.
24. Mobile customer functionality.
25. Cross-platform consistency.
26. Authorization and ownership.
27. Concurrent checkout and payment operations.
28. Applicable non-functional requirements.

For each test, include:

- Test ID
- Applicable SRS requirement IDs
- Prerequisites
- Test steps
- Expected result
- Actual result
- Pass, fail, pending or blocked status

Do not mark manual tests as passed before they are performed.

Manual browser and mobile device testing will be conducted with my participation.

When I provide a failing test result, screenshot, console error or backend log, inspect the relevant source and fix the root cause.

Rerun relevant automated checks after fixing defects.

## 24. Documentation and academic readiness

Maintain existing documentation rather than creating unnecessary duplicate files.

Update:

- `README.md`
- `docs/IMPLEMENTATION_PROGRESS.md`
- Existing SRS compliance checklist
- Existing manual acceptance checklist
- Existing OpenAPI documentation when API contracts change
- Existing revised payment documentation

Ensure documentation reflects:

- Java 26 local development
- Java 25 compiler target
- Temurin 25 Docker environment
- Final simulated payment architecture
- Backend startup
- Web startup
- Mobile startup
- Firebase environment configuration
- Demo account setup
- Campus pickup configuration
- Required testing procedures
- Remaining known limitations

Identify affected original SRS sections, including:

- Project scope
- Functional requirements
- Non-functional requirements
- Integration tables
- Architecture diagrams
- Sequence diagrams
- Payment workflows
- API appendix
- Database schema
- Acceptance tests
- Risks
- Milestones
- Glossary

Do not modify the original SRS DOCX without approval.

Prepare accurate revised wording separately.

Do not invent completed verification evidence.

## 25. Persistent implementation progress

Maintain:

`docs/IMPLEMENTATION_PROGRESS.md`

Record substantial implementation batches with:

- Date
- Current phase
- Requirements addressed
- Files modified
- Important implementation decisions
- Commands executed
- Compilation results
- Automated test results
- Runtime verification results
- Remaining Must Have requirements
- Remaining Should Have requirements
- Known limitations
- External blockers
- Next actionable task

Preserve useful previous progress history.

Do not replace verified historical evidence with unsupported claims.

Do not repeatedly perform the same broad audit.

Resume from the latest documented implementation state.

## 26. Execution workflow

When beginning a session:

1. Read AGENTS.md and the latest progress report.
2. Inspect Git status.
3. Preserve existing uncommitted changes.
4. Inspect the relevant SRS requirements.
5. Identify actual remaining implementation gaps.
6. Fix remaining Must Have functionality.
7. Resolve critical security and consistency defects.
8. Complete remaining web and backend integration.
9. Complete remaining mobile integration.
10. Address feasible Should Have requirements.
11. Clean obsolete code safely.
12. Run relevant automated verification.
13. Verify non-destructive runtime readiness where possible.
14. Update documentation and progress.
15. Prepare final manual testing instructions.

Do not stop after producing an implementation plan.

Do not ask me to copy and paste source files that are already accessible.

Do not ask me to execute commands that you can safely execute yourself.

If a command requires an external permission or cannot run inside the sandbox, explain the exact blocker and provide the necessary command.

Continue independent work instead of stopping the entire project.

## 27. Definition of completion

The implementation is ready for final manual acceptance testing when:

- All feasible Must Have requirements are implemented.
- Feasible Should Have requirements have been addressed.
- Required backend functionality is complete.
- Required web functionality is complete.
- Required mobile functionality is complete.
- Backend clean verify succeeds.
- Relevant automated tests pass.
- Web production build succeeds.
- Mobile TypeScript compilation succeeds.
- No known critical security defects remain.
- No known critical checkout or payment consistency defects remain.
- Authentication and authorization are enforced.
- Order and inventory transactions are consistent by implementation and available verification.
- Simulated payment functionality is complete.
- Required administrator functionality is available.
- Real backend data is used throughout required workflows.
- Environment templates and startup instructions are correct.
- Demo data readiness is documented.
- Manual acceptance testing is prepared.
- Revised payment requirements are documented.
- Remaining external blockers are explicitly identified.

The project may only be described as fully runtime verified after the necessary live integration, browser, mobile device and concurrency tests have actually passed.

Do not claim complete original SRS compliance until academic scope revisions and requirement verification are complete.

PayMongo is intentionally excluded and must not be treated as a remaining implementation task.

## 28. Final execution instruction

Continue from the latest Phase K implementation progress.

Do not restart previous phases.

Complete remaining implementation and integration work directly.

Prioritize remaining Must Have requirements, then Should Have requirements.

Resolve genuine defects instead of repeatedly producing audit reports.

Preserve the existing architecture, UI, Java configuration, database records and uncommitted changes.

Use the internal simulated payment architecture.

Do not use Playwright.

Do not introduce paid services.

Do not perform unauthorized database modifications.

Do not commit or push.

Work continuously through feasible tasks until the project is ready for final manual acceptance testing.

At the end, provide:

- Remaining requirements completed
- Files modified
- Final compilation results
- Automated tests actually executed
- Runtime checks actually executed
- Remaining warnings
- Remaining limitations
- External blockers requiring my involvement
- Exact startup commands
- Manual testing checklist location
- Final SRS documentation revisions needed

If no feasible implementation work remains, state that clearly and transition to manual acceptance testing.

The objective is to finish UCverse, not to create an endless cycle of planning, auditing and rewriting.
