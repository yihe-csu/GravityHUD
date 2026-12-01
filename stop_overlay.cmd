@echo off
set "TARGET=%~dp0overlay.ps1"
powershell.exe -NoProfile -ExecutionPolicy Bypass -Command "Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -like '*%TARGET%*' -and $_.CommandLine -notlike '*Win32_Process*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }"
