#!/bin/bash

# Setup script for Blog System v2
echo "🏗️  Setting up Blog System v2..."

# Check prerequisites
echo "🔍 Checking prerequisites..."

# Check Node.js version
node_version=$(node -v 2>/dev/null | sed 's/v//')
if [ -z "$node_version" ]; then
  echo "❌ Node.js not found. Please install Node.js 18 or higher."
  exit 1
elif [ "$(printf '%s\n' "18.0.0" "$node_version" | sort -V | head -n1)" != "18.0.0" ]; then
  echo "❌ Node.js version $node_version found. Please install Node.js 18 or higher."
  exit 1
else
  echo "✅ Node.js $node_version found"
fi

# Check PostgreSQL
if ! command -v psql &> /dev/null; then
  echo "❌ PostgreSQL not found. Please install PostgreSQL 12 or higher."
  exit 1
else
  echo "✅ PostgreSQL found"
fi

# Create environment files from examples
echo "📝 Creating environment files..."

if [ ! -f "backend/.env" ]; then
  cp backend/.env.example backend/.env
  echo "✅ Created backend/.env"
else
  echo "ℹ️  backend/.env already exists"
fi

if [ ! -f "frontend/.env.local" ]; then
  cp frontend/.env.example frontend/.env.local
  echo "✅ Created frontend/.env.local"
else
  echo "ℹ️  frontend/.env.local already exists"
fi

# Install dependencies
echo "📦 Installing dependencies..."

echo "   Installing backend dependencies..."
cd backend && npm install
if [ $? -eq 0 ]; then
  echo "   ✅ Backend dependencies installed"
else
  echo "   ❌ Failed to install backend dependencies"
  exit 1
fi

echo "   Installing frontend dependencies..."
cd ../frontend && npm install
if [ $? -eq 0 ]; then
  echo "   ✅ Frontend dependencies installed"
else
  echo "   ❌ Failed to install frontend dependencies"
  exit 1
fi

echo "   Installing shared dependencies..."
cd ../shared && npm install
if [ $? -eq 0 ]; then
  echo "   ✅ Shared dependencies installed"
else
  echo "   ❌ Failed to install shared dependencies"
  exit 1
fi

cd ..

# Database setup
echo "🗄️  Setting up database..."

# Check if database exists
if psql -lqt | cut -d \| -f 1 | grep -qw blog_system_v2; then
  echo "ℹ️  Database blog_system_v2 already exists"
else
  echo "   Creating database..."
  createdb blog_system_v2
  if [ $? -eq 0 ]; then
    echo "   ✅ Database created"
  else
    echo "   ❌ Failed to create database"
    exit 1
  fi
fi

# Run database migrations
echo "   Running database migrations..."
cd backend && npm run db:generate && npm run db:migrate
if [ $? -eq 0 ]; then
  echo "   ✅ Database migrations completed"
else
  echo "   ❌ Failed to run database migrations"
  exit 1
fi

cd ..

# Make scripts executable
echo "🔧 Making scripts executable..."
chmod +x scripts/*.sh
echo "✅ Scripts are now executable"

# Final setup instructions
echo ""
echo "🎉 Setup completed successfully!"
echo ""
echo "Next steps:"
echo "1. Update environment variables in backend/.env and frontend/.env.local"
echo "2. Start development servers:"
echo "   ./scripts/dev.sh"
echo ""
echo "Or start servers individually:"
echo "   Backend:  cd backend && npm run dev"
echo "   Frontend: cd frontend && npm run dev"
echo ""
echo "URLs:"
echo "   Frontend: http://localhost:3000"
echo "   Backend:  http://localhost:8000"
echo "   Health:   http://localhost:8000/health"
echo ""
echo "📚 Check docs/ directory for more information"