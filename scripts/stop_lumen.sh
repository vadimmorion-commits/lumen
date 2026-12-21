#!/usr/bin/env bash
# Останавливает все запущенные процессы LUMEN (lumen.exe).
set -u

if command -v powershell.exe >/dev/null 2>&1; then
  powershell.exe -NoProfile -Command '
    $processes = Get-Process -Name lumen -ErrorAction SilentlyContinue
    if (-not $processes) { Write-Output "LUMEN: no running process found"; exit 0 }
    foreach ($process in $processes) {
      Write-Output ("LUMEN: stopping PID " + $process.Id)
      Stop-Process -Id $process.Id -Force -ErrorAction SilentlyContinue
    }
    Start-Sleep -Milliseconds 300
    $left = Get-Process -Name lumen -ErrorAction SilentlyContinue
    if ($left) {
      Write-Output ("LUMEN: still running PIDs: " + (($left | ForEach-Object { $_.Id }) -join ", "))
      exit 1
    }
    Write-Output "LUMEN: stopped"
  '
  exit $?
elif command -v pkill >/dev/null 2>&1; then
  if pkill -x lumen || pkill -x lumen.exe; then
    echo "LUMEN: stopped"
  else
    echo "LUMEN: no running process found"
  fi
else
  echo "LUMEN: neither powershell.exe nor pkill is available" >&2
  exit 1
fi
