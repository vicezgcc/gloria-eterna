@echo off
cd /d "%~dp0"

if not exist node_modules (
  echo Instalando dependencias necesarias para validar...
  call npm install
  if errorlevel 1 (
    echo.
    echo No se pudieron instalar las dependencias.
    pause
    exit /b 1
  )
)

echo Validando base, posiciones, valoraciones, condiciones e imagenes...
call npm run validate
pause
