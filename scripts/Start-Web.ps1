& (Join-Path $PSScriptRoot 'Invoke-Local.ps1') -Run {
    Set-Location -LiteralPath (Join-Path $root 'web')
    $env:BACKEND_URL = 'http://127.0.0.1:8080'
    npm.cmd run dev -- --host localhost --port 5173 --strictPort
    if ($LASTEXITCODE) { throw "Vite exited with code $LASTEXITCODE." }
}
