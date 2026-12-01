param([string]$ElectronDist)
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot
if (!$ElectronDist) {
    $ElectronDist = Join-Path $PSScriptRoot 'node_modules/electron/dist'
    if (!(Test-Path (Join-Path $ElectronDist 'electron.exe'))) {
        Push-Location $PSScriptRoot
        try {
            & npm.cmd ci
            if ($LASTEXITCODE) { throw 'Failed to install the pinned Electron runtime.' }
        } finally { Pop-Location }
    }
}
Add-Type -AssemblyName System.Web.Extensions
$json = New-Object System.Web.Script.Serialization.JavaScriptSerializer
$lock = $json.DeserializeObject([IO.File]::ReadAllText((Join-Path $PSScriptRoot 'package-lock.json')))
$locked = $lock['packages']['node_modules/electron']['version']
if ((Get-Content (Join-Path $ElectronDist 'version') -Raw).Trim() -ne $locked) {
    throw "Expected Electron $locked."
}
$runtime = Join-Path $root '.runtime/electron'
New-Item -ItemType Directory -Force -Path $runtime | Out-Null
Get-ChildItem -LiteralPath $ElectronDist | Copy-Item -Destination $runtime -Recurse -Force
$exe = Join-Path $root 'LuminaUI Lite.exe'
$compiler = Join-Path $env:SystemRoot 'Microsoft.NET/Framework64/v4.0.30319/csc.exe'
$icon = Join-Path $PSScriptRoot 'lumina-lite-white.ico'
$source = Join-Path $PSScriptRoot 'Launcher.cs'
& $compiler /nologo /target:winexe /r:System.Windows.Forms.dll "/win32icon:$icon" "/out:$exe" $source
if ($LASTEXITCODE) { throw 'Failed to build the launcher.' }
Write-Output $exe
