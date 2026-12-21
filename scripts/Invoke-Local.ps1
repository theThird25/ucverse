# Run a launcher in a temporary environment, including when Ctrl+C interrupts it.
param(
    [Parameter(Mandatory)][scriptblock]$Run,
    [switch]$StartingEmulators
)

$ErrorActionPreference = 'Stop'
$previous = @{}
foreach ($name in @(
    'JAVA_HOME', 'Path', 'FIREBASE_PROJECT_ID', 'GCLOUD_PROJECT',
    'FIREBASE_AUTH_EMULATOR_HOST', 'FIRESTORE_EMULATOR_HOST', 'SPRING_PROFILES_ACTIVE',
    'APP_PAYMENT_MODE', 'PAYMONGO_WEBHOOK_ENABLED', 'PAYMONGO_PAYMENT_METHODS',
    'PAYMONGO_VERIFIED_WALLETS', 'PAYMONGO_RETURN_BASE_URL', 'PAYMONGO_SECRET_KEY',
    'PAYMONGO_WEBHOOK_SECRET', 'VITE_EMULATOR_PROJECT', 'EXPO_PUBLIC_EMULATOR_PROJECT',
    'EXPO_PUBLIC_EMULATOR_HOST', 'BACKEND_URL', 'SERVER_ADDRESS', 'SERVER_PORT', 'CORS_ALLOWED_ORIGINS'
)) {
    $previous[$name] = [Environment]::GetEnvironmentVariable($name, 'Process')
}

Push-Location -LiteralPath (Split-Path -Parent $PSScriptRoot)
try {
    . (Join-Path $PSScriptRoot 'Local-Test.ps1')
    $project = 'demo-ucverse-local'
    if ($env:FIREBASE_PROJECT_ID -cne $project -or $env:GCLOUD_PROJECT -cne $project -or
        $env:VITE_EMULATOR_PROJECT -cne $project -or $env:SPRING_PROFILES_ACTIVE -cne 'emulator' -or
        $env:FIREBASE_AUTH_EMULATOR_HOST -cne '127.0.0.1:9099' -or
        $env:FIRESTORE_EMULATOR_HOST -cne '127.0.0.1:8085') {
        throw 'Unexpected local Firebase configuration. Check Local-Test.ps1.'
    }
    if (!$StartingEmulators) {
        # The pinned CLI writes a per-project locator. Match it to the running hub.
        $file = Join-Path ([IO.Path]::GetTempPath()) "hub-$project.json"
        if (!(Test-Path -LiteralPath $file -PathType Leaf)) {
            throw 'Start scripts\Start-Emulators.ps1 in another terminal first.'
        }
        $locator = Get-Content -LiteralPath $file -Raw | ConvertFrom-Json
        $hub = Invoke-RestMethod 'http://127.0.0.1:4400/' -TimeoutSec 3 -MaximumRedirection 0
        if (!$locator.pid -or $hub.pid -ne $locator.pid) {
            throw 'The active Firebase hub does not match demo-ucverse-local.'
        }
        Test-UcverseEmulators
    }
    & $Run
} finally {
    foreach ($name in $previous.Keys) {
        if ($null -eq $previous[$name]) {
            Remove-Item -LiteralPath "Env:$name" -ErrorAction SilentlyContinue
        } else {
            Set-Item -LiteralPath "Env:$name" -Value $previous[$name]
        }
    }
    Pop-Location
}
