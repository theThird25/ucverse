# Run only inside a fresh emulators:exec session.
. (Join-Path $PSScriptRoot 'Local-Test.ps1')
Test-UcverseEmulators
$env:UCVERSE_DEMO_PASSWORD = [guid]::NewGuid().ToString('N')
try {
    node .\admin-setup\prepare-demo.cjs
    if ($LASTEXITCODE) { throw 'Synthetic fixture creation failed' }
} finally {
    Remove-Item Env:UCVERSE_DEMO_PASSWORD
}
$env:UCVERSE_EMULATOR_TEST = 'true'
$env:SPRING_PROFILES_ACTIVE = 'test'
Set-Location -LiteralPath '.\backend'
.\mvnw.cmd -version
if ($LASTEXITCODE) { throw 'Wrapper check failed' }
.\mvnw.cmd clean verify
exit $LASTEXITCODE
