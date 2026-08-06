@echo off
setlocal EnableExtensions EnableDelayedExpansion
chcp 65001 >nul
cd /d "%~dp0"

echo.
echo ==========================================
echo   PUBLICAR GLORIA ETERNA EN GITHUB
ECHO ==========================================
echo.

where git >nul 2>nul
if errorlevel 1 (
  echo ERROR: Git no esta instalado o no esta en PATH.
  echo Descargalo desde https://git-scm.com/download/win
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

git remote get-url origin >nul 2>nul
if errorlevel 1 (
  git remote add origin "%REPO_URL%"
) else (
  git remote set-url origin "%REPO_URL%"
)
if errorlevel 1 goto :error

REM Descarga el historial existente para evitar rechazos al actualizar.
git fetch origin main >nul 2>nul
if not errorlevel 1 (
  git reset --soft origin/main
)

git add -A
if errorlevel 1 goto :error

git diff --cached --quiet
if not errorlevel 1 (
  echo No hay cambios nuevos para publicar.
  goto :open
)

git commit -m "Actualizar Gloria Eterna v4.10 valoraciones"
if errorlevel 1 (
  echo.
  echo Git necesita nombre y correo para crear el commit.
  set /p GIT_NAME=Escriba su nombre para Git: 
  set /p GIT_EMAIL=Escriba su correo para Git: 
  git config user.name "!GIT_NAME!"
  git config user.email "!GIT_EMAIL!"
  git commit -m "Actualizar Gloria Eterna v4.10 valoraciones"
  if errorlevel 1 goto :error
)

git push -u origin main
if errorlevel 1 goto :error

:open
echo.
echo PUBLICACION ENVIADA CORRECTAMENTE.
echo Revise la pestana Actions de GitHub y espere el check verde.
echo.
pause
exit /b 0

:error
echo.
echo ERROR: No se pudo completar la publicacion.
echo Copie o tome una captura de este mensaje.
echo.
pause
exit /b 1
