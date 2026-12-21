param([switch]$CheckOnly)

& (Join-Path $PSScriptRoot 'Invoke-Local.ps1') -Run {
    Set-Location -LiteralPath (Join-Path $root 'backend')
    & "$env:JAVA_HOME\bin\javac.exe" -version
    if ($LASTEXITCODE) { throw 'JDK compiler check failed.' }
    .\mvnw.cmd -version
    if ($LASTEXITCODE) { throw 'Maven Wrapper check failed.' }
    if ([Net.NetworkInformation.IPGlobalProperties]::GetIPGlobalProperties().GetActiveTcpListeners().Port -contains 8080) {
        throw 'Port 8080 is busy. Stop the existing backend first.'
    }
    $env:APP_PAYMENT_MODE = 'PAYMONGO_TEST'
    $env:PAYMONGO_PAYMENT_METHODS = 'card'
    $env:PAYMONGO_RETURN_BASE_URL = 'http://localhost:5173'
    $env:PAYMONGO_WEBHOOK_ENABLED = 'false'
    $env:SERVER_ADDRESS = '127.0.0.1'
    $env:SERVER_PORT = '8080'
    $env:CORS_ALLOWED_ORIGINS = $env:PAYMONGO_RETURN_BASE_URL
    if ($CheckOnly) {
        Write-Host 'Local prerequisites ready. No key requested or backend started.'
        return
    }

    $key = Read-Host 'PayMongo secret test key' -AsSecureString
    try {
        $value = [Net.NetworkCredential]::new('', $key).Password
        # Avoid PowerShell match operators, which can retain the key in $Matches.
        if (![regex]::IsMatch($value, '\Ask_test_[A-Za-z0-9]+\z')) {
            throw 'Expected a PayMongo secret test key. Live and public keys are rejected.'
        }
        $env:PAYMONGO_SECRET_KEY = $value
        $value = $null
        .\mvnw.cmd spring-boot:run
        if ($LASTEXITCODE) { throw "Spring Boot exited with code $LASTEXITCODE." }
    } finally {
        Remove-Item Env:PAYMONGO_SECRET_KEY -ErrorAction SilentlyContinue
        $value = $null
        if ($null -ne $key) { $key.Dispose() }
    }
}
