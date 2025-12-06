#!/bin/bash

# Shopify Insights Service - Quick Setup Script
# This script automates the initial setup process

set -e

echo "🚀 Shopify Insights Service - Setup Script"
echo "=========================================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js v16+ first."
    exit 1
fi

echo "✅ Node.js version: $(node --version)"

# Check if PostgreSQL is installed
if ! command -v psql &> /dev/null; then
    echo "⚠️  PostgreSQL is not installed. Please install PostgreSQL first."
    echo "   macOS: brew install postgresql"
    echo "   Ubuntu: sudo apt-get install postgresql"
    exit 1
fi

echo "✅ PostgreSQL is installed"
echo ""

# Install backend dependencies
echo "📦 Installing backend dependencies..."
npm install
echo "✅ Backend dependencies installed"
echo ""

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
cd client
npm install
cd ..
echo "✅ Frontend dependencies installed"
echo ""

# Create .env file if it doesn't exist
if [ ! -f .env ]; then
    echo "📝 Creating .env file..."
    cp .env.example .env
    
    # Generate JWT secret
    JWT_SECRET=$(openssl rand -base64 32)
    
    # Update .env with generated secret
    if [[ "$OSTYPE" == "darwin"* ]]; then
        sed -i '' "s/your-secret-key-change-in-production/$JWT_SECRET/" .env
    else
        sed -i "s/your-secret-key-change-in-production/$JWT_SECRET/" .env
    fi
    
    echo "✅ .env file created with generated JWT secret"
    echo ""
    echo "⚠️  Please update DATABASE_URL in .env with your PostgreSQL credentials"
    echo "   Default: postgresql://user:password@localhost:5432/shopify_insights"
    echo ""
    read -p "Press Enter to continue after updating .env..."
else
    echo "✅ .env file already exists"
fi

# Create database
echo ""
echo "🗄️  Setting up database..."
read -p "Enter database name (default: shopify_insights): " DB_NAME
DB_NAME=${DB_NAME:-shopify_insights}

# Check if database exists
if psql -lqt | cut -d \| -f 1 | grep -qw $DB_NAME; then
    echo "⚠️  Database '$DB_NAME' already exists"
    read -p "Do you want to drop and recreate it? (y/N): " RECREATE
    if [[ $RECREATE =~ ^[Yy]$ ]]; then
        dropdb $DB_NAME
        createdb $DB_NAME
        echo "✅ Database recreated"
    fi
else
    createdb $DB_NAME
    echo "✅ Database '$DB_NAME' created"
fi

# Run migrations
echo ""
echo "🔄 Running database migrations..."
npm run migrate
echo "✅ Migrations completed"

# Seed demo data
echo ""
read -p "Do you want to seed demo data? (Y/n): " SEED_DATA
SEED_DATA=${SEED_DATA:-Y}

if [[ $SEED_DATA =~ ^[Yy]$ ]]; then
    npm run seed
    echo "✅ Demo data seeded"
    echo ""
    echo "📧 Demo credentials:"
    echo "   Email: demo@example.com"
    echo "   Password: demo123"
fi

echo ""
echo "=========================================="
echo "✅ Setup completed successfully!"
echo ""
echo "🚀 To start the application:"
echo ""
echo "   Backend (Terminal 1):"
echo "   $ npm run dev"
echo ""
echo "   Frontend (Terminal 2):"
echo "   $ cd client && npm start"
echo ""
echo "   Then open: http://localhost:3000"
echo ""
echo "📚 Documentation:"
echo "   - README.md - Project overview and setup"
echo "   - ARCHITECTURE.md - System architecture"
echo "   - DOCUMENTATION.md - Technical details"
echo "   - DEPLOYMENT.md - Deployment guide"
echo "   - TESTING.md - Testing guide"
echo ""
echo "Happy coding! 🎉"
