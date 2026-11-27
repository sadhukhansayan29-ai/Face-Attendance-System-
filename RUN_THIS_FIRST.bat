@echo off
setlocal
cd /d "%~dp0"
echo.
echo Start this backend first and keep this window open.
echo After "Tomcat started on port 8081" appears, open login.html with Live Server.
echo.
call "%~dp0START_BACKEND.bat
