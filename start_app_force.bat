@echo off
TITLE LLT Force Launcher

echo ===================================================
echo   Force Starting Lightweight Learning Tracker 🚀
echo ===================================================
echo.

:: 1. Force Add Node to PATH (Crucial Step)
:: This fixes the "node is not recognized" error by telling Windows exactly where look.
set PATH=C:\Program Files\nodejs;%PATH%

:: 2. Check if it worked
node -v >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js still not found.
    echo Please make sure you installed Node.js in "C:\Program Files\nodejs"
    pause
    exit /b
)

:: 3. Define Python Path
set PYTHON_PATH="d:\Project\llt-project\backend\venv\Scripts\python.exe"

if not exist %PYTHON_PATH% (
    echo [ERROR] Python Venv not found. Re-creating it...
    python -m venv d:\Project\llt-project\backend\venv
)

:: 4. Start Servers
echo [1/2] Starting Backend...
start "LLT Backend" cmd /k "cd /d d:\Project\llt-project\backend && %PYTHON_PATH% manage.py runserver"

:: 5. Start Frontend
echo [2/2] Starting Frontend...
start "LLT Frontend" cmd /k "cd /d d:\Project\llt-project\frontend && npm install && npm run dev"

echo.
echo ===================================================
echo   LAUNCHING...
echo   Frontend: http://localhost:5173
echo   Backend:  http://127.0.0.1:8000
echo ===================================================
echo.
echo Use the Frontend link to log in.
pause
