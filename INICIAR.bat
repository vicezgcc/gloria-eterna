@echo off
setlocal EnableExtensions
chcp 65001 >nul
cd /d "%~dp0"

where npm >nul 2>nul
if errorlevel 1 (
  echo ERROR: Node.js y npm no estan instalados o no estan en PATH.
  echo Descargue Node.js LTS desde https://nodejs.org/
  pause
  exit /b 1
)

if not exist node_modules (
  echo Instalando dependencias por primera vez...
  if exist package-lock.json (
    call npm ci --no-audit --no-fund
  ) else (
    call npm install --no-audit --no-fund
  )
  if errorlevel 1 (
    echo.
    echo No se pudieron instalar las dependencias.
    pause
    exit /b 1
  )
)

echo Iniciando Gloria Eterna v4.10.2...
call npm run dev -- --open
pause
