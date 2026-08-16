#!/bin/bash

# VisionAttend - Development Server Startup Script
# Works on Linux and macOS

set -e

echo ""
echo "========================================"
echo " VisionAttend - Development Environment"
echo " AI Face Recognition Attendance System"
echo "========================================"
echo ""

# Backend Setup and Start
echo "[1/3] Setting up Backend..."
cd backend

# Create virtual environment if it doesn't exist
if [ ! -d "venv" ]; then
    echo "Creating Python virtual environment..."
    python3 -m venv venv
fi

# Activate virtual environment
source venv/bin/activate

echo "Installing backend dependencies..."
pip install -r requirements.txt -q

echo "Initializing database and creating test users..."
python populate_db.py

echo ""
echo "[2/3] Starting Backend Server on http://localhost:9999..."
echo "Backend running in background"
echo ""

# Start backend in background
python main.py &
BACKEND_PID=$!

sleep 3

# Frontend Setup and Start
cd ..
cd frontend

echo "[3/3] Setting up Frontend..."

if [ ! -d "node_modules" ]; then
    echo "Installing frontend dependencies..."
    npm install -q
fi

echo ""
echo "Starting Frontend Server on http://localhost:3000..."
echo ""
echo "========================================"
echo " Application URLs:"
echo " Frontend: http://localhost:3000"
echo " Backend:  http://localhost:9999"
echo "========================================"
echo ""
echo "Press Ctrl+C to stop both servers"
echo ""

# Start frontend
npm run dev &
FRONTEND_PID=$!

# Wait for Ctrl+C
trap "kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT TERM

wait
