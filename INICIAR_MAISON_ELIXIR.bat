@echo off
chcp 65001 >nul
title CARLO PARFUM - Tienda de perfumes
cd /d "%~dp0"
echo.
echo ==========================================
echo       CARLO PARFUM - INICIADOR
echo ==========================================
echo.
where py >nul 2>nul
if errorlevel 1 (
  echo ERROR: No se encontro Python.
  echo Instala Python desde https://www.python.org/downloads/
  echo Marca la opcion "Add Python to PATH".
  pause
  exit /b 1
)
if not exist ".venv\Scripts\python.exe" (
  echo [1/3] Creando entorno virtual...
  py -m venv .venv
  if errorlevel 1 goto error
)
echo [2/3] Instalando o verificando Flask...
".venv\Scripts\python.exe" -m pip install --disable-pip-version-check -r requirements.txt
if errorlevel 1 goto error
echo.
echo [3/3] Iniciando CARLO PARFUM...
echo Abre http://127.0.0.1:5000 en Chrome.
echo Para detener el servidor, presiona CTRL+C.
echo.
".venv\Scripts\python.exe" app.py
if errorlevel 1 goto error
pause
exit /b 0
:error
echo.
echo No se pudo iniciar. Comprueba tu conexion a internet y que Python este instalado.
pause
exit /b 1
