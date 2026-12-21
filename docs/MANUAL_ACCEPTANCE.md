# Local UCverse acceptance

Run each terminal from the current checkout root. Use a fresh PowerShell session for each block. Keep all servers on loopback. If a machine restricts scripts, use a session permitted to run reviewed local PowerShell scripts. Do not change the machine execution policy. The helper selects Oracle JDK 26.0.2.1 from JAVA_HOME, Program Files or the current user's .jdks directory. The demo project name is defined once in scripts/Local-Test.ps1. The Firebase CLI, Admin SDK, Expo and browser clients use this name.

## 1. Start the local emulators

Use an empty set of local ports. Never import production data. The CLI may download binaries on its first run.

~~~powershell
. .\scripts\Local-Test.ps1
npx.cmd --yes firebase-tools@16.0.1 emulators:start --only 'auth,firestore' --project $env:FIREBASE_PROJECT_ID
~~~

Keep this terminal open. Check the UI at http://127.0.0.1:4000 for Authentication on 9099 and Firestore on 8085. The hub listens on 4400. Stop if any service is missing or the project differs. No production credentials are required.

## 2. Prepare synthetic accounts and inventory

Use another terminal. The password is local and disposable. Use at least 12 characters. Existing records and passwords are preserved. Only run npm ci in admin-setup if its dependencies are missing.

~~~powershell
. .\scripts\Local-Test.ps1
Test-UcverseEmulators
if (!(Test-Path '.\admin-setup\node_modules\firebase-admin')) {
    npm.cmd ci --prefix .\admin-setup
}
$password = Read-Host 'New local demo password' -AsSecureString
try {
    $env:UCVERSE_DEMO_PASSWORD = [Net.NetworkCredential]::new('', $password).Password
    node .\admin-setup\prepare-demo.cjs
    if ($LASTEXITCODE) { throw 'Demo setup failed' }
} finally {
    Remove-Item Env:UCVERSE_DEMO_PASSWORD -ErrorAction SilentlyContinue
    $password.Dispose()
}
~~~

Sign in with buyer@example.test or admin@example.test using the local password. The verified buyer is pickup-only. Demo shirt starts at PHP 350.00 with 20 units in size M.

### Repair a missing Demo shirt image

The normal fixture command preserves existing products. With the original emulators still running, use this once from the repository root if the Demo shirt has a blank image.

~~~powershell
. .\scripts\Local-Test.ps1
Test-UcverseEmulators
node .\admin-setup\prepare-demo.cjs --repair-shirt-image
~~~

This mode needs no password. It verifies the local PNG, demo project, emulator ports, product identity and PHP 350 price. It updates only the blank image field in a transaction and refuses to replace a custom image. Running it again leaves the document unchanged. Refresh the storefront. Historical Demo shirt order lines resolve the same PNG at display time without editing saved orders.

## 3. Start Spring Boot in simulation mode

~~~powershell
. .\scripts\Local-Test.ps1
Test-UcverseEmulators
Set-Location -LiteralPath '.\backend'
.\mvnw.cmd -version
.\mvnw.cmd spring-boot:run
~~~

Expect Oracle 26.0.2.1, Maven 3.10.2 and the emulator profile on 127.0.0.1 port 8080. Verify /api/v1/products shows the demo shirt. Never start the normal profile against this setup.

## 4. Start the web client

~~~powershell
. .\scripts\Local-Test.ps1
Test-UcverseEmulators
Set-Location -LiteralPath '.\web'
npm.cmd run dev -- --host localhost --port 5173 --strictPort
~~~

Open http://localhost:5173. Use a dedicated browser profile for synthetic accounts. Sign in as the buyer. Place a pickup order, simulate a decline then a successful retry, and check payment history. Stock must drop once. Demo QR encodes only UCVERSE DEMO ONLY. Scanning is optional and has no payment effect. Never scan a provider QR. Test cash separately. Administrator confirmation is available only when the order is ready for pickup.

## 5. Start Expo

Use the standard Android emulator on this computer. Its host-loopback alias is distinct from a LAN address. For USB Android with adb reverse use 127.0.0.1 for the host and forward ports 8080, 8081, 5173 and 9099. Do not expose emulators to the network.

~~~powershell
. .\scripts\Local-Test.ps1
Test-UcverseEmulators
$env:EXPO_PUBLIC_EMULATOR_HOST = '10.0.2.2'
$env:EXPO_NO_DOTENV = '1'
Set-Location -LiteralPath '.\mobile'
npm.cmd run start -- --localhost --clear
~~~

Press A for Android. A physical device needs its own loopback forwarding. A device browser returning to localhost needs port 5173 forwarded. The checkout screen refreshes after returning to Expo.

## 6. Start hosted card testing

Stop the simulation backend with Ctrl+C. Keep the clients and emulators running. Use a separate private terminal, and verify the dashboard is in Test Mode. Do not use a shared shell, transcription, a saved credential file or a frontend variable. Environment values can be read by child processes. Run only the backend here.

~~~powershell
. .\scripts\Local-Test.ps1
Test-UcverseEmulators
$env:APP_PAYMENT_MODE = 'PAYMONGO_TEST'
$env:PAYMONGO_PAYMENT_METHODS = 'card'
$env:PAYMONGO_RETURN_BASE_URL = 'http://localhost:5173'
$env:PAYMONGO_WEBHOOK_ENABLED = 'false'
$key = Read-Host 'PayMongo secret test key' -AsSecureString
Push-Location -LiteralPath '.\backend'
try {
    $env:PAYMONGO_SECRET_KEY = [Net.NetworkCredential]::new('', $key).Password
    if ($env:PAYMONGO_SECRET_KEY -cnotmatch '^sk_test_[A-Za-z0-9]+$') {
        throw 'Expected a PayMongo secret test key'
    }
    .\mvnw.cmd -version
    .\mvnw.cmd spring-boot:run
} finally {
    Remove-Item Env:PAYMONGO_SECRET_KEY -ErrorAction SilentlyContinue
    $key.Dispose()
    $env:APP_PAYMENT_MODE = 'SIMULATED'
    Pop-Location
}
~~~

## 7. Verify the following cases on both platforms

Use a fresh hosted pickup order for each scenario. Record the reference, starting stock and elapsed time. Use only [PayMongo's official test cases](https://docs.paymongo.com/docs/payment-acceptance-testing). Payment details belong exclusively on PayMongo. Browser interaction is required, so these cases cannot be completed with a PowerShell command.

| Case | Action | Expected result |
|---|---|---|
| Success | Choose Open or resume checkout and use an approved test card from the provider guide. Return and check payment twice. | One PAID record for exactly the order total. Stock deducted once. |
| Decline | Use the documented insufficient-funds test case. Return and check again. | No PAID record. Retry the original session if PayMongo permits before the deadline. |
| Cancel | Cancel or close the hosted page. Reopen the order and check. | Return navigation alone does not change payment status. |
| Lost client response | Close UCverse immediately after opening a checkout. Reopen the same order. | Resume the saved session. If the session ID is missing, verification remains pending. Never create a replacement to bypass review. |
| Administrator | Sign in as admin in a separate browser profile. Open Orders, select the reference and choose Check PayMongo. | A server lookup controls the result. If flagged and the original session ID is available in the test dashboard, enter that ID only, then Verify original session. If PayMongo confirms the original active unpaid session and all checks pass, the buyer can refresh the order and resume that session before the deadline. Unmatched evidence stays unpaid. |
| Expiry | Leave a pending online order for 30 minutes and allow the next scheduler scan. | CANCELLED, stock restored once. No additional restoration after another scan. Late evidence requires review. |
| Ownership | Try to access the original order through another synthetic buyer. | Order and payment data remain private. |

## 8. Return to simulation

Stop the hosted process with Ctrl+C and close its private terminal. Repeat step 3 in a fresh terminal. Create a new order. Hosted orders retain their processor.

## Optional automated regression run

Run in a fresh terminal with emulator ports free, separate from manual acceptance. This starts temporary emulators and uses random test identities. It does not reset an existing database. The test script runs clean verify and the API contract check.

~~~powershell
. .\scripts\Local-Test.ps1
npx.cmd --yes firebase-tools@16.0.1 emulators:exec --only 'auth,firestore' --project $env:FIREBASE_PROJECT_ID 'powershell.exe -NoProfile -File scripts\Verify-Emulators.ps1'
~~~

The web lint script uses Oxlint. Mobile has no test script. Run the configured checks in a new root terminal.

~~~powershell
. .\scripts\Local-Test.ps1
Push-Location '.\web'
npm.cmd run build
npm.cmd run lint
Pop-Location
Push-Location '.\mobile'
.\node_modules\.bin\tsc.cmd --noEmit
$env:EXPO_NO_DOTENV = '1'
.\node_modules\.bin\expo.cmd export --platform android --output-dir "$env:TEMP\ucverse-android-$PID"
Pop-Location
git diff --check
~~~
