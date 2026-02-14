#!/bin/bash

echo "🏃♂️ Starting VitaFlow Health Tracker..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js first."
    exit 1
fi

# Kill any existing servers on our ports
echo "🧹 Cleaning up existing servers..."
pkill -f "python.*808" 2>/dev/null || true
pkill -f "node.*server" 2>/dev/null || true
sleep 2

# Start backend
echo "🔧 Starting backend server..."
cd backend

if [ ! -f ".env" ]; then
    cp .env.example .env
    echo "📝 Created .env file from template"
fi

if [ ! -d "node_modules" ]; then
    echo "📦 Installing backend dependencies..."
    npm install
fi

npm start &
BACKEND_PID=$!
echo "✅ Backend starting on http://localhost:3001"

# Wait for backend to start
sleep 3

# Start frontend on available port
echo "🌐 Starting frontend server..."
cd ../frontend

# Find available port starting from 8081
PORT=8081
while lsof -Pi :$PORT -sTCP:LISTEN -t >/dev/null 2>&1; do
    PORT=$((PORT + 1))
done

echo "📡 Using port $PORT for frontend"

# Start Python server
if command -v python3 &> /dev/null; then
    python3 -m http.server $PORT &
    FRONTEND_PID=$!
elif command -v python &> /dev/null; then
    python -m SimpleHTTPServer $PORT &
    FRONTEND_PID=$!
else
    echo "❌ Python not found. Please install Python."
    kill $BACKEND_PID
    exit 1
fi

echo ""
echo "🎉 VitaFlow is ready!"
echo "   Frontend: http://localhost:$PORT"
echo "   Backend API: http://localhost:3001"
echo ""
echo "Press Ctrl+C to stop both servers"

# Wait for user to stop
trap "echo '🛑 Stopping servers...'; kill $BACKEND_PID $FRONTEND_PID 2>/dev/null; exit" INT
wait