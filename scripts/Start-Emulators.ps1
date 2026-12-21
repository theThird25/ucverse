& (Join-Path $PSScriptRoot 'Invoke-Local.ps1') -StartingEmulators -Run {
    $ports = [Net.NetworkInformation.IPGlobalProperties]::GetIPGlobalProperties().GetActiveTcpListeners().Port
    foreach ($port in 4400, 9099, 8085, 4000) {
        if ($ports -contains $port) {
            throw "Port $port is in use. Check for an existing emulator suite before starting another."
        }
    }
    npx.cmd --yes firebase-tools@16.0.1 emulators:start --config firebase.json --only 'auth,firestore' --project $env:FIREBASE_PROJECT_ID
    if ($LASTEXITCODE) { throw "Firebase CLI exited with code $LASTEXITCODE." }
}
