@echo off
REM Face Attendance System - Complete Setup Script
REM This script prepares and starts the entire application

echo.
echo ============================================
echo  Face Attendance System - Setup & Deploy
echo ============================================
echo.

REM Check Java
echo [1/5] Checking Java 25...
set "JAVA_HOME=C:\Program Files\Java\jdk-25"
"%JAVA_HOME%\bin\java" -version >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Java 25 not found at %JAVA_HOME%
    echo Please install Java 25 LTS
    pause
    exit /b 1
)
echo [OK] Java 25.0.1 found

REM Check Maven
echo.
echo [2/5] Checking Maven...
call .\apache-maven-3.9.6\bin\mvn -v >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Maven not found
    pause
    exit /b 1
)
echo [OK] Maven 3.9.6 found

REM Check Node.js
echo.
echo [3/5] Checking Node.js...
npm -v >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Node.js/npm not found. Please install Node.js 18.x+
    pause
    exit /b 1
)
echo [OK] Node.js found

REM Install npm dependencies
echo.
echo [4/5] Installing npm dependencies...
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: npm install failed
    pause
    exit /b 1
)
echo [OK] npm dependencies installed

REM Build Maven project
echo.
echo [5/5] Building Spring Boot application...
set "JAVA_HOME=C:\Program Files\Java\jdk-25"
call .\apache-maven-3.9.6\bin\mvn clean package -DskipTests -q
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Maven build failed
    pause
    exit /b 1
)
echo [OK] Spring Boot JAR built successfully

echo.
echo ============================================
echo  ✅ SETUP COMPLETE!
echo ============================================
echo.
echo Next Steps:
echo.
echo Option 1: Run with Maven (Development)
echo   Terminal 1: mvn spring-boot:run
echo   Terminal 2: npm start
echo.
echo Option 2: Run with JAR (Production)
echo   Terminal 1: java -jar target\face-attendance-system-1.0.0.jar
echo   Terminal 2: npm start
echo.
echo Then open your browser to: http://localhost:3000
echo.
echo For help, see: SETUP_GUIDE.md
echo.
pause
