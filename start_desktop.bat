@echo off
cd /d "%~dp0"
if not exist "desktop\Build-Desktop.ps1" goto legacy
if not exist "LuminaUI Lite.exe" (
  powershell.exe -NoProfile -ExecutionPolicy Bypass -File "desktop\Build-Desktop.ps1"
  if errorlevel 1 goto failed
)
start "" "LuminaUI Lite.exe"
exit /b
:legacy
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0Start-Lumina.ps1"
if not errorlevel 1 exit /b
:failed
pause
exit /b 1
