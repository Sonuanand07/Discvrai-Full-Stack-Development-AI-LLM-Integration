@echo off
REM Product Discovery Application Startup Script

echo.
echo ====================================================
echo  🛍️  Product Discovery with AI Assist
echo ====================================================
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js is not installed!
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

echo ✅ Node.js found: %(__NodeVersion)%

REM Check if OPENAI_API_KEY is set
if "%OPENAI_API_KEY%"=="" (
    echo.
    echo ⚠️  WARNING: OPENAI_API_KEY environment variable is not set!
    echo Please set it before running the backend:
    echo   set OPENAI_API_KEY=sk-proj-your-actual-key-here
    echo.
)

REM Start Backend
echo.
echo 🚀 Starting Backend Server on http://localhost:5000...
start cmd /k "cd backend && npm start"

REM Wait for backend to start
timeout /t 3

REM Start Frontend
echo.
echo 🚀 Starting Frontend on http://localhost:3000...
echo (This may take a minute to compile React)
start cmd /k "cd frontend && npm start"

echo.
echo ✅ Both servers are starting!
echo    Backend:  http://localhost:5000
echo    Frontend: http://localhost:3000
echo.
echo 📚 For more information, see README.md
echo.
pause
