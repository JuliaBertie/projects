#!/bin/bash

# Build script for Blockchain Launchpad Platform

set -e

echo "🚀 Building Blockchain Launchpad Platform..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 16+ and try again."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 16 ]; then
    echo "❌ Node.js version 16+ is required. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js version: $(node -v)"

# Install dependencies
echo "📦 Installing dependencies..."
npm ci

# Run linting
echo "🔍 Running ESLint..."
npm run lint

# Run type checking
echo "🔍 Running TypeScript type checking..."
npx tsc --noEmit

# Run tests
echo "🧪 Running tests..."
npm test -- --coverage --watchAll=false

# Build smart contracts
echo "🔨 Building smart contracts..."
npm run compile

# Run contract tests
echo "🧪 Running smart contract tests..."
npm run test:contracts

# Build Next.js application
echo "🏗️ Building Next.js application..."
npm run build

# Check build output
if [ -d ".next" ]; then
    echo "✅ Next.js build completed successfully"
else
    echo "❌ Next.js build failed"
    exit 1
fi

# Generate build report
echo "📊 Generating build report..."
echo "Build completed at: $(date)" > build-report.txt
echo "Node.js version: $(node -v)" >> build-report.txt
echo "NPM version: $(npm -v)" >> build-report.txt
echo "Build size: $(du -sh .next | cut -f1)" >> build-report.txt

echo "🎉 Build completed successfully!"
echo "📁 Build output: .next/"
echo "📊 Build report: build-report.txt"
