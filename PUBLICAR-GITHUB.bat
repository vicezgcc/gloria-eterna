@echo off
setlocal EnableExtensions EnableDelayedExpansion
chcp 65001 >nul
cd /d "%~dp0"

echo.
echo ==========================================
echo   PUBLICAR GLORIA ETERNA v4.10.2
echo ==========================================
echo.

where git >nul 2>nul
if errorlevel 1 (
  echo ERROR: Git no esta instalado o no esta en PATH.
  echo Descarguelo desde https://git-scm.com/download/win
  pause
  exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
  echo ERROR: Node.js y npm no estan instalados o no estan en PATH.
  echo Descargue Node.js LTS desde https://nodejs.org/
  pause
  exit /b 1
)

if not exist "package.json" (
  echo ERROR: ejecute este archivo dentro de la carpeta completa del juego.
  pause
  exit /b 1
)

set "REPO_URL="
for /f "delims=" %%R in ('git remote get-url origin 2^>nul') do set "REPO_URL=%%R"
if defined REPO_URL (
  echo Repositorio actual: !REPO_URL!
  set /p "NEW_REPO=Presione Enter para usarlo o pegue otra URL HTTPS: "
  if defined NEW_REPO set "REPO_URL=!NEW_REPO!"
) else (
  set /p "REPO_URL=Pegue la URL HTTPS del repositorio: "
)

if not defined REPO_URL (
  echo ERROR: No se ingreso una URL.
  pause
  exit /b 1
)

if not exist ".git" (
  git init
  if errorlevel 1 goto :error
)

git branch -M main
if errorlevel 1 goto :error

git remote get-url origin >nul 2>nul
if errorlevel 1 (
  git remote add origin "!REPO_URL!"
) else (
  git remote set-url origin "!REPO_URL!"
)
if errorlevel 1 goto :error

REM Conservar el historial remoto cuando esta carpeta fue descomprimida de nuevo.
git fetch origin main >nul 2>nul
if not errorlevel 1 (
  REM Si el remoto ya posee un lock valido, usarlo como punto de partida.
  if not exist "package-lock.json" (
    git show origin/main:package-lock.json > "package-lock.json" 2>nul
    if errorlevel 1 del /q "package-lock.json" >nul 2>nul
  )
  git reset --soft origin/main
  if errorlevel 1 goto :error
)

echo.
echo Preparando package-lock.json reproducible...
call npm install --package-lock-only --ignore-scripts --no-audit --no-fund
if errorlevel 1 (
  echo ERROR: npm no pudo generar o actualizar package-lock.json.
  echo Revise su conexion a Internet.
  goto :error
)

if not exist "package-lock.json" (
  echo ERROR: package-lock.json no fue creado.
  goto :error
)

node -e "const p=require('./package.json');const l=require('./package-lock.json');const r=l.packages&&l.packages['']?l.packages['']:l;const n=r.name||l.name;const v=r.version||l.version;const ok=n===p.name&&v===p.version;if(ok){console.log('Lock verificado para '+p.name+' v'+p.version)}else{console.error('Lock incompatible. Proyecto: '+p.name+' v'+p.version+' / Lock: '+String(n)+' v'+String(v));process.exit(1)}"
if errorlevel 1 goto :error

git add -A
if errorlevel 1 goto :error

git diff --cached --quiet
if errorlevel 1 (
  git commit -m "Gloria Eterna v4.10.2: package-lock y build reproducible"
  if errorlevel 1 (
    echo.
    echo Git necesita nombre y correo para crear el commit.
    set /p "GIT_NAME=Escriba su nombre para Git: "
    set /p "GIT_EMAIL=Escriba su correo para Git: "
    git config user.name "!GIT_NAME!"
    git config user.email "!GIT_EMAIL!"
    git commit -m "Gloria Eterna v4.10.2: package-lock y build reproducible"
    if errorlevel 1 goto :error
  )
) else (
  echo No hay cambios locales nuevos; se enviara el commit existente.
)

REM Siempre ejecutar push, incluso cuando no haya un commit nuevo.
git push -u origin main
if errorlevel 1 goto :error

echo.
echo PUBLICACION v4.10.2 ENVIADA CORRECTAMENTE.
echo package-lock.json ya fue incluido en el repositorio.
echo Espere la nueva ejecucion en la pestana Actions.
echo.
pause
exit /b 0

:error
echo.
echo ERROR: No se pudo completar la publicacion.
echo Tome una captura de las ultimas lineas de esta ventana.
echo.
pause
exit /b 1
