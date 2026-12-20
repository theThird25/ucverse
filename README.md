
# UCverse

UCverse is a university merchandise e-commerce
platform designed for students, customers and
university administrators.

## Isolated development and payment acceptance

Start with [manual acceptance](docs/MANUAL_ACCEPTANCE.md) before running any Firebase-backed payment checks. The local helper uses a demo project, the Authentication and Firestore emulators, and loopback servers. It does not require a service-account file. The regular development profile below has different credentials and can access remote data.

The default online processor is the simulator. [PayMongo Test Mode](docs/PAYMONGO_TEST.md) requires a private backend key and defaults to cards. The original order retains its processor and deadline across retries.

## Project Structure

- web/ - React web application
- backend/ - Backend API and business logic
- mobile/ - Expo customer application
- shared/ - TypeScript product types and centavo formatting utilities
- tools/ - Local Firebase administration and demo data utilities

## Web Technology Stack

- React
- TypeScript
- Vite
- Tailwind CSS
- Shadcn UI
- Firebase Authentication
- React Router
- React Hook Form
- Zod
- Lucide React

## Prerequisites

- Oracle JDK 26.0.2.1 and the included Maven 3.10.2 wrapper
- Git
- Node.js
- npm
- Visual Studio Code
- Firebase project configuration

Use the same Node.js version as the development
environment.

## Getting Started

1. Clone the GitHub repository.
2. Navigate to the web directory.
3. Run npm ci.
4. For a new setup copy web/.env.example to web/.env.local. Preserve existing local values.
5. Configure the Firebase environment variables.
6. Run npm run dev.
7. Open http://localhost:5173.

## Available Commands

npm ci          - Install locked dependencies
npm run dev     - Start development server
npm run build   - Create production build
npm run lint    - Check source code
npm run preview - Preview production build

## Backend and mobile

Use the same Firebase project for the API and both clients. Keep the service account file under secrets outside client bundles. Set FIREBASE_PROJECT_ID and FIREBASE_CREDENTIALS_PATH for Spring and configure PICKUP_POINT_NAME to show your campus collection location. The fallback is generic. The local firestore.rules file denies direct client data access. Deployment is separate.

Use Oracle JDK 26 locally. Run `mvnw.cmd -version` from backend in Windows CMD. Check that Maven reports Oracle 26.0.2.1 before compiling. Use the verified Windows path below. See the [Phase I verification instructions](docs/IMPLEMENTATION_PROGRESS.md#phase-i-integration-and-consistency). The Spring Boot parent takes compiler release 25 from java.version in backend/pom.xml. Docker uses Java 25 throughout.

From backend on Windows run `.\mvnw.cmd -DskipTests compile` and `.\mvnw.cmd spring-boot:run`. The development API is http://localhost:8080/api/v1. Run `.\mvnw.cmd clean verify` to compile, run the isolated tests and package the service.

For Docker, validate the configuration from the repository root with `docker compose --env-file web/.env.local config --quiet`. With Docker running and the private service account mounted as configured, use `docker compose --env-file web/.env.local up --build`. The backend builds with eclipse-temurin:25-jdk and runs with eclipse-temurin:25-jre.

For a new mobile setup copy mobile/.env.example to mobile/.env. From mobile install locked dependencies with `npm ci` when needed. Set EXPO_PUBLIC_API_URL to the device-reachable API including /api/v1, EXPO_PUBLIC_WEB_URL to the web origin, and the public Firebase values named in mobile/src/lib/config.ts. Run `npx tsc --noEmit` then `npx expo start`.

## Physical device startup

Both Windows checkouts use the current user home directory. If cloned elsewhere, substitute the repository root. Verify Maven reports Oracle 26.0.2.1 before starting. Set PICKUP_POINT_NAME to the approved campus location in the backend shell before testing pickup. GET /api/v1/verification/eligibility returns canDeliver and pickupPoint.

Use three PowerShell terminals with the existing local environments and installed dependencies. Confirm the intended Firebase project and use an approved test database. The backend expiry scheduler can change unpaid orders and inventory.

```powershell
Set-Location "$HOME\ucverse\backend"
$jdk = @("C:\Program Files\Java\jdk-26.0.2.1", "$HOME\.jdks\jdk-26.0.2.1", $env:JAVA_HOME) |
  Where-Object { $_ -and (Test-Path "$_\bin\javac.exe") -and ($_ -match 'jdk-26') } |
  Select-Object -First 1
if (!$jdk) { throw "Set the path to Oracle JDK 26.0.2.1 first." }
$env:JAVA_HOME = $jdk
$env:Path = "$env:JAVA_HOME\bin;$env:Path"
.\mvnw.cmd -version
.\mvnw.cmd spring-boot:run
```

For Windows CMD the equivalent backend commands are

```bat
cd /d "%USERPROFILE%\ucverse\backend"
set "JAVA_HOME=C:\Program Files\Java\jdk-26.0.2.1"
if not exist "%JAVA_HOME%\bin\javac.exe" set "JAVA_HOME=%USERPROFILE%\.jdks\jdk-26.0.2.1"
set "PATH=%JAVA_HOME%\bin;%PATH%"
mvnw.cmd -version
mvnw.cmd spring-boot:run
```

For the [Phase L expiration test](docs/IMPLEMENTATION_PROGRESS.md#phase-l-acceptance), use the normal backend profile in an approved test environment. Allow up to one additional scan interval (normally 60 seconds) after the 30-minute payment deadline. The diagnostic `catalog-smoke` profile skips scheduling.

Start the storefront for local images in terminal two.

```powershell
Set-Location "$HOME\ucverse\web"
npm run dev -- --host 0.0.0.0
```

Start Metro in terminal three.

```powershell
Set-Location "$HOME\ucverse\mobile"
npx expo start
```

Use a trusted shared Wi-Fi network. Compare ipconfig with mobile/.env before startup. Update both public URLs and restart Metro if the computer IP changes. Check the first URL with /products appended and the second URL from the phone browser. Localhost targets the phone. Network isolation or blocked ports can prevent access to the API, Vite or Metro (normally 8081).

Scan Metro's QR code with an Expo Go client supporting SDK 58. The installed Firebase JS SDK, Expo Crypto, AsyncStorage, SVG, navigation and animation dependencies indicate Expo Go should work without a custom development build. Native execution still needs a device check. Keep service account credentials exclusively on the backend.

### Catalog smoke check

After a successful clean verify, run the following in backend with the JDK environment above. The catalog-smoke profile excludes Spring scheduling. The command also disables simulated payment processing. This still starts an API with credentials, so use only the public reads and anonymous checks below. Stop it with Ctrl+C before normal startup. Never use this profile for expiry tests.

```powershell
java -jar target/merch-0.0.1-SNAPSHOT.jar --spring.profiles.active=catalog-smoke --app.payment.simulation-enabled=false --server.address=127.0.0.1 --server.port=18091
```

From a second terminal, check /products, /categories and /psgc/regions under http://127.0.0.1:18091/api/v1 for HTTP 200. Anonymous GET requests to /customers/me and /admin/dashboard should return 401. For Phase L use normal startup and the [acceptance matrix](docs/IMPLEMENTATION_PROGRESS.md#phase-l-acceptance).

## Demonstration

Use the existing Firebase sign-in page. The web admin dashboard requires the Firebase admin claim. The demo utility defines admin@ucverse.example, verified@ucverse.example, pending@ucverse.example and customer@ucverse.example. These are intended test identities. Their presence in the configured project has not been checked. Keep UCVERSE_DEMO_PASSWORD private. Inspect tools/seed-demo.cjs and confirm the intended project before any database writes. Ordinary startup requires no reset.

Customer carts persist on the device. Spring Boot checks orders against Firestore, computes totals in centavos and handles inventory. Online payments default to the internal GCash, Maya and card simulator. See [hosted card testing](docs/PAYMONGO_TEST.md) for the optional PayMongo test configuration. Cash requires campus pickup and administrator confirmation.

See [implementation progress and acceptance checks](docs/IMPLEMENTATION_PROGRESS.md). Keep private keys, credentials and environment files out of version control.

## Firebase and demo setup

1. Enable Firebase Authentication with Email/Password, configure verification and reset email templates, and create the Firestore database in Native mode. Review the deny-all firestore.rules before deploying to the intended project. The Firebase Admin SDK uses a private service account. Client .env files take public Firebase app settings only.
2. For a local Spring process set FIREBASE_PROJECT_ID to the same project as VITE_FIREBASE_PROJECT_ID and FIREBASE_CREDENTIALS_PATH to the absolute private JSON path. The tools and Docker setup expect secrets/firebase-service-account.json. STUDENT_ID_PATTERN defaults to digits and hyphens. Set PICKUP_POINT_NAME to the approved campus location. CORS_ALLOWED_ORIGINS defaults to http://localhost:5173.
3. In tools run npm ci. To authorize an existing verified test account, an authorized project owner can run `node set-admin.cjs <firebase-uid> grant` and sign in again. The script changes claims and revokes refresh tokens. Use the Firebase UID, never the email address, as the argument.
4. Demo seeding is optional and writes data. Verify the script's project guard and obtain approval before running it. Set UCVERSE_DEMO_PASSWORD privately to at least 12 characters and use `node seed-demo.cjs seed` in tools. The destructive reset command `node seed-demo.cjs reset --confirm` requires separate explicit approval. No password belongs in this guide.
5. On a physical phone use the development computer's LAN address on the same network. For the standard Android emulator use 10.0.2.2 to reach the host. Open the Expo project in Expo Go. Keep /api/v1 on the API URL.

## Administrator acceptance

Sign in at `/login` with a verified Firebase administrator and open `/admin/dashboard`. New product sizes start at zero. Use Inventory to record initial stock by size with a reason. The sales card opens completed orders. See the [Phase H checklist](docs/IMPLEMENTATION_PROGRESS.md#phase-h-administrator-acceptance) for role, concurrency and payment checks.

## Checkout integration

Both clients send reviewed device bag lines with quantities, sizes, prices and stock to the same API. The backend rechecks them inside the order transaction. A request without lines still uses the legacy server cart. Keep a checkout ID for the same submission only. If the result is unknown, recover it with the authenticated checkout lookup before starting another purchase. A changed payload or an older checkout record without a request digest returns HTTP 409 on resubmission. Existing orders remain readable.

Both delivery forms send street, optional landmark, barangay, city, optional province, region, four-digit ZIP and Philippines as comma-separated text. Selected PSGC codes must match their parent locations and labels. Use manual delivery entry with all codes cleared if the directory is unavailable. Profile registration requires directory selections.

The local firestore.indexes.json defines the filtered inventory history index. Review existing remote indexes before any separately authorized deployment.

## API and testing

[OpenAPI contract](docs/openapi.json) covers catalog, verification, cart, checkout, simulated payments, customer orders and administrator routes. Send a Firebase bearer token for protected requests. POST /orders accepts a checkoutId and reviewed bag lines. GET /orders/checkout/{checkoutId} recovers an interrupted submission. POST /orders/{orderId}/payments/simulate accepts a requestId, GCASH, MAYA or CARD as provider, and SUCCESS or FAILURE as outcome. Reuse an attempt ID only when retrying that same submission.

The Spring integration suite writes backend/target/openapi.json and compares it with docs/openapi.json. Review contract changes before updating the documentation. See the [acceptance checklist](docs/IMPLEMENTATION_PROGRESS.md) for device and live integration checks.
