@echo off
TITLE LLT Frontend Diagnostic

echo ===================================================
echo   DIAGNOSTIC MODE: Frontend
echo ===================================================

:: 1. Force PATH
set PATH=C:\Program Files\nodejs;%PATH%

:: 2. Check Node Version
echo [CHECK] Node Version:
node -v
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is NOT found in PATH.
    echo EXPECTED: C:\Program Files\nodejs\node.exe
    pause
    exit /b
)

:: 3. Check NPM Version
echo [CHECK] NPM Version:
call npm -v

:: 4. Navigate to Frontend
cd /d d:\Project\llt-project\frontend
if %errorlevel% neq 0 (
    echo [ERROR] Could not find frontend folder.
    pause
    exit /b
)

:: 5. Install Dependencies (Verbose)
echo.
echo [STEP] Installing dependencies...
call npm install
if %errorlevel% neq 0 (
    echo [ERROR] NPM Install Failed!
    pause
    exit /b
)

:: 6. Run Dev Server
echo.
echo [STEP] Starting Vite Server...
echo If this crashes, please READ THE ERROR below.
echo.
call npm run dev

:: 7. Keep window open if it crashes
echo.
echo ===================================================
echo   SERVER STOPPED. READ ERRORS ABOVE.
echo ===================================================
pause
