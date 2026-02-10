@echo off
TITLE LLT Ultimate Launcher

echo ===================================================
echo   Starting Lightweight Learning Tracker...
echo ===================================================

:: 1. Define Paths
set NODE_DIR=C:\Program Files\nodejs
set PYTHON_EXE=d:\Project\llt-project\backend\venv\Scripts\python.exe

:: 2. Start Backend
:: We set the title and run the server.
echo Starting Backend...
start "LLT Backend" cmd /k "cd /d d:\Project\llt-project\backend && %PYTHON_EXE% manage.py runserver"

:: 3. Start Frontend
:: We explicitly set the PATH inside the new window so it knows where Node is.
echo Starting Frontend...
start "LLT Frontend" cmd /k "set PATH=%NODE_DIR%;%PATH% && cd /d d:\Project\llt-project\frontend && echo Installing missing dependencies... && npm install --no-audit --silent && echo Starting Vite... && npm run dev"

echo.
echo ===================================================
echo   OPENING BROWSER...
echo ===================================================

:: 4. Wait a moment for servers to spin up
timeout /t 5 >nul

:: 5. Open the URL
start http://localhost:5173

echo.
echo Done! If you see errors in the black windows, please share them.
pause
