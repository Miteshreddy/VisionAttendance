@echo off
REM VisionAttend - Development Server Startup Script

echo.
echo ========================================
echo  VisionAttend - Development Environment
echo  AI Face Recognition Attendance System
echo ========================================
echo.

REM Colors and setup
setlocal enabledelayedexpansion

REM Backend Setup and Start
echo [1/3] Setting up Backend...
cd backend

if not exist "venv" (
    echo Creating Python virtual environment...
    python -m venv venv
)

call venv\Scripts\activate.bat

echo Installing backend dependencies...
pip install -r requirements.txt >nul 2>&1

echo Initializing database and creating test users...
python populate_db.py

echo.
echo [2/3] Starting Backend Server on http://localhost:9999...
echo Press Ctrl+C to stop
echo.

REM Start backend in a new window
start "VisionAttend Backend" python main.py

timeout /t 3 /nobreak

REM Frontend Setup and Start
cd ..
cd frontend

echo [3/3] Setting up Frontend...

if not exist "node_modules" (
    echo Installing frontend dependencies...
    call npm install
)

echo.
echo Starting Frontend Server on http://localhost:3000...
echo.
echo ========================================
echo  Application URLs:
echo  Frontend: http://localhost:3000
echo  Backend:  http://localhost:9999
echo ========================================
echo.

call npm run dev

REM Keep window open if there's an error
pause
