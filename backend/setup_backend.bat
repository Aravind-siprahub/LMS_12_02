@echo off
setlocal enabledelayedexpansion

echo ===================================================
echo   Antigravity Backend Setup (Windows) - Psycopg 3
echo ===================================================

cd /d "%~dp0"

echo.
echo [1/5] Cleaning previous environment...
if exist ".venv" (
    rmdir /s /q ".venv"
    echo    - Deleted old .venv
) else (
    echo    - No existing .venv found
)

if exist "__pycache__" (
    rmdir /s /q "__pycache__"
    echo    - Cleared __pycache__
)

echo.
echo [2/5] Creating new Python environment...
python -m venv .venv
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Failed to create venv. Check Python installation.
    pause
    exit /b %ERRORLEVEL%
)
echo    - Virtual environment created.

echo.
echo [3/5] Activating environment...
call .venv\Scripts\activate
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Failed to activate venv.
    pause
    exit /b %ERRORLEVEL%
)

echo.
echo [4/5] Upgrading pip & installing dependencies...
python -m pip install --upgrade pip setuptools wheel
echo    - Pip upgraded.

echo.
echo    - Installing requirements from requirements.txt...
pip install -r requirements.txt
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [ERROR] Installation Failed!
    echo         If psycopg installation fails, ensure you have Microsoft C++ Build Tools.
    echo         However, psycopg[binary] should work without it.
    pause
    exit /b %ERRORLEVEL%
)

echo.
echo [5/5] Setup Complete!
echo ===================================================
echo.
echo To run the server:
echo    cd backend
echo    .venv\Scripts\activate
echo    python manage.py runserver
echo.
pause
