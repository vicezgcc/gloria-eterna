@echo off
setlocal EnableExtensions
chcp 65001 >nul
cd /d "%~dp0"

echo.
echo ==========================================
echo   GENERAR PACKAGE-LOCK - GLORIA ETERNA
echo ==========================================
echo.

where npm >nul 2>nul
if errorlevel 1 (
  echo ERROR: Node.js y npm no estan instalados o no estan en PATH.
  echo Descargue Node.js LTS desde https://nodejs.org/
  pause
  exit /b 1
)

if not exist package.json (
  echo ERROR: coloque este archivo junto a package.json.
  pause
  exit /b 1
)

echo Generando package-lock.json sin instalar node_modules...
call npm install --package-lock-only --ignore-scripts --no-audit --no-fund
if errorlevel 1 (
  echo.
  echo ERROR: no se pudo generar package-lock.json.
  echo Revise su conexion a Internet y vuelva a intentarlo.
  pause
  exit /b 1
)

node -e "const p=require('./package.json');const l=require('./package-lock.json');const r=l.packages&&l.packages['']?l.packages['']:l;const n=r.name||l.name;const v=r.version||l.version;const ok=n===p.name&&v===p.version;if(ok){console.log('package-lock.json valido para '+p.name+' v'+p.version)}else{console.error('Lock incompatible. Proyecto: '+p.name+' v'+p.version+' / Lock: '+String(n)+' v'+String(v));process.exit(1)}"
if errorlevel 1 (
  echo ERROR: el package-lock generado no paso la comprobacion.
  pause
  exit /b 1
)

echo.
echo PACKAGE-LOCK GENERADO CORRECTAMENTE.
echo.
pause
