@echo off
REM System Verification Script
REM This checks if your system is properly set up

cls
echo.
echo ================================================
echo  Face Attendance System - System Check
echo ================================================
echo.

echo Checking prerequisites...
echo.

REM Check Node.js
echo [1/5] Checking Node.js...
node --version >nul 2>&1
if %errorlevel% equ 0 (
    for /f "tokens=*" %%i in ('node --version') do set NODE_VER=%%i
    echo ✅ Node.js installed: %NODE_VER%
) else (
    echo ❌ Node.js NOT found
    echo    Download from: https://nodejs.org/
)

REM Check npm
echo.
echo [2/5] Checking npm...
npm --version >nul 2>&1
if %errorlevel% equ 0 (
    for /f "tokens=*" %%i in ('npm --version') do set NPM_VER=%%i
    echo ✅ npm installed: %NPM_VER%
) else (
    echo ❌ npm NOT found
)

REM Check if node_modules exists
echo.
echo [3/5] Checking dependencies...
if exist node_modules (
    echo ✅ node_modules folder exists
) else (
    echo ❌ node_modules NOT found
    echo    Run: npm install
)

REM Check if server.js exists
echo.
echo [4/5] Checking server files...
if exist server.js (
    echo ✅ server.js found
) else (
    echo ❌ server.js NOT found
)

if exist login.html (
    echo ✅ login.html found
) else (
    echo ❌ login.html NOT found
)

if exist weights (
    echo ✅ weights folder found
) else (
    echo ❌ weights folder NOT found
)

REM Check port 3000
echo.
echo [5/5] Checking if port 3000 is available...
netstat -ano | findstr :3000 >nul 2>&1
if %errorlevel% equ 0 (
    echo ❌ Port 3000 is already in use!
    echo    Run in new Command Prompt: taskkill /IM node.exe /F
) else (
    echo ✅ Port 3000 is available
)

echo.
echo ================================================
echo  Check Complete!
echo ================================================
echo.
echo Next steps:
echo 1. Make sure all checks show ✅
echo 2. If any show ❌, follow the instructions
echo 3. Run: RUN_THIS_FIRST.bat
echo.
pause
