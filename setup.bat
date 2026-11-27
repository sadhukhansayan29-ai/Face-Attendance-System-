@echo off
setlocal
cd /d "%~dp0"

echo Checking Java...
where java >nul 2>&1
if errorlevel 1 (
    echo ERROR: Install Java 21 or newer and add it to PATH.
    pause
    exit /b 1
)
java -version

if not exist "apache-maven-3.9.6\bin\mvn.cmd" (
    echo ERROR: Bundled Maven was not found.
    pause
    exit /b 1
)

echo Running the application build and tests...
call "apache-maven-3.9.6\bin\mvn.cmd" clean test
if errorlevel 1 (
    echo Build or tests failed. Review the Maven output above.
    pause
    exit /b 1
)

echo.
echo Setup complete. Run START_BACKEND.bat, then open login.html with Live Server.
pause
