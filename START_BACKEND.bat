@echo off
echo.
echo ============================================
echo  Face Attendance System - Startup Script
echo ============================================
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo [1/3] Checking dependencies...
if not exist node_modules (
    echo [2/3] Installing npm packages...
    call npm install
) else (
    echo [2/3] Dependencies already installed
)

echo.
echo ============================================
echo ✅ READY TO START
echo ============================================
echo.
echo Next steps:
echo.
echo 1. Backend Server (This window):
echo    Already running on http://localhost:3000
echo    Do NOT close this window!
echo.
echo 2. Frontend (Live Server):
echo    - Go to VS Code
echo    - Right-click on login.html
echo    - Select "Open with Live Server"
echo    - Browser will open on http://localhost:5500
echo.
echo ============================================
echo.

REM Start the Node.js server
node server.js
