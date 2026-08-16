@echo off
REM VisionAttend Setup Script - Windows Development Environment

echo =========================================
echo VisionAttend - Development Setup
echo =========================================

setlocal enabledelayedexpansion

REM Backend Setup
echo [1/4] Setting up Backend...
cd backend

REM Create virtual environment
if not exist "venv" (
    echo Creating virtual environment...
    python -m venv venv
)

REM Activate virtual environment
call venv\Scripts\activate.bat

REM Install dependencies
echo Installing Python dependencies...
pip install -r requirements.txt

REM Create .env if it doesn't exist
if not exist ".env" (
    echo Creating .env file...
    copy .env.example .env
    echo WARNING: Please update .env with your configuration
)

REM Initialize database
echo Initializing database...
python -c "from main import create_app; app = create_app(); import os; os.system('python << EOF\nfrom main import create_app\napp = create_app()\nwith app.app_context():\n    from database import db\n    db.create_all()\n    print(\"Database initialized\")\nEOF')"

echo Backend setup complete

REM Frontend Setup
echo [2/4] Setting up Frontend...
cd ..\frontend

if not exist "node_modules" (
    echo Installing Node dependencies...
    call npm install
)

echo Frontend setup complete

echo.
echo =========================================
echo Setup Complete!
echo =========================================
echo.
echo To run the application:
echo.
echo 1. Backend (Command Prompt 1):
echo    cd backend
echo    venv\Scripts\activate.bat
echo    python main.py
echo.
echo 2. Frontend (Command Prompt 2):
echo    cd frontend
echo    npm run dev
echo.
echo 3. Open browser:
echo    http://localhost:3000
echo.
echo =========================================

endlocal
