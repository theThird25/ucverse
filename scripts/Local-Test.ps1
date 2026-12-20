# Dot-source in a dedicated terminal. No persistent environment changes.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location -LiteralPath $root
$jdk = @("$env:ProgramFiles\Java\jdk-26.0.2.1","$HOME\.jdks\jdk-26.0.2.1") |
  Where-Object { Test-Path -LiteralPath (Join-Path $_ 'bin\javac.exe') } |
  Select-Object -First 1
if (!$jdk) { throw 'Oracle JDK 26.0.2.1 is required' }
$env:JAVA_HOME = $jdk
$env:Path = "$jdk\bin;$env:Path"
$env:FIREBASE_PROJECT_ID = 'demo-ucverse-local'
$env:GCLOUD_PROJECT = $env:FIREBASE_PROJECT_ID
$env:FIREBASE_AUTH_EMULATOR_HOST = '127.0.0.1:9099'
$env:FIRESTORE_EMULATOR_HOST = '127.0.0.1:8085'
$env:SPRING_PROFILES_ACTIVE = 'emulator'
$env:APP_PAYMENT_MODE = 'SIMULATED'
$env:PAYMONGO_WEBHOOK_ENABLED = 'false'
$env:PAYMONGO_PAYMENT_METHODS = 'card'
$env:PAYMONGO_VERIFIED_WALLETS = ''
$env:PAYMONGO_RETURN_BASE_URL = 'http://localhost:5173'
$env:VITE_EMULATOR_PROJECT = $env:FIREBASE_PROJECT_ID
$env:EXPO_PUBLIC_EMULATOR_PROJECT = $env:FIREBASE_PROJECT_ID
$env:EXPO_PUBLIC_EMULATOR_HOST = '127.0.0.1'
Remove-Item Env:PAYMONGO_SECRET_KEY,Env:PAYMONGO_WEBHOOK_SECRET -ErrorAction SilentlyContinue
function Test-UcverseEmulators {
    $services = Invoke-RestMethod -Uri 'http://127.0.0.1:4400/emulators' -TimeoutSec 3 -MaximumRedirection 0
    if ($services.auth.port -ne 9099 -or $services.firestore.port -ne 8085) {
        throw 'Expected Auth and Firestore emulators are unavailable'
    }
    foreach ($port in 9099,8085) {
        if (!(Test-NetConnection 127.0.0.1 -Port $port -InformationLevel Quiet)) {
            throw "Emulator on port $port unavailable"
        }
    }
}
