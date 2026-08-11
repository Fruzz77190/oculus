$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

$port = 5188
$url = "http://127.0.0.1:$port/"

function Show-Error([string]$message) {
  Add-Type -AssemblyName PresentationFramework
  [System.Windows.MessageBox]::Show($message, 'Oculus') | Out-Null
}

function Test-Oculus {
  try {
    $response = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 1
    if ($response.StatusCode -lt 200 -or $response.StatusCode -ge 400) {
      return $false
    }
    return $response.Content -match 'Oculus'
  } catch {
    return $false
  }
}

function Stop-PortOwner([int]$portToFree) {
  try {
    $connections = Get-NetTCPConnection -LocalPort $portToFree -State Listen -ErrorAction SilentlyContinue
    foreach ($connection in $connections) {
      Stop-Process -Id $connection.OwningProcess -Force -ErrorAction SilentlyContinue
    }
  } catch {
    # Ignore cleanup failures.
  }
}

if (Test-Oculus) {
  Start-Process $url
  exit 0
}

$npm = Get-Command npm.cmd -ErrorAction SilentlyContinue
if (-not $npm) {
  Show-Error "Node.js / npm est introuvable. Installez Node.js puis reessayez."
  exit 1
}

$distIndex = Join-Path $PSScriptRoot 'dist\index.html'
if (-not (Test-Path $distIndex)) {
  $build = Start-Process -FilePath $npm.Source -ArgumentList @('run', 'build') -WorkingDirectory $PSScriptRoot -Wait -PassThru -WindowStyle Hidden
  if ($build.ExitCode -ne 0 -or -not (Test-Path $distIndex)) {
    Show-Error "La preparation d'Oculus a echoue (npm run build)."
    exit 1
  }
}

Stop-PortOwner -portToFree $port

Start-Process -FilePath $npm.Source -ArgumentList @('run', 'start') -WorkingDirectory $PSScriptRoot -WindowStyle Hidden | Out-Null

$ready = $false
foreach ($i in 1..60) {
  Start-Sleep -Milliseconds 400
  if (Test-Oculus) {
    $ready = $true
    break
  }
}

if (-not $ready) {
  Show-Error "Oculus n'a pas demarre. Reessayez dans quelques secondes."
  exit 1
}

Start-Process $url
