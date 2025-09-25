#!/bin/bash

# Business Process API - Quick Start Script

echo "🚀 Business Process API - Quick Start"
echo "====================================="

# Check if we're in the right directory
if [ ! -f "README.md" ]; then
    echo "❌ Please run this script from the business-process-api directory"
    exit 1
fi

# Function to check if a command exists
command_exists() {
    command -v "$1" >/dev/null 2>&1
}

# Check prerequisites
echo "📋 Checking prerequisites..."

if ! command_exists node; then
    echo "❌ Node.js is not installed. Please install Node.js v14 or higher."
    exit 1
fi

if ! command_exists npm; then
    echo "❌ npm is not installed. Please install npm."
    exit 1
fi

if ! command_exists psql; then
    echo "⚠️ PostgreSQL is not installed. Please install PostgreSQL v12 or higher."
    echo "   On macOS: brew install postgresql"
    echo "   On Ubuntu: sudo apt install postgresql postgresql-contrib"
    exit 1
fi

echo "✅ All prerequisites found!"

# Setup backend
echo ""
echo "🔧 Setting up backend..."
cd backend

if [ ! -d "node_modules" ]; then
    echo "📦 Installing backend dependencies..."
    npm install
fi

if [ ! -f ".env" ]; then
    echo "📝 Creating environment file..."
    cp .env.example .env
    echo "⚠️ Please edit backend/.env with your database credentials before starting the server"
fi

echo "✅ Backend setup complete!"

# Back to root
cd ..

echo ""
echo "🎯 Setup Summary:"
echo "=================="
echo "✅ Project structure created"
echo "✅ Backend dependencies installed"
echo "✅ Environment file created"
echo ""
echo "📋 Next Steps:"
echo "1. Configure database credentials in backend/.env"
echo "2. Create PostgreSQL database (see README.md for details)"
echo "3. Start backend: cd backend && npm run dev"
echo "4. Start frontend: cd frontend && python -m http.server 8080"
echo ""
echo "🌐 URLs:"
echo "- Backend API: http://localhost:3000"
echo "- Frontend App: http://localhost:8080"
echo "- Health Check: http://localhost:3000/health"
echo ""
echo "📖 For detailed instructions, see README.md"

echo ""
echo "🎉 Setup complete! Happy coding!"