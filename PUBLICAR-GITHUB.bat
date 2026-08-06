@echo off
setlocal EnableExtensions EnableDelayedExpansion
chcp 65001 >nul
cd /d "%~dp0"

echo.
echo ==========================================
echo   PUBLICAR GLORIA ETERNA v4.10.1
echo ==========================================
echo.

where git >nul 2>nul
if errorlevel 1 (
  echo ERROR: Git no esta instalado o no esta en PATH.
  echo Descarguelo desde https://git-scm.com/download/win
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
  REM Recuperar el lock vigente para acelerar instalaciones y no borrarlo por accidente.
  if not exist "package-lock.json" (
    git show origin/main:package-lock.json > "package-lock.json" 2>nul
    if errorlevel 1 del /q "package-lock.json" >nul 2>nul
  )
  git reset --soft origin/main
  if errorlevel 1 goto :error
)

git add -A
if errorlevel 1 goto :error

git diff --cached --quiet
if errorlevel 1 (
  git commit -m "Gloria Eterna v4.10.1: buscador corregido y repositorio limpio"
  if errorlevel 1 (
    echo.
    echo Git necesita nombre y correo para crear el commit.
    set /p "GIT_NAME=Escriba su nombre para Git: "
    set /p "GIT_EMAIL=Escriba su correo para Git: "
    git config user.name "!GIT_NAME!"
    git config user.email "!GIT_EMAIL!"
    git commit -m "Gloria Eterna v4.10.1: buscador corregido y repositorio limpio"
    if errorlevel 1 goto :error
  )
) else (
  echo No hay cambios locales nuevos; se enviara el commit existente.
)

REM Siempre ejecutar push, incluso cuando no haya un commit nuevo.
git push -u origin main
if errorlevel 1 goto :error

echo.
echo PUBLICACION v4.10.1 LIMPIA ENVIADA CORRECTAMENTE.
echo Espere la nueva ejecucion en la pestana Actions.
echo Cuando termine, la pantalla inicial debe mostrar v4.10.1.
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
