#!/bin/bash

# Exit immediately if a command exits with a non-zero status.
set -e

# Function to kill all background processes on exit
trap 'trap - SIGTERM && kill 0' SIGINT SIGTERM EXIT

# --- Backend --- 
echo "[DEV] Setting up and starting backend server..."

# Create a virtual environment if it doesn't exist
if [ ! -d "backend/venv" ]; then
  python3.11 -m venv backend/venv
  echo "[DEV] Created Python virtual environment."
fi

# Activate virtual environment and install dependencies
source backend/venv/bin/activate
pip install -r backend/requirements.txt

# Start FastAPI server in the background
(cd backend && uvicorn app:app --reload --port 8000) & 
BACKEND_PID=$!
echo "[DEV] Backend server started with PID $BACKEND_PID on port 8000."


# --- Frontend --- 
echo "[DEV] Setting up and starting frontend server..."

# Install npm dependencies
(cd frontend && npm install)

# Start Vite dev server in the background
(cd frontend && npm run dev) &
FRONTEND_PID=$!
echo "[DEV] Frontend server started with PID $FRONTEND_PID on port 5173."

# Wait for both processes to complete
wait $BACKEND_PID
wait $FRONTEND_PID
