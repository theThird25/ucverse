# UCverse Merch Store

UCverse gives customers and campus staff a single view of merchandise, size-level inventory and orders. Customers browse on the web or mobile, manage a bag, submit student verification, check out and follow orders and notifications. Administrators use the web dashboard to manage products, stock movements, verification, fulfillment and payments.

## Architecture

React, Vite and TypeScript power the storefront. Expo SDK 58 and React Native power the customer app. Both use Firebase Authentication and the same Spring Boot 4.2.0 REST API under /api/v1. Shared TypeScript modules cover money, product images, cart recovery, order tracking and hosted checkout responses.

The backend is a modular monolith. Spring Security verifies Firebase ID tokens. Controllers delegate to services for catalog, inventory, accounts, verification, cart, orders, fulfillment, payments, notifications and reporting. Repositories transact against Cloud Firestore. Clients have no direct application database access. PayMongo Test Mode provides hosted checkout for the final demonstration.

The API retrieves Philippine regions, provinces, cities or municipalities and barangays from PSGC. It checks the location hierarchy and four-digit ZIP format. Cached lists can serve during an outage. Delivery checkout also accepts a complete manual address when all location codes are cleared.

The backend rechecks prices, sizes and stock at checkout and calculates integer PHP centavos. Reuse a checkout ID only for the same submission. Recover an interrupted order through GET /orders/checkout/{checkoutId}. Verified email is required. Pending and non-UC customers use pickup. Delivery requires approved eligibility and online payment. Only administrators confirm cash at pickup.

## Local startup on Windows

Install Git, Node.js 24 with npm and Oracle JDK 26.0.2.1. The project includes Maven Wrapper 3.10.2. Spring Boot 4.2.0 inherits compiler release 26 from java.version. Run these commands from the repository root after cloning or changing computers.

~~~powershell
npm.cmd ci --prefix web
npm.cmd ci --prefix mobile
npm.cmd ci --prefix admin-setup
~~~

### PayMongo Test Mode

Use Windows PowerShell 5.1 or PowerShell 7. Run each command in a separate terminal from the repository root. Leave each service running while you start the next one. Docker and a Firebase service account are unnecessary.

**1. Start Firebase** and wait for Auth and Firestore to be ready.

~~~powershell
.\scripts\Start-Emulators.ps1
~~~

Open http://127.0.0.1:4000. The launchers use demo-ucverse-local with Auth on 9099 and Firestore on 8085. They do not seed, import or reset data. If you already have this suite running, reuse it. Fresh emulators start empty. Follow [section 2](docs/MANUAL_ACCEPTANCE.md#2-prepare-synthetic-accounts-and-inventory) separately if you need synthetic accounts and inventory.

**2. Start Spring Boot** in a private terminal. Stop any existing backend first. Enter the secret test key only at the masked prompt. Avoid shell transcription. The key is available to Maven and its child processes while running.

~~~powershell
.\scripts\Start-PayMongo.ps1
~~~

For a keyless prerequisite check, run `.\scripts\Start-PayMongo.ps1 -CheckOnly` before starting the backend. It checks the demo hub, both emulators, Oracle JDK, Maven Wrapper and port 8080. It cannot verify merchant access.

**3. Start the web client** and open http://localhost:5173.

~~~powershell
.\scripts\Start-Web.ps1
~~~

Use a new online order to test hosted card checkout. Both success and cancellation return to My Orders. Select **Check payment** to retrieve the backend-verified result. See [manual acceptance](docs/MANUAL_ACCEPTANCE.md#7-verify-the-following-cases-on-both-platforms) for recovery checks.

Stop the web client and backend with Ctrl+C before stopping Firebase. Confirm termination if prompted. The scripts restore the previous environment and working directory on exit. Emulator data is temporary unless separately exported.

### Backend for isolated checks

Use this alternative backend command for isolated simulation with the same emulators and web launcher.

~~~powershell
. .\scripts\Local-Test.ps1
Test-UcverseEmulators
Set-Location '.\backend'
.\mvnw.cmd -version
.\mvnw.cmd spring-boot:run
~~~

Check for Oracle 26.0.2.1 and Maven 3.10.2. The API runs at http://localhost:8080/api/v1. The expiry scheduler can restore unpaid reservations after 30 minutes. Cash pickup has no online deadline.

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

APP_PAYMENT_MODE defaults to SIMULATED for isolated tests. The [hosted launcher](scripts/Start-PayMongo.ps1) sets APP_PAYMENT_MODE to PAYMONGO_TEST, PAYMONGO_PAYMENT_METHODS to card and PAYMONGO_RETURN_BASE_URL to http://localhost:5173. It supplies PAYMONGO_SECRET_KEY to the backend, clears PAYMONGO_VERIFIED_WALLETS and sets PAYMONGO_WEBHOOK_ENABLED to false. Existing orders retain their processor and deadline. See [PayMongo Test Mode](docs/PAYMONGO_TEST.md) for limitations and reconciliation.

## Verification

Run each check from its module in a fresh helper session.

- Backend with the test profile and UCVERSE_EMULATOR_TEST unset uses `.\mvnw.cmd clean verify`. For transaction tests use the fresh emulators:exec procedure in [manual acceptance](docs/MANUAL_ACCEPTANCE.md#optional-automated-regression-run) with manual ports free. The suite compares generated routes and schemas with [OpenAPI](docs/openapi.json).
- Web uses `npm.cmd run build` and `npm.cmd run lint`.
- Mobile uses `.\node_modules\.bin\tsc.cmd --noEmit` and `.\node_modules\.bin\expo.cmd export --platform android`. Repeat for ios and web.
- From the root run `node --test shared/test/*.mjs mobile/tests/*.mjs` and `git diff --check`.

Exports do not verify device behavior. Complete browser, device, sandbox and optional webhook checks separately. See [implementation history and academic scope](docs/IMPLEMENTATION_PROGRESS.md) and the original SRS in docs.

## Docker and troubleshooting

Compose targets a configured Firebase project and can run scheduled inventory updates. Keep isolated testing on the emulator workflow above. With Docker Desktop in Linux container mode, a private root .env containing VITE_FIREBASE_PROJECT_ID and web/.env.local, validate and build without starting services.

~~~powershell
docker compose config --quiet
docker compose build
~~~

The backend uses Temurin 26 JDK and JRE stages. Compose mounts secrets/firebase-service-account.json read-only. It does not supply hosted checkout credentials. Starting this stack requires an authorized environment.

- If the wrapper selects another Java version, load the helper in a fresh terminal and check `java -version` and `javac -version`.
- If the API is unavailable, verify the emulator hub on port 4400 and check http://127.0.0.1:8080/actuator/health. Use /api/v1/products and /api/v1/categories to check catalog access.
- After changing computers, check both mobile URLs in the ignored mobile/.env for stale LAN addresses. The emulator helper overrides both. For USB Android testing, forward ports 8080, 9099, 5173 and 8081 and keep the default loopback host. Restart Expo with --clear.
