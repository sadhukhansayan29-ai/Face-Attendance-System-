@echo off
setlocal
cd /d "%~dp0"

echo.
echo ============================================
echo  Face Attendance System - Spring Boot
echo ============================================
echo.

where java >nul 2>&1
if errorlevel 1 (
    echo ERROR: Java is not installed or not in PATH.
    echo Install Java 21 or newer, then try again.
    pause
    exit /b 1
)

if not exist "apache-maven-3.9.6\bin\mvn.cmd" (
    echo ERROR: Bundled Maven was not found.
    echo Expected apache-maven-3.9.6\bin\mvn.cmd in this project folder.
    pause
    exit /b 1
)

echo Starting the Spring Boot API on http://localhost:8081
echo Keep this window open while using the app.
echo.
call "apache-maven-3.9.6\bin\mvn.cmd" spring-boot:run
if errorlevel 1 (
    echo.
    echo Backend stopped with an error. Read the Maven output above.
    pause
)
