
# UCverse

UCverse is a university merchandise e-commerce
platform designed for students, customers and
university administrators.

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

Use Oracle JDK 26 locally. Run `mvnw.cmd -version` from backend in Windows CMD. The verified Maven runtime is `C:\Users\alibo\.jdks\jdk-26.0.2.1`. The Spring Boot parent takes compiler release 25 from java.version in backend/pom.xml. Docker uses Java 25 throughout.

From backend on Windows run `.\mvnw.cmd -DskipTests compile` and `.\mvnw.cmd spring-boot:run`. The development API is http://localhost:8080/api/v1. Run `.\mvnw.cmd clean verify` to compile, run the isolated tests and package the service.

For Docker, validate the configuration from the repository root with `docker compose --env-file web/.env.local config --quiet`. With Docker running and the private service account mounted as configured, use `docker compose --env-file web/.env.local up --build`. The backend builds with eclipse-temurin:25-jdk and runs with eclipse-temurin:25-jre.

For a new mobile setup copy mobile/.env.example to mobile/.env. From mobile install locked dependencies with `npm ci` when needed. Set EXPO_PUBLIC_API_URL to the device-reachable API including /api/v1, EXPO_PUBLIC_WEB_URL to the web origin, and the public Firebase values named in mobile/src/lib/config.ts. Run `npx tsc --noEmit` then `npx expo start`.

## Demonstration

Use the existing Firebase sign-in page. The web admin dashboard requires the Firebase admin claim. The demo utility defines admin@ucverse.example, verified@ucverse.example, pending@ucverse.example and customer@ucverse.example. These are intended test identities. Their presence in the configured project has not been checked. Keep UCVERSE_DEMO_PASSWORD private. Inspect tools/seed-demo.cjs and confirm the intended project before any database writes. Ordinary startup requires no reset.

Customer carts persist on the device. Spring Boot checks orders against Firestore, computes totals in centavos and handles inventory. Online payments use the internal GCash, Maya and card simulator. No external gateway or payment credentials are used. Cash requires campus pickup and administrator confirmation.

See [implementation progress and acceptance checks](docs/IMPLEMENTATION_PROGRESS.md). Keep private keys, credentials and environment files out of version control.

## Firebase and demo setup

1. Enable Firebase Authentication with Email/Password, configure verification and reset email templates, and create the Firestore database in Native mode. Review the deny-all firestore.rules before deploying to the intended project. The Firebase Admin SDK uses a private service account. Client .env files take public Firebase app settings only.
2. For a local Spring process set FIREBASE_PROJECT_ID to the same project as VITE_FIREBASE_PROJECT_ID and FIREBASE_CREDENTIALS_PATH to the absolute private JSON path. The tools and Docker setup expect secrets/firebase-service-account.json. STUDENT_ID_PATTERN defaults to digits and hyphens. Set PICKUP_POINT_NAME to the approved campus location. CORS_ALLOWED_ORIGINS defaults to http://localhost:5173.
3. In tools run npm ci. To authorize an existing verified test account, an authorized project owner can run `node set-admin.cjs <firebase-uid> grant` and sign in again. The script changes claims and revokes refresh tokens. Use the Firebase UID, never the email address, as the argument.
4. Demo seeding is optional and writes data. Verify the script's project guard and obtain approval before running it. Set UCVERSE_DEMO_PASSWORD privately to at least 12 characters and use `node seed-demo.cjs seed` in tools. The destructive reset command `node seed-demo.cjs reset --confirm` requires separate explicit approval. No password belongs in this guide.
5. On a physical phone use the development computer's LAN address on the same network. For the standard Android emulator use 10.0.2.2 to reach the host. Open the Expo project in Expo Go. Keep /api/v1 on the API URL.

## API and testing

[OpenAPI contract](docs/openapi.json) covers catalog, verification, cart, checkout, simulated payments, customer orders and administrator routes. Send a Firebase bearer token for protected requests. POST /orders accepts a checkoutId and reviewed bag lines. GET /orders/checkout/{checkoutId} recovers an interrupted submission. POST /orders/{orderId}/payments/simulate accepts a requestId, GCASH, MAYA or CARD as provider, and SUCCESS or FAILURE as outcome. Reuse an attempt ID only when retrying that same submission.

The Spring integration suite writes backend/target/openapi.json and compares it with docs/openapi.json. Review contract changes before updating the documentation. See the [acceptance checklist](docs/IMPLEMENTATION_PROGRESS.md) for device and live integration checks.
