@echo off
setlocal EnableExtensions EnableDelayedExpansion
chcp 65001 >nul
cd /d "%~dp0"

echo.
echo ==========================================
echo   PUBLICAR GLORIA ETERNA EN GITHUB
echo          VERSION CORREGIDA
echo ==========================================
echo.

where git >nul 2>nul
if errorlevel 1 (
  echo ERROR: Git no esta instalado o no esta en PATH.
  echo Descarguelo desde https://git-scm.com/download/win
  pause
  exit /b 1
)

set "REPO_URL="
set /p REPO_URL=Pegue la URL HTTPS del repositorio: 
if "%REPO_URL%"=="" (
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
  git remote add origin "%REPO_URL%"
) else (
  git remote set-url origin "%REPO_URL%"
)
if errorlevel 1 goto :error

REM Si el repositorio remoto ya tiene una rama main, conservar su historial.
git fetch origin main >nul 2>nul
if not errorlevel 1 (
  git reset --soft origin/main
  if errorlevel 1 goto :error
)

git add -A
if errorlevel 1 goto :error

REM Crear un commit solamente cuando haya cambios preparados.
git diff --cached --quiet
if errorlevel 1 (
  git commit -m "Publicar Gloria Eterna v4.10"
  if errorlevel 1 (
    echo.
    echo Git necesita nombre y correo para crear el commit.
    set /p GIT_NAME=Escriba su nombre para Git: 
    set /p GIT_EMAIL=Escriba su correo para Git: 
    git config user.name "!GIT_NAME!"
    git config user.email "!GIT_EMAIL!"
    git commit -m "Publicar Gloria Eterna v4.10"
    if errorlevel 1 goto :error
  )
) else (
  echo No hay cambios locales nuevos; se enviara el commit existente.
)

REM IMPORTANTE: siempre intentar el push, aunque no haya cambios locales.
git push -u origin main
if errorlevel 1 goto :error

echo.
echo PUBLICACION ENVIADA CORRECTAMENTE.
echo Actualice las pestanas Code y Actions en GitHub.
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
