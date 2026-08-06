@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"

echo ============================================
echo   PUBLICAR GLORIA ETERNA v4.8 EN GITHUB
echo ============================================
echo.

where git >nul 2>nul
if errorlevel 1 (
  echo ERROR: Git no esta instalado o no esta disponible en PATH.
  pause
  exit /b 1
)

set /p GIT_NAME=Tu nombre para Git: 
set /p GIT_EMAIL=Tu correo de GitHub: 
set /p REPO_URL=Pega la URL HTTPS del repositorio vacio: 

if "%REPO_URL%"=="" (
  echo ERROR: Debes pegar la URL del repositorio.
  pause
  exit /b 1
)

if not exist .git git init

git config user.name "%GIT_NAME%"
git config user.email "%GIT_EMAIL%"
git add .
git commit -m "Publicar Gloria Eterna v4.8"
if errorlevel 1 (
  echo.
  echo No habia cambios nuevos o Git encontro un problema con el commit.
)

git branch -M main
git remote remove origin >nul 2>nul
git remote add origin "%REPO_URL%"

echo.
echo Se abrira el inicio de sesion de GitHub si es necesario.
git push -u origin main
if errorlevel 1 (
  echo.
  echo ERROR: No se pudo subir el proyecto. Revisa la URL y el inicio de sesion.
  pause
  exit /b 1
)

echo.
echo PROYECTO SUBIDO CORRECTAMENTE.
echo Ahora entra en GitHub: Settings ^> Pages ^> Source: GitHub Actions.
echo Luego revisa la pestana Actions hasta que aparezca el check verde.
pause
