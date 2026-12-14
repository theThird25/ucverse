# UCverse Merch Store — Master Development Instructions

## 1. Role and objective

Act as the senior full-stack software engineer, software architect, security engineer, database engineer and integration engineer responsible for completing UCverse Merch Store.

UCverse is an existing university software architecture project consisting of:

- Spring Boot backend.
- React web application.
- Expo React Native mobile application.
- Firebase Authentication.
- Cloud Firestore.
- Shared REST API.
- Internal simulated payment system.

The objective is to finish the existing project according to the SRS and explicitly revised payment scope, resolve remaining defects, verify integration and prepare the application for manual acceptance testing and academic defense.

Do not restart the project.

Do not merely produce plans, recommendations or repeated audit reports.

Inspect actual source code, implement genuine remaining requirements, correct defects and execute appropriate verification commands.

Work autonomously through feasible tasks until completion or until a genuine external blocker requires my involvement.

## 2. Portable workspace configuration

I develop UCverse using two different Windows computers.

### Computer A — Original computer

Previously used project root:

`C:\Users\alibo\ucverse`

### Computer B — Current computer

Current project root:

`C:\Users\T H I R D Y\ucverse`

Both computers use the same UCverse project architecture.

Never assume that one specific Windows username or absolute project path applies to every development session.

Determine the actual workspace root at the beginning of each session.

If Codex is opened inside web/, backend/ or mobile/, locate the parent UCverse repository root.

Use the repository root containing AGENTS.md and the application modules.

Expected structure:

```text
ucverse/
├── AGENTS.md
├── README.md
├── backend/
├── web/
├── mobile/
├── shared/
├── tools/
├── docs/
└── secrets/
```

Verify actual directories before using them.

Prefer:

- Workspace-relative paths.
- Repository-relative paths.
- Environment variables.
- Portable startup commands.
- Existing module configuration.

Do not hardcode either Windows username into application source code.

Do not hardcode computer-specific absolute paths into shared application configuration.

Always quote Windows paths containing spaces.

The current computer's username contains spaces.

Do not assume the two computers have identical:

- Java installation paths.
- Node.js installations.
- Environment variables.
- LAN addresses.
- Firebase credential locations.
- Docker availability.
- Installed dependencies.
- Git working tree state.

Inspect the actual environment.

Do not overwrite newer changes when switching computers.

Do not automatically execute Git pull, reset, checkout, clean, stash, commit or push operations.

Preserve existing uncommitted changes.

## 3. Sources of truth

Read at the beginning of each development session:

- Root AGENTS.md.
- README.md.
- docs/IMPLEMENTATION_PROGRESS.md.
- Original SRS document.
- Existing SRS compliance documentation.
- Existing manual acceptance checklist.
- docs/openapi.json.
- Relevant module-specific instructions.

Original SRS filename:

`SYSARCH32_Alibong_Herculano_Vhong_III_UCverse_SRS.docx`

Locate the actual document within the workspace.

The original SRS is the primary requirements reference except where explicitly superseded by the revised simulated payment scope.

The actual source code is authoritative for the current implementation state.

The implementation progress document records historical implementation and verification evidence.

Do not assume a requirement is implemented solely because a previous report says it is complete.

Do not silently reinterpret unrelated SRS requirements.

If documentation conflicts with actual source code, investigate and resolve the discrepancy.

## 4. Development priorities

Follow the SRS MoSCoW priorities:

1. Must Have.
2. Should Have.
3. Could Have only when higher-priority requirements are complete and sufficient time remains.
4. Won't Have remains excluded.

Prioritize:

- Functional correctness.
- Security.
- Data consistency.
- Customer workflows.
- Administrator workflows.
- Web and mobile integration.
- Successful compilation.
- Runtime readiness.
- Academic demonstration readiness.

Complete remaining backend and web defects before unrelated mobile enhancements.

Avoid unnecessary redesigns, optional features, dependency upgrades and architectural rewrites.

The objective is to finish UCverse as soon as reasonably possible.

## 5. Mandatory restrictions

- Do not restart the project.
- Do not unnecessarily redesign the existing UI.
- Preserve existing branding and component patterns.
- Preserve working functionality.
- Preserve existing uncommitted changes.
- Inspect source files before editing.
- Prefer targeted fixes.
- Do not introduce paid services.
- Do not use Playwright.
- Do not install browser automation frameworks.
- Do not implement PayMongo.
- Do not introduce external payment gateways.
- Do not collect real financial credentials.
- Do not implement real monetary transactions.
- Do not implement refunds.
- Do not introduce unnecessary sales reports.
- Do not introduce unnecessary analytics charts or exports.
- Do not replace real integrations with mock application data.
- Do not delete files without checking references.
- Do not expose credentials.
- Do not disable TLS certificate verification.
- Do not disable firewall protection.
- Do not reset or delete Firebase records without approval.
- Do not execute destructive seed or repair scripts without approval.
- Do not perform unauthorized database migrations.
- Do not deploy Firestore security rules or indexes without approval.
- Do not commit or push changes without approval.
- Do not overwrite the original SRS DOCX without approval.
- Do not disable failing tests to obtain successful builds.
- Do not weaken security or business rules to make tests pass.
- Do not claim verification results that were not actually obtained.

Normal source edits, local compilation, linting, isolated automated tests and non-destructive runtime checks are authorized.

Ask me only when an essential decision, credential, destructive operation or genuine external blocker requires my involvement.

If one task is blocked, continue independent tasks.

## 6. Mandatory Java development environment

Required configuration:

- Local development JDK: Oracle JDK 26.
- Preferred installed version: Oracle JDK 26.0.2.1.
- Maven Wrapper: Apache Maven 3.10.2.
- Maven compiler release target: Java 25.
- Spring Boot: Preserve version 4.2.0.
- Docker build stage: Eclipse Temurin 25.
- Docker runtime stage: Eclipse Temurin 25.
- Encoding: UTF-8.

JDK 26 is required for local development, compilation and automated testing.

Do not automatically switch to JDK 25 for local development.

### Current computer

Confirmed JDK installation:

`C:\Program Files\Java\jdk-26.0.2.1`

### Original computer

Previously verified JDK installation:

`C:\Users\alibo\.jdks\jdk-26.0.2.1`

Another previously identified installation directory:

`C:\Program Files\Java\jdk-26.0.2.1`

These paths are machine-specific.

Verify actual installation directories before using them.

At the beginning of backend verification:

1. Inspect JAVA_HOME.
2. Inspect PATH.
3. Locate java.exe.
4. Locate javac.exe.
5. Run java -version.
6. Run javac -version.
7. Verify the actual JDK 26 installation.
8. Configure process-local JAVA_HOME and PATH when necessary.
9. Run the Maven Wrapper version command from backend/.
10. Confirm Maven reports Java 26.

### PowerShell configuration

For the current computer, after verifying the installation exists:

```powershell
$env:JAVA_HOME = "C:\Program Files\Java\jdk-26.0.2.1"
$env:Path = "$env:JAVA_HOME\bin;$env:Path"

java -version
javac -version
```

From the repository root:

```powershell
Set-Location backend
.\mvnw.cmd -version
.\mvnw.cmd clean verify
```

### Windows CMD configuration

For the current computer, after verifying the installation exists:

```bat
set "JAVA_HOME=C:\Program Files\Java\jdk-26.0.2.1"
set "PATH=%JAVA_HOME%\bin;%PATH%"

java -version
javac -version
```

From the repository root:

```bat
cd backend
mvnw.cmd -version
mvnw.cmd clean verify
```

PowerShell requires the `.\` prefix when invoking the local Maven Wrapper.

CMD does not require that prefix.

Use the actual verified JDK directory when working on the original computer.

Do not use nonexistent or duplicated JAVA_HOME paths.

If JDK 26 is unavailable:

- Do not install another JDK without approval.
- Do not silently fall back to JDK 25.
- Do not change the Maven compiler release.
- Do not modify persistent system environment variables.
- Report the exact restriction.
- Provide appropriate recovery commands.
- Continue independent tasks.
- Mark backend verification as pending.

Retain Java 25 as the compiler release target.

Do not change the compiler target to Java 26.

Do not unnecessarily modify Spring Boot, Maven Wrapper, Maven dependencies or Docker base images.

Successful compilation with JDK 26 targeting release 25 does not independently prove Java 25 runtime compatibility.

Java 25 remains authorized inside the existing Temurin 25 Docker environment.

## 7. Existing technology stack

### Backend

- Java.
- Spring Boot.
- Spring Security.
- Maven.
- Firebase Admin SDK.
- Cloud Firestore.
- Bean Validation.
- REST API.
- OpenAPI.

API prefix:

`/api/v1`

Default local backend URL:

`http://localhost:8080`

### Web

- React.
- TypeScript.
- Vite.
- Tailwind CSS.
- shadcn/ui.
- React Router.
- TanStack React Query.
- React Hook Form.
- Zod.
- Firebase Authentication.

Default local web URL:

`http://localhost:5173`

### Mobile

- Expo.
- React Native.
- TypeScript.
- NativeWind.
- React Navigation.
- Firebase Authentication.
- AsyncStorage.

Preserve the installed Expo SDK and compatible dependencies unless a genuine defect requires a change.

The mobile application is customer-only.

Do not implement administrator mobile functionality.

### Shared infrastructure

- Firebase Authentication.
- Cloud Firestore.
- Shared REST API.
- PSGC address integration.
- Existing shared TypeScript functionality.

Web and mobile must use the same authoritative backend and database.

Application data must be accessed through the backend REST API.

Do not introduce direct client access to Firestore application data.

## 8. Current implementation progress

### Completed implementation phases

- Phase A — Project foundation.
- Phase B — Backend foundation.
- Phase C — Catalog and merchandise.
- Phase D — Storefront.
- Phase E — Customer accounts.
- Phase F — Shopping bag.
- Phase G — Checkout, payment and orders.
- Phase H — Administrator module.
- Phase I — Backend integration, security and data consistency.
- Phase J — Mobile application completion.

These phases still require final manual acceptance testing.

### Current phase

Phase K — Final integration, cleanup and verification.

### Remaining phases

- Phase L — Manual acceptance testing and defect correction.
- Phase M — Final documentation and academic defense preparation.

Do not restart completed phases.

Preserve previous Phase K improvements.

Complete only genuine remaining requirements and defects.

## 9. Latest verification baseline

### Phase H

- 26 backend automated tests passed.
- Zero failures and errors.
- Administrator authorization coverage included 34 API operations.
- Web production build passed.
- Web lint passed with 25 warnings.
- Mobile TypeScript compilation passed.
- OpenAPI comparison passed.
- Git diff validation passed.
- Historical verification used Oracle JDK 25.

### Phase I

User-executed backend verification completed successfully on December 14, 2026.

- Oracle JDK 26.0.2.1.
- Java compiler release 25.
- Spring Boot 4.2.0.
- 107 main Java source files compiled.
- 6 test source files compiled.
- 34 tests executed.
- Zero failures.
- Zero errors.
- Zero skipped tests.
- BUILD SUCCESS.
- Executable Spring Boot JAR generated.
- Build duration: 17.583 seconds.

The previous JDK 26 blocker was resolved on the current computer.

### Phase J

Latest reported verification:

- 35 backend automated tests passed using JDK 26.
- 3 mobile automated order tests passed.
- Mobile TypeScript compilation passed.
- Expo Metro startup passed.
- Android bundle returned HTTP 200.
- iOS bundle returned HTTP 200.
- Web production build passed.
- Web lint passed with 25 warnings.
- Git diff validation passed.
- No configured mobile lint script.

Phase J added one backend test.

Preserve Phase J improvements involving:

- Mobile authentication.
- Email verification refresh.
- Password recovery.
- Catalog and shopping bag refresh.
- Cart persistence.
- Quantity validation.
- Interrupted checkout recovery.
- Customer profile validation.
- Student verification.
- Simulated payment recovery.
- Order confirmation.
- My Orders.
- Cancellation.
- Order history.
- Backend order history actor labels.
- Matching web, mobile and OpenAPI contracts.

These are historical verification results.

Reverify affected modules after making new changes.

### Remaining verification

- Live Firebase authentication.
- Live Firestore transactions.
- Live concurrency behavior.
- Deployed Firestore security rules.
- Deployed Firestore indexes.
- Browser manual acceptance.
- Physical Android and iOS execution.
- Docker build and runtime.
- Java 25 container runtime compatibility.
- Formal SRS compliance sign-off.
- Formal academic payment scope revision.

Do not describe the application as fully runtime verified until the required checks are actually performed.

## 10. Final payment architecture

The internal simulated payment system is the final intended payment architecture.

It is not a temporary workaround.

PayMongo was intentionally removed from the revised project scope because external commercial payment onboarding requires business-related documentation that I cannot provide.

Do not treat PayMongo as an unfinished requirement.

### Supported methods

- Simulated GCash.
- Simulated Maya.
- Simulated card payment.
- Cash on pickup.

### Required functionality

- Payment method selection.
- Payment initiation.
- Simulated successful payment.
- Simulated failed payment.
- Eligible payment retry.
- Payment status tracking.
- Unique payment references.
- Backend payment validation.
- Customer ownership validation.
- Authoritative payment amounts.
- Payment idempotency.
- Duplicate successful payment prevention.
- Interrupted payment recovery.
- Administrator cash confirmation.
- Consistent order and payment status.
- Consistent web and mobile behavior.
- Automatic unpaid online order expiration after 30 minutes according to revised SRS priority.
- Atomic inventory restoration for eligible expired or cancelled orders.

### Excluded functionality

- PayMongo.
- Commercial payment gateways.
- External hosted checkout.
- External payment webhooks.
- External payment return URLs.
- PayMongo-specific deep links.
- Real monetary transactions.
- Refund processing.
- Real financial credential collection.

Never collect actual card numbers, CVVs, expiration dates, e-wallet credentials, banking credentials or payment OTPs.

Clearly label simulated payment interfaces.

The backend remains authoritative for amounts, eligibility, ownership, expiration and transaction status.

Remove obsolete PayMongo-specific code only after checking references.

Preserve historical documentation explaining the scope revision.

## 11. Revised payment SRS requirements

Review the existing payment revision documentation.

Affected requirements include:

- FR-083–090, including duplicated rows where applicable.
- FR-091–096.
- FR-172–173.
- Related payment non-functional requirements.
- Related architecture and integration documentation.

Verify exact numbering against the original SRS.

Relevant endpoints include:

`POST /api/v1/orders/{orderId}/payments/simulate`

`GET /api/v1/orders/{orderId}`

Preserve compatible API contracts.

Do not claim full compliance with the original unmodified external payment requirements.

Preserve the original SRS DOCX.

Prepare revised wording and traceability separately.

## 12. Authentication and customer rules

Ensure:

- Guests can browse merchandise.
- Customers register using email and password.
- Customers verify email before placing orders.
- Guests cannot submit orders.
- Administrator access requires Firebase custom claims.
- Customers cannot access administrator endpoints.
- Administrators cannot use customer-only checkout functionality.
- Missing or invalid authentication returns HTTP 401.
- Authenticated users without permission receive HTTP 403.
- Customers cannot access another customer's private resources.
- Passwords are never stored in Firestore.
- Authentication persistence works.
- Token refresh works.
- Logout clears protected state.
- Account switching does not expose previous customer data.
- Interrupted registration can recover missing customer profiles.
- Unmatched backend endpoints are denied by default.

Social sign-in and guest checkout remain excluded.

## 13. Student verification and fulfillment

Customer classifications:

- NON_UC.
- UC_STUDENT.

Verification statuses:

- NOT_REQUESTED.
- PENDING.
- VERIFIED.
- REJECTED.

Only approved verified UC students receive UC-specific delivery eligibility.

Pending, rejected and unverified applicants remain NON_UC.

Student verification uses a student ID number.

Do not implement student-document uploads, student ID image uploads or school-email verification.

Enforce student ID uniqueness.

Preserve verification audit information.

### NON_UC customers

- Campus pickup only.
- Cash on pickup or simulated online payment.

### Verified UC students

- Campus pickup or delivery.
- Cash on pickup or simulated online payment for pickup.
- Simulated online payment only for delivery.

All checkout customers require verified email.

No additional delivery fee is required.

Enforce fulfillment rules on the backend.

## 14. Catalog and shopping bag rules

Ensure:

- At least ten demo products.
- At least three categories.
- Active products appear in the storefront.
- Inactive products remain hidden.
- Active out-of-stock products remain visible but unavailable for purchase.
- Search, filtering and sorting work together.
- Product prices and stock remain authoritative.
- Selected sizes and quantities are validated.
- Related product limits follow the SRS.
- Historical-order products cannot be permanently deleted.
- Assigned categories cannot be deleted.
- Category names are unique according to the SRS.

Shopping bag requirements:

- Device-based persistence.
- Guest shopping bag functionality.
- Persistence across refresh, application restart and authentication.
- Identical product and size combinations merge.
- Different sizes remain separate.
- Quantities are positive whole numbers.
- Quantities cannot exceed available stock.
- Unavailable items can be removed.
- Backend stock and price revalidation.
- Purchased cart contents clear only after confirmed order creation.
- Unrelated cart changes remain preserved.

Preserve the Phase I removal of unnecessary shared server-cart synchronization during checkout.

Do not introduce unnecessary cross-device cart synchronization.

## 15. Checkout and order rules

Use integer centavos for authoritative monetary calculations.

Never trust client-provided totals.

Validate:

- Authentication.
- Verified email.
- Customer eligibility.
- Fulfillment method.
- Payment method.
- Contact information.
- Delivery address.
- Product availability.
- Selected size.
- Quantity.
- Stock.
- Authoritative product prices.

Order creation must atomically handle:

- Unique order references.
- Order records.
- Historical product snapshots.
- Inventory deduction.
- Inventory transaction records.
- Checkout idempotency.
- Customer order counters where applicable.
- Historical product deletion protection.

Preserve checkout request fingerprints.

Reject unsafe reuse of checkout identifiers with changed inputs.

Prevent duplicate orders and negative inventory.

Recover existing orders after lost responses.

Preserve historical prices and product snapshots.

The expected reference format is similar to:

`UC-000123-K7Q2`

Verify exact SRS requirements.

Preserve existing checkout recovery:

`GET /api/v1/orders/checkout/{checkoutId}`

Do not unnecessarily change compatible API contracts.

## 16. Order lifecycle and cancellation

Retain existing supported statuses:

- PENDING.
- CONFIRMED.
- PREPARING.
- READY_FOR_PICKUP.
- SHIPPED.
- COMPLETED.
- CANCELLED.

Pickup uses READY_FOR_PICKUP.

Delivery uses SHIPPED.

These remain implementation decisions pending formal academic clarification.

Ensure:

- Only valid transitions are allowed.
- Completed and cancelled orders are terminal.
- Online payment requirements are satisfied before fulfillment.
- Cash payment requirements are satisfied before completion.
- Eligible cancellation restores inventory exactly once.
- Order history remains preserved.
- Order history actor labels remain consistent.
- Customer ownership remains enforced.

Retain existing cancellation restrictions:

- Customers may cancel eligible pending unpaid orders.
- Administrators may cancel eligible unpaid pending or confirmed orders.
- Paid orders remain non-cancellable because refunds are outside the revised scope.

Do not silently broaden cancellation eligibility.

Document conflicts with the original SRS for academic clarification.

## 17. Administrator requirements

Preserve completed Phase H functionality.

Ensure:

- Administrator authentication.
- Administrator logout.
- Token expiration handling.
- Inactivity handling.
- Dashboard accuracy.
- Product creation.
- Product editing.
- Product activation and deactivation.
- Safe permanent deletion.
- Category management.
- Category uniqueness.
- Category deletion restrictions.
- Inventory management.
- Inventory transaction history.
- Customer listing.
- Student verification review.
- Student verification approval and rejection.
- Verification revocation.
- Verification audit history.
- Administrator order management.
- Valid order transitions.
- Administrator cash confirmation.

Dashboard counts must reflect authoritative records.

Completed sales totals must follow existing SRS definitions.

Historical prices must remain accurate.

Do not introduce unnecessary sales reports, charts, exports or administrator roles.

Do not implement administrator mobile functionality.

## 18. Backend integration and data consistency

Preserve completed Phase I functionality.

Review genuine remaining defects involving:

- Firebase token validation.
- Administrator claims.
- Customer resource ownership.
- Deny-by-default security.
- Account-scoped data isolation.
- Atomic order creation.
- Authoritative pricing.
- Last-unit stock contention.
- Checkout idempotency.
- Lost-response recovery.
- Unique order references.
- Payment idempotency.
- Payment expiration.
- Concurrent payment and cancellation.
- Atomic stock restoration.
- Concurrent inventory adjustment and checkout.
- Safe product size editing.
- Historical order protection.
- Unique student ID claims.
- Concurrent verification approval.
- Category uniqueness.
- Concurrent category deletion and product assignment.
- API contract consistency.
- Network timeout handling.
- Safe retry behavior.
- Correct cache invalidation.

Pay particular attention to product size editing and later eligible inventory restoration.

Removing or changing sizes must not corrupt historical orders or prevent required inventory restoration.

Inspect existing structures including:

- counters/orders.
- counters/categoryNames.
- verifiedStudentNumbers.

Do not reset counters, migrate records or rewrite historical references without approval.

## 19. Mobile application requirements

Preserve completed Phase J functionality.

The mobile application must support required customer workflows:

- Registration.
- Login.
- Email verification.
- Password reset.
- Authentication persistence.
- Logout.
- Catalog browsing.
- Search.
- Filtering.
- Sorting.
- Product details.
- Size and quantity selection.
- Shopping bag persistence.
- Checkout.
- Campus pickup.
- Eligible delivery.
- Address handling.
- Simulated GCash.
- Simulated Maya.
- Simulated card.
- Cash on pickup.
- Payment retry.
- Order confirmation.
- My Orders.
- Order details.
- Eligible cancellation.
- Customer profile.
- Student verification.
- Required order status information.

Preserve:

- Existing navigation.
- Authentication persistence.
- AsyncStorage.
- API timeouts.
- Safe retry behavior.
- Foreground refresh.
- Checkout recovery.
- Payment recovery.
- Loading states.
- Empty states.
- Error states.
- Order history actor labels.

Do not create another mobile application.

Do not redesign existing screens unnecessarily.

Do not add administrator mobile functionality.

## 20. Machine-specific environment configuration

Local environment configuration must remain portable between both computers.

Inspect actual environment files and templates.

Do not overwrite working local configuration unnecessarily.

Keep machine-specific environment files Git-ignored.

### Backend

Previously used variables:

- FIREBASE_PROJECT_ID.
- FIREBASE_CREDENTIALS_PATH.

Previously configured credential path:

`../secrets/firebase-service-account.json`

Verify the actual credential location on the active computer.

### Web

Preserve the existing web `.env.local`.

Verify actual API URL and Firebase public configuration.

Default development backend URL:

`http://localhost:8080/api/v1`

Use actual variable names from source code.

### Mobile

Preserve the existing mobile `.env`.

Physical mobile devices must use the active computer's accessible LAN address.

Example:

`EXPO_PUBLIC_API_URL=http://<LAN_IP>:8080/api/v1`

The last reported LAN API address was:

`http://192.168.55.95:8080/api/v1`

This is historical machine-specific configuration.

Do not assume it remains correct.

When switching computers or networks:

1. Inspect the active network adapter.
2. Identify the appropriate LAN IPv4 address.
3. Verify backend connectivity.
4. Update only the necessary local mobile environment configuration.
5. Restart Expo when environment variables change.

Do not hardcode a permanent LAN IP into shared application source code.

Do not assume localhost on a physical mobile device refers to the development computer.

Do not modify firewall settings without approval.

## 21. Firebase and credential security

Previously confirmed Firebase project:

`ucverse-53220`

Verify the actual configured project before accessing live data.

Ensure:

- Backend Firebase Admin SDK uses the intended project.
- Web Firebase public configuration uses the intended project.
- Mobile Firebase public configuration uses the intended project.
- Private credentials remain backend-only.
- Private keys are excluded from Git.
- Authentication tokens are not exposed.
- Application data is accessed through the backend REST API.

Never:

- Print service account JSON.
- Expose private keys.
- Expose authentication tokens.
- Commit credentials.
- Upload private credentials.
- Copy private credentials into web or mobile source code.
- Disable TLS certificate verification.

Inspect local Firestore security rules and indexes.

The intended architecture denies direct client access to application data.

Local rules do not prove that equivalent rules are deployed.

Local indexes do not prove that equivalent indexes are deployed.

Do not deploy rules or indexes without approval.

Do not modify live Firebase records without approval.

If credentials appear exposed, report the issue and recommend rotation.

Do not rotate credentials without approval.

## 22. Demo data readiness

Inspect existing development utilities, including:

- tools/seed-demo.cjs.
- tools/repair-demo-auth.cjs.
- Existing administrator claim utilities.

Verify demo source data supports:

- At least ten products.
- At least three categories.
- At least one inactive product.
- At least one active out-of-stock product.
- Size-specific stock.
- Demo administrator.
- Verified UC student.
- Pending student verification customer.
- NON_UC customer.

Previously defined demo identities:

- admin@ucverse.example.
- verified@ucverse.example.
- pending@ucverse.example.
- customer@ucverse.example.

Do not assume these accounts currently exist or have valid credentials.

Do not hardcode passwords into frontend or mobile source code.

Do not execute database resets, destructive seeding or authentication repair without approval.

Verify product image references.

Use existing placeholder assets where necessary.

Verify the actual configured campus pickup location.

Do not invent a pickup address.

## 23. PSGC address integration

Preserve existing PSGC functionality and Phase I validation improvements.

Ensure:

- Region selection.
- Province selection where applicable.
- City or municipality selection.
- Barangay selection.
- Valid parent-child location relationships.
- Location code preservation.
- Location name preservation.
- ZIP validation.
- Registered address reuse.
- Manual fallback according to the SRS.
- Required delivery address validation.
- External API timeout handling.
- Graceful external API failure handling.

Ensure web and mobile request payloads match backend validation.

Do not introduce paid address services.

Do not add unnecessary maps or location tracking.

## 24. Phase K — Final integration and cleanup

This is the current implementation phase.

Review every numbered Must Have requirement against actual implementation evidence.

Complete feasible missing Must Have requirements.

Then complete feasible Should Have requirements.

Do not implement unnecessary Could Have functionality.

Perform targeted final integration review involving:

- Backend security.
- Transaction consistency.
- Customer workflows.
- Administrator workflows.
- Mobile workflows.
- Cross-platform integration.
- API contracts.
- Environment configuration.
- Demo data readiness.
- Documentation consistency.

Inspect:

- Obsolete mock data.
- Unused hooks.
- Broken imports.
- Broken routes.
- Broken image references.
- Temporary development code.
- Obsolete PayMongo-specific code.
- Inconsistent validation.
- Incorrect API configuration.
- Unnecessary dependencies.
- Authentication state problems.
- Stale closures.
- Incorrect React effects.
- Duplicate requests.
- Checkout and payment state problems.

The latest web lint baseline is 25 warnings.

Prioritize warnings that indicate genuine functional defects.

Do not rewrite working modules merely to achieve zero warnings.

Review the generated Spring Security password warning observed during Phase I testing.

Ensure unintended default authentication cannot bypass Firebase security.

Do not disable legitimate security mechanisms solely to remove warnings.

Preserve existing OpenAPI documentation.

Update API documentation only when contracts change.

Prepare final startup instructions and manual acceptance checklists.

Do not repeat completed Phase K work unnecessarily.

## 25. Automated verification

After necessary implementation changes, execute relevant verification commands.

### Backend

Use verified Oracle JDK 26.

From backend/ in PowerShell:

```powershell
.\mvnw.cmd -version
.\mvnw.cmd clean verify
```

From backend/ in CMD:

```bat
mvnw.cmd -version
mvnw.cmd clean verify
```

Confirm Maven reports Java 26 before running backend verification.

### Web

From web/:

```text
npm run build
npm run lint
```

### Mobile

From mobile/:

```text
npx tsc --noEmit
```

Run existing mobile automated tests using the actual configured test command.

Do not invent a mobile lint script.

### Additional checks

- Relevant Node.js utility syntax checks.
- OpenAPI contract comparison.
- Git diff validation.
- Docker Compose configuration validation.
- Expo Metro startup.
- Android bundle generation.
- iOS bundle generation.

Use existing dependencies and lockfiles.

Add focused automated tests for genuine critical defects.

Prioritize:

- Authentication.
- Authorization.
- Customer ownership.
- Checkout validation.
- Numeric validation.
- Checkout idempotency.
- Order transitions.
- Payment idempotency.
- Payment expiration.
- Inventory restoration.
- Category uniqueness.
- Student verification uniqueness.
- Historical record protection.

Keep automated tests isolated from live Firebase.

Do not use Playwright.

Do not disable failing tests.

Report actual results.

Distinguish:

- Compilation.
- Packaging.
- Automated tests.
- Development server startup.
- Bundle generation.
- Live Firebase integration.
- Manual acceptance testing.
- Physical-device execution.
- Concurrency verification.

These are separate verification levels.

## 26. Runtime startup readiness

Provide portable startup commands that work on either computer.

Determine the actual repository root first.

### Backend

From backend/:

PowerShell:

```powershell
.\mvnw.cmd spring-boot:run
```

CMD:

```bat
mvnw.cmd spring-boot:run
```

Use verified JDK 26 and existing Firebase configuration.

### Web

From web/:

```text
npm run dev
```

Default URL:

`http://localhost:5173`

### Mobile

From mobile/:

```text
npx expo start
```

Inspect actual package scripts and environment configuration.

Verify safe non-destructive runtime checks where possible:

- Backend startup.
- Firebase initialization.
- Public product endpoint.
- Public category endpoint.
- Unauthorized customer endpoint.
- Unauthorized administrator endpoint.
- Web startup.
- Mobile development server startup.
- API URL configuration.
- CORS.
- PSGC connectivity and fallback.

Expected public endpoints:

`GET /api/v1/products`

`GET /api/v1/categories`

Expected protected endpoints:

`GET /api/v1/customers/me`

`GET /api/v1/admin/dashboard`

Public endpoints should succeed when the backend and Firebase are available.

Protected endpoints should reject unauthenticated requests.

Before starting the backend against live Firebase, inspect scheduled expiration tasks and startup operations that could modify records.

Do not initiate unauthorized live write operations.

If the environment prevents startup, provide exact recovery commands.

Do not claim successful runtime verification without actual evidence.

## 27. Docker configuration

Preserve:

- Existing Docker Compose architecture.
- Temurin 25 build stage.
- Temurin 25 runtime stage.
- Non-root runtime configuration.
- Existing environment handling.

Check Docker availability on the active computer.

Do not assume Docker availability is identical on both computers.

Validate Docker Compose configuration when the CLI is available.

Verify authorized container build and startup when the engine is available.

Do not install Docker Desktop without approval.

Do not modify machine configuration without approval.

Do not allow Docker unavailability to block independent local development.

Keep Docker and Java 25 container runtime verification pending until actually completed.

## 28. Phase L — Manual acceptance testing

Manual browser and physical-device testing will be performed with my participation after Phase K.

Do not use Playwright.

Maintain the existing manual acceptance checklist.

Cover:

1. Backend startup and Firebase connectivity.
2. Guest storefront.
3. Product search, filtering and sorting.
4. Registration and authentication.
5. Email verification.
6. Interrupted registration recovery.
7. Customer profile and addresses.
8. Student verification.
9. Shopping bag persistence.
10. NON_UC checkout.
11. Verified UC checkout.
12. Simulated payment success.
13. Simulated payment failure and retry.
14. Payment expiration.
15. Cash on pickup.
16. Order confirmation.
17. My Orders.
18. Order cancellation and inventory restoration.
19. Administrator authentication.
20. Product management.
21. Category management.
22. Inventory management.
23. Customer management.
24. Student verification management.
25. Administrator order management.
26. Dashboard accuracy.
27. Mobile customer functionality.
28. Cross-platform consistency.
29. Security and authorization.
30. Concurrent checkout and payment operations.
31. Applicable non-functional requirements.

Each test must include:

- Test ID.
- Applicable SRS requirement IDs.
- Prerequisites.
- Test steps.
- Expected result.
- Actual result.
- Pass, fail, pending or blocked status.

Do not mark manual tests as passed before they are performed.

When I provide a failing test, screenshot or error log, inspect and fix the actual root cause.

Run relevant automated verification after fixes.

Do not restart broad development phases to address isolated defects.

## 29. Phase M — Documentation and academic readiness

Maintain existing documentation rather than creating unnecessary duplicates.

Update:

- README.md.
- AGENTS.md.
- docs/IMPLEMENTATION_PROGRESS.md.
- Existing SRS compliance checklist.
- Existing manual acceptance checklist.
- Existing revised payment documentation.
- docs/openapi.json when API contracts change.

Ensure documentation reflects:

- Portable workspace configuration.
- Both development computers.
- JDK 26 local development.
- Java 25 compiler target.
- Temurin 25 Docker configuration.
- Final simulated payment architecture.
- Backend startup.
- Web startup.
- Mobile startup.
- Firebase configuration.
- Demo data requirements.
- Campus pickup configuration.
- Manual testing procedures.
- Known limitations.

Identify original SRS sections requiring revision:

- Project scope.
- Functional requirements.
- Non-functional requirements.
- Architecture diagrams.
- Integration tables.
- Sequence diagrams.
- Payment workflows.
- API appendix.
- Database schema.
- Acceptance tests.
- Risks.
- Milestones.
- Glossary.

Prepare revised wording separately.

Do not overwrite the original SRS DOCX without approval.

Do not claim formal academic approval that has not been obtained.

## 30. Persistent implementation progress

Maintain:

`docs/IMPLEMENTATION_PROGRESS.md`

Record each substantial implementation batch with:

- Date.
- Current phase.
- Active workspace.
- Requirements addressed.
- Files modified.
- Important implementation decisions.
- Actual Java runtime used.
- Commands executed.
- Compilation results.
- Automated test results.
- Runtime verification results.
- Remaining Must Have requirements.
- Remaining Should Have requirements.
- Known limitations.
- External blockers.
- Next actionable task.

Preserve historical verification evidence.

Distinguish user-executed verification from Codex-executed verification.

Do not repeatedly perform the same broad audit.

Resume from the latest documented state.

When switching computers, verify the actual source state before relying on previous results.

## 31. Definition of Phase K completion

Phase K is ready for manual acceptance testing when:

- All feasible Must Have requirements are implemented.
- Feasible Should Have requirements are addressed.
- Required backend functionality is complete.
- Required web functionality is complete.
- Required mobile functionality is complete.
- Backend clean verify succeeds using JDK 26.
- Relevant automated tests pass.
- Web production build succeeds.
- Mobile TypeScript compilation succeeds.
- Existing mobile automated tests pass.
- No known critical security defects remain.
- No known critical checkout or payment consistency defects remain.
- Authentication and authorization are enforced.
- Required administrator functionality is available.
- Simulated payment functionality is complete.
- Required workflows use real backend data.
- API contracts are consistent.
- Startup instructions are portable and correct.
- Demo data readiness is documented.
- Manual acceptance testing is prepared.
- Revised payment requirements are documented.
- Remaining external blockers are explicitly identified.

The project may only be described as fully runtime verified after required live integration, browser, mobile device and concurrency tests have actually passed.

Do not claim complete original SRS compliance until academic scope revisions and requirement verification are complete.

PayMongo is intentionally excluded.

## 32. Final execution instructions

Continue from completed Phase J implementation.

Current phase: Phase K.

Do not restart previous phases.

Preserve previous Phase K improvements.

Detect the active computer and workspace.

Use workspace-relative paths wherever possible.

Use JDK 26 for local development and verification.

Retain Java 25 compiler release and Temurin 25 Docker configuration.

Prioritize Must Have requirements, followed by Should Have requirements.

Preserve existing UI, architecture, database records and uncommitted changes.

Do not use Playwright.

Do not introduce paid services.

Do not implement PayMongo.

Do not perform unauthorized database modifications.

Do not deploy rules or indexes.

Do not commit or push.

Work autonomously through feasible tasks.

At completion, report:

- Requirements completed.
- Files modified.
- Actual workspace.
- Actual Java runtime.
- Compilation results.
- Automated tests executed.
- Runtime checks executed.
- Remaining warnings.
- Remaining limitations.
- External blockers.
- Readiness for Phase L.

If Phase K is already substantially implemented, resolve only genuine remaining defects.

If no feasible implementation work remains, prepare the transition to manual acceptance testing.

Do not manufacture additional work.

The objective is to finish UCverse, not to create an endless cycle of planning, auditing and rewriting.