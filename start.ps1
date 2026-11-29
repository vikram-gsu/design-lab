[CmdletBinding()]
param(
    [ValidateRange(1, 65535)]
    [int]$Port = 5173
)

$ErrorActionPreference = "Stop"
$site = Join-Path $PSScriptRoot "dist"

if (-not (Test-Path -LiteralPath (Join-Path $site "index.html") -PathType Leaf)) {
    throw "The built site is missing. Run 'npm ci' and 'npm run build' in the project folder first."
}

$python = Get-Command python -CommandType Application -ErrorAction Stop | Select-Object -First 1
Write-Host "Design Lab: http://127.0.0.1:$Port"
Write-Host "Keep this terminal open. Press Ctrl+C to stop the local server."
& $python.Source -m http.server $Port --bind 127.0.0.1 --directory $site

if ($LASTEXITCODE -ne 0) {
    throw "The local server stopped with exit code $LASTEXITCODE."
}
