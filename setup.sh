#!/bin/bash

# Full-Stack Compliance Management System - Setup Script
# This script helps automate the initial setup process

set -e  # Exit on error

echo "╔════════════════════════════════════════════════════════════════╗"
echo "║   Full-Stack Compliance Management System - Setup Script      ║"
echo "╚════════════════════════════════════════════════════════════════╝"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js v18+ first."
    exit 1
fi

echo "✓ Node.js version: $(node --version)"

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo "⚠️  PostgreSQL is not installed. Please install PostgreSQL v14+ first."
    echo "   You can still continue, but database setup will fail."
    read -p "Continue anyway? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

echo ""
echo "📦 Step 1: Installing frontend dependencies..."
npm install

echo ""
echo "📦 Step 2: Installing backend dependencies..."
cd backend
npm install
cd ..

echo ""
echo "🔧 Step 3: Setting up environment variables..."

if [ ! -f .env ]; then
    echo "Creating .env file from .env.example..."
    cp .env.example .env

    echo ""
    echo "⚙️  Please update the following in your .env file:"
    echo "   - DATABASE_URL: Your PostgreSQL connection string"
    echo "   - JWT_SECRET: A strong secret key"
    echo ""
    read -p "Press Enter when you've updated the .env file..."
else
    echo "✓ .env file already exists"
fi

echo ""
echo "🗄️  Step 4: Database setup..."

# Check if DATABASE_URL is set
if [ -z "$DATABASE_URL" ]; then
    echo "⚠️  DATABASE_URL is not set in .env"
    read -p "Enter your PostgreSQL connection string: " DATABASE_URL
    export DATABASE_URL
fi

echo "Generating Prisma Client..."
npx prisma generate

echo ""
read -p "Do you want to create and run database migrations? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "Running database migrations..."
    npx prisma migrate dev --name init
    echo "✓ Database migrations complete"
else
    echo "⏭️  Skipping database migrations"
fi

echo ""
echo "✓ Setup complete!"
echo ""
echo "╔════════════════════════════════════════════════════════════════╗"
echo "║                    Setup Complete!                             ║"
echo "╚════════════════════════════════════════════════════════════════╝"
echo ""
echo "🚀 Next steps:"
echo ""
echo "1. Start the backend server (Terminal 1):"
echo "   cd backend && npm run dev"
echo ""
echo "2. Start the frontend (Terminal 2):"
echo "   npm run dev"
echo ""
echo "3. Open your browser to:"
echo "   Frontend: http://localhost:3000"
echo "   Backend:  http://localhost:4000"
echo "   Health:   http://localhost:4000/health"
echo ""
echo "📚 For more information, see:"
echo "   - README.md for general overview"
echo "   - DEVELOPMENT.md for development guidelines"
echo ""
