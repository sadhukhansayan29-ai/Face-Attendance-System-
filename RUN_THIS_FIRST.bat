@echo off
REM Face Attendance System - Complete Startup Script
REM This script installs dependencies and starts the backend server

cls
echo.
echo =====================================================
echo  Face Attendance System - Auto Setup & Launch
echo =====================================================
echo.

REM Check if Node.js is installed
echo [Step 1] Checking Node.js installation...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is NOT installed!
    echo.
    echo Please install Node.js from: https://nodejs.org/
    echo.
    pause
    exit /b 1
)
echo OK - Node.js found: 
node --version

echo.
echo [Step 2] Installing dependencies...
if exist node_modules (
    echo Dependencies already installed
) else (
    echo Installing npm packages...
    call npm install --verbose
    if %errorlevel% neq 0 (
        echo ERROR: npm install failed!
        pause
        exit /b 1
    )
)

echo.
echo =====================================================
echo  ✅ EVERYTHING READY!
echo =====================================================
echo.
echo IMPORTANT: Keep this window OPEN!
echo.
echo Backend URL: http://localhost:3000
echo API: http://localhost:3000/api
echo.
echo ✅ NEXT STEP: Open VS Code and right-click login.html
echo    then select "Open with Live Server"
echo.
echo Frontend will open at: http://localhost:5500
echo.
echo =====================================================
echo.
echo Starting backend server on port 3000...
echo.

node server.js
