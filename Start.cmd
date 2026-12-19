@echo off
setlocal
title MamoLok Presence
pushd "%~dp0" || exit /b 1
where node.exe >nul 2>nul
if errorlevel 1 (
  echo Install Node.js LTS ^(22 or newer^) from https://nodejs.org/ then run Start.cmd again.
  pause
  exit /b 1
)
node.exe -e "process.exit(Number(process.versions.node.split('.')[0]) >= 22 ? 0 : 1)"
if errorlevel 1 (
  echo This program needs Node.js 22 or newer. Install the current LTS from https://nodejs.org/
  pause
  exit /b 1
)
node.exe bridge\start.mjs
if errorlevel 1 pause
popd
