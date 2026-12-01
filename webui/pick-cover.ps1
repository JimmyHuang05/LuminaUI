Add-Type -AssemblyName System.Windows.Forms
Add-Type -ReferencedAssemblies System.Windows.Forms -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
using System.Windows.Forms;

public sealed class CoverPickerOwner : IWin32Window {
    [DllImport("user32.dll")] public static extern IntPtr GetForegroundWindow();
    [DllImport("user32.dll")] public static extern uint GetWindowThreadProcessId(IntPtr hwnd, out uint pid);
    public IntPtr Handle { get; private set; }
    public CoverPickerOwner(IntPtr handle) { Handle = handle; }
}
"@
[Console]::OutputEncoding = [Text.UTF8Encoding]::new($false)
$picker = New-Object System.Windows.Forms.OpenFileDialog
$fallback = $null
try {
    $handle = [CoverPickerOwner]::GetForegroundWindow()
    [uint32]$ownerPid = 0
    [void][CoverPickerOwner]::GetWindowThreadProcessId($handle, [ref]$ownerPid)
    $process = Get-Process -Id $ownerPid -ErrorAction SilentlyContinue
    $root = Split-Path $PSScriptRoot
    $liteExe = Join-Path $root '.runtime\electron\electron.exe'
    if ($handle -ne [IntPtr]::Zero -and ($process.Path -eq $liteExe -or
            $process.ProcessName -in @('msedge','chrome','firefox','brave','opera'))) {
        $owner = [CoverPickerOwner]::new($handle)
    } else {
        $lite = Get-Process -Name electron -ErrorAction SilentlyContinue |
            Where-Object { $_.MainWindowHandle -ne 0 -and $_.Path -eq $liteExe } |
            Select-Object -First 1
        if ($lite) {
            $owner = [CoverPickerOwner]::new($lite.MainWindowHandle)
        } else {
            $fallback = New-Object System.Windows.Forms.Form
            $fallback.ShowInTaskbar = $false
            $fallback.Opacity = 0
            $fallback.TopMost = $true
            $fallback.Show()
            $fallback.Activate()
            $owner = $fallback
        }
    }
    $picker.InitialDirectory = $env:LUMINA_COVER_DIRECTORY
    $picker.RestoreDirectory = $true
    $picker.Filter = 'Images (*.png;*.jpg;*.jpeg;*.webp)|*.png;*.jpg;*.jpeg;*.webp'
    if ($picker.ShowDialog($owner) -eq 'OK') { [Console]::Write($picker.FileName) }
} finally {
    $picker.Dispose()
    if ($fallback) { $fallback.Dispose() }
}
