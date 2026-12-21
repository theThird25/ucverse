# UCverse Merch Store

UCverse gives customers and campus staff a single view of merchandise, size-level inventory and orders. Customers browse on the web or mobile, manage a bag, submit student verification, check out and follow orders and notifications. Administrators use the web dashboard to manage products, stock movements, verification, fulfillment and payments.

## Architecture

React, Vite and TypeScript power the storefront. Expo SDK 58 and React Native power the customer app. Both use Firebase Authentication and the same Spring Boot 4.2.0 REST API under /api/v1. Shared TypeScript modules cover money, product images, cart recovery, order tracking and hosted checkout responses.

The backend is a modular monolith. Spring Security verifies Firebase ID tokens. Controllers delegate to services for catalog, inventory, accounts, verification, cart, orders, fulfillment, payments, notifications and reporting. Repositories transact against Cloud Firestore. Clients have no direct application database access. PSGC supplies address choices. PayMongo provides optional hosted card testing.

The backend rechecks prices, sizes and stock at checkout and calculates integer PHP centavos. Reuse a checkout ID only for the same submission. Recover an interrupted order through GET /orders/checkout/{checkoutId}. Verified email is required. Pending and non-UC customers use pickup. Delivery requires approved eligibility and online payment. Only administrators confirm cash at pickup.

## Local startup on Windows

Install Git, Node.js with npm and Oracle JDK 26.0.2.1. The project includes Maven Wrapper 3.10.2. Spring Boot 4.2.0 inherits the Java 26 compiler release from java.version. Docker builds with Eclipse Temurin 26 JDK and runs with Eclipse Temurin 26 JRE. From the repository root run npm.cmd ci in each of web, mobile and admin-setup for a fresh install. Preserve existing environment files.

Use a separate PowerShell terminal at the repository root for each block. The helper selects the JDK for this session and sets a shared demo project for Authentication and Firestore. Use the [acceptance guide](docs/MANUAL_ACCEPTANCE.md) for synthetic accounts, inventory and device forwarding. Leave existing emulator data intact.

### Firebase emulators

~~~powershell
. .\scripts\Local-Test.ps1
npx.cmd --yes firebase-tools@16.0.1 emulators:start --only 'auth,firestore' --project $env:FIREBASE_PROJECT_ID
~~~

If that pair is already running, verify the project and ports in the guide before reusing it. Never fall back to remote Firebase when an emulator is unavailable.

### Backend

~~~powershell
. .\scripts\Local-Test.ps1
Test-UcverseEmulators
Set-Location '.\backend'
.\mvnw.cmd -version
.\mvnw.cmd spring-boot:run
~~~

Check for Oracle 26.0.2.1 and Maven 3.10.2. The API runs at http://localhost:8080/api/v1. The expiry scheduler can restore unpaid reservations after 30 minutes. Cash pickup has no online deadline.

### Web

~~~powershell
. .\scripts\Local-Test.ps1
Test-UcverseEmulators
Set-Location '.\web'
npm.cmd run dev -- --host localhost --port 5173 --strictPort
~~~

Open http://localhost:5173. A verified administrator with the Firebase admin claim can open /admin/dashboard after sign-in. New product sizes start at zero. Use Inventory for adjustments.

### Mobile on the Android emulator

~~~powershell
. .\scripts\Local-Test.ps1
Test-UcverseEmulators
$env:EXPO_PUBLIC_EMULATOR_HOST = '10.0.2.2'
$env:EXPO_NO_DOTENV = '1'
Set-Location '.\mobile'
npm.cmd run start -- --localhost --clear
~~~

Press A. The Android emulator uses a host alias. Physical devices require separate forwarding, including the web return origin for checkout.

## Configuration and payment testing

See [.env.emulator.example](.env.emulator.example) for variable names. The helper sets SPRING_PROFILES_ACTIVE, FIREBASE_PROJECT_ID, FIREBASE_AUTH_EMULATOR_HOST, FIRESTORE_EMULATOR_HOST, VITE_EMULATOR_PROJECT and EXPO_PUBLIC_EMULATOR_PROJECT. No service account is needed locally. Outside emulator mode, FIREBASE_CREDENTIALS_PATH is private to Spring. Both clients need matching public Firebase settings from their example files, VITE_API_URL or EXPO_PUBLIC_API_URL, and EXPO_PUBLIC_WEB_URL on mobile. Configure PICKUP_POINT_NAME, STUDENT_ID_PATTERN and CORS_ALLOWED_ORIGINS for the intended environment.

APP_PAYMENT_MODE defaults to SIMULATED for card, Maya, GCash and an inert demo QR. For [PayMongo Test Mode](docs/PAYMONGO_TEST.md), follow section 6 of the acceptance guide after loading the helper. Set APP_PAYMENT_MODE to PAYMONGO_TEST, PAYMONGO_PAYMENT_METHODS to card and PAYMONGO_RETURN_BASE_URL to the trusted web origin. Provide PAYMONGO_SECRET_KEY privately to the backend only. Keep PAYMONGO_VERIFIED_WALLETS empty and PAYMONGO_WEBHOOK_ENABLED false. Optional signed test webhooks require a separate PAYMONGO_WEBHOOK_SECRET.

Create a new online order after changing mode. Existing orders retain their processor and deadline. A browser return only navigates. Use Check payment for server verification. Preserve uncertain attempts for recovery. Live processing, hosted QR Ph and automated refunds are excluded.

## Verification

Run each check from its module in a fresh helper session.

- Backend with the test profile and UCVERSE_EMULATOR_TEST unset uses `.\mvnw.cmd clean verify`. For transaction tests use the fresh emulators:exec procedure in [manual acceptance](docs/MANUAL_ACCEPTANCE.md#optional-automated-regression-run) with manual ports free. The suite compares generated routes and schemas with [OpenAPI](docs/openapi.json).
- Web uses `npm.cmd run build` and `npm.cmd run lint`.
- Mobile uses `.\node_modules\.bin\tsc.cmd --noEmit` and `.\node_modules\.bin\expo.cmd export --platform android`. Repeat for ios and web.
- From the root run `node --test shared/test/*.mjs` and `git diff --check`.

Exports do not verify device behavior. Complete browser, device, sandbox and optional webhook checks separately. See [implementation history and academic scope](docs/IMPLEMENTATION_PROGRESS.md) and the original SRS in docs.
