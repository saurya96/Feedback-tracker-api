@echo off
REM Feedback Tracker - Windows Setup Script

echo ========================================
echo Feedback Tracker - Windows Setup Script
echo ========================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [X] Node.js is not installed
    echo Install from: https://nodejs.org/
    exit /b 1
)

for /f "tokens=*" %%i in ('node --version') do echo [OK] Node.js version: %%i

REM Check if npm is installed
where npm >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [X] npm is not installed
    exit /b 1
)

for /f "tokens=*" %%i in ('npm --version') do echo [OK] npm version: %%i

echo.
echo Installing npm dependencies...
call npm install

if %ERRORLEVEL% EQU 0 (
    echo [OK] Dependencies installed successfully
) else (
    echo [X] Failed to install dependencies
    exit /b 1
)

echo.
echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo Next steps:
echo 1. Configure .env file with your settings
echo 2. Start MongoDB:
echo    - Local: mongod
echo    - Or use MongoDB Atlas connection string
echo 3. Start the server:
echo    npm dev     (development with auto-reload)
echo    npm start   (production)
echo.
echo The server will run on: http://localhost:5000
echo.
