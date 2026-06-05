#!/bin/bash

# Feedback Tracker - Setup Script

echo "========================================"
echo "Feedback Tracker - Setup Script"
echo "========================================"
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed"
    echo "Install from: https://nodejs.org/"
    exit 1
fi

echo "✓ Node.js version: $(node --version)"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed"
    exit 1
fi

echo "✓ npm version: $(npm --version)"
echo ""

# Check if MongoDB is running (optional check)
echo "Checking MongoDB..."
if command -v mongosh &> /dev/null; then
    echo "✓ MongoDB CLI found"
elif command -v mongo &> /dev/null; then
    echo "✓ MongoDB CLI found (legacy)"
else
    echo "⚠ MongoDB CLI not found"
    echo "  To use local MongoDB, install MongoDB Community Edition"
    echo "  Or use MongoDB Atlas (cloud): https://www.mongodb.com/cloud/atlas"
fi

echo ""
echo "Installing npm dependencies..."
npm install

if [ $? -eq 0 ]; then
    echo "✓ Dependencies installed successfully"
else
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo ""
echo "========================================"
echo "Setup Complete!"
echo "========================================"
echo ""
echo "Next steps:"
echo "1. Configure .env file with your settings"
echo "2. Start MongoDB:"
echo "   - Local: mongod"
echo "   - Or use MongoDB Atlas connection string"
echo "3. Start the server:"
echo "   npm dev     (development with auto-reload)"
echo "   npm start   (production)"
echo ""
echo "The server will run on: http://localhost:5000"
echo ""
