@echo off
TITLE Lightweight Learning Tracker Launcher

echo ===================================================
echo   Starting Lightweight Learning Tracker (LLT) 🚀
echo ===================================================
echo.

:: Check for Python
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Python is not found! Please install Python.
    pause
    exit /b
)

:: Check for Node.js
call node -v >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not found! Please install Node.js.
    echo Visit https://nodejs.org/ to install it.
    pause
    exit /b
)

echo [1/2] Starting Backend Server...
start "LLT Backend" cmd /k "cd backend && venv\Scripts\activate && python manage.py runserver"

echo [2/2] Starting Frontend Server...
start "LLT Frontend" cmd /k "cd frontend && npm install && npm run dev"

echo.
echo ===================================================
echo   App is launching!
echo   Frontend will be at: http://localhost:5173
echo   Backend will be at:  http://127.0.0.1:8000
echo ===================================================
echo.
echo You can close this window, but keep the other two windows open.
pause
