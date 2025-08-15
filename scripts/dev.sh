#!/bin/bash

# Development script to start all services
echo "🚀 Starting Blog System v2 Development Environment..."

# Check if PostgreSQL is running
if ! pg_isready -q; then
  echo "⚠️  PostgreSQL is not running. Please start PostgreSQL first."
  echo "   You can use: docker run --name postgres-blog -e POSTGRES_DB=blog_system_v2 -e POSTGRES_USER=blog_user -e POSTGRES_PASSWORD=blog_password -p 5432:5432 -d postgres:16-alpine"
  exit 1
fi

# Check if database exists, create if not
if ! psql -lqt | cut -d \| -f 1 | grep -qw blog_system_v2; then
  echo "📦 Creating database..."
  createdb blog_system_v2
fi

# Start backend in background
echo "🔧 Starting backend server..."
cd backend && npm run dev &
BACKEND_PID=$!

# Start frontend in background
echo "🎨 Starting frontend server..."
cd ../frontend && npm run dev &
FRONTEND_PID=$!

echo "✅ Development servers started!"
echo "   Frontend: http://localhost:3000"
echo "   Backend:  http://localhost:8000"
echo "   Health:   http://localhost:8000/health"
echo ""
echo "Press Ctrl+C to stop all servers"

# Function to cleanup processes
cleanup() {
  echo ""
  echo "🛑 Stopping development servers..."
  kill $BACKEND_PID 2>/dev/null
  kill $FRONTEND_PID 2>/dev/null
  exit 0
}

# Set trap to catch Ctrl+C
trap cleanup INT

# Wait for processes
wait