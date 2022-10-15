#!/bin/bash

# Deployment script for Blockchain Launchpad Platform

set -e

# Configuration
NETWORK=${1:-"testnet"}
ENVIRONMENT=${2:-"staging"}

echo "🚀 Deploying Blockchain Launchpad Platform to $NETWORK ($ENVIRONMENT)..."

# Check if required environment variables are set
if [ -z "$PRIVATE_KEY" ]; then
    echo "❌ PRIVATE_KEY environment variable is not set"
    exit 1
fi

if [ -z "$RPC_URL" ]; then
    echo "❌ RPC_URL environment variable is not set"
    exit 1
fi

# Set network-specific configuration
case $NETWORK in
    "testnet")
        echo "🌐 Deploying to testnet..."
        RPC_URL=${RPC_URL:-"https://goerli.infura.io/v3/$INFURA_KEY"}
        ;;
    "mainnet")
        echo "🌐 Deploying to mainnet..."
        RPC_URL=${RPC_URL:-"https://mainnet.infura.io/v3/$INFURA_KEY"}
        ;;
    *)
        echo "❌ Invalid network. Use 'testnet' or 'mainnet'"
        exit 1
        ;;
esac

# Export environment variables
export PRIVATE_KEY
export RPC_URL
export NETWORK

# Build the project
echo "🏗️ Building project..."
npm run build

# Deploy smart contracts
echo "📜 Deploying smart contracts..."
npm run deploy:$NETWORK

# Get contract addresses
echo "📋 Contract addresses:"
echo "PlatformToken: $(cat .deployments/$NETWORK/PlatformToken.address 2>/dev/null || echo 'Not deployed')"
echo "Launchpad: $(cat .deployments/$NETWORK/Launchpad.address 2>/dev/null || echo 'Not deployed')"
echo "Governance: $(cat .deployments/$NETWORK/Governance.address 2>/dev/null || echo 'Not deployed')"

# Verify contracts on Etherscan
if [ "$NETWORK" != "hardhat" ] && [ -n "$ETHERSCAN_API_KEY" ]; then
    echo "🔍 Verifying contracts on Etherscan..."
    npm run verify:$NETWORK
fi

# Deploy frontend (if using Vercel, Netlify, etc.)
if [ "$ENVIRONMENT" = "production" ]; then
    echo "🌐 Deploying frontend to production..."
    # Add your deployment commands here
    # Example: vercel --prod
    # Example: netlify deploy --prod
fi

# Run health checks
echo "🏥 Running health checks..."
npm run health-check

# Generate deployment report
echo "📊 Generating deployment report..."
cat > deployment-report.txt << EOF
Deployment Report
================
Date: $(date)
Network: $NETWORK
Environment: $ENVIRONMENT
Node.js Version: $(node -v)
NPM Version: $(npm -v)

Contract Addresses:
- PlatformToken: $(cat .deployments/$NETWORK/PlatformToken.address 2>/dev/null || echo 'Not deployed')
- Launchpad: $(cat .deployments/$NETWORK/Launchpad.address 2>/dev/null || echo 'Not deployed')
- Governance: $(cat .deployments/$NETWORK/Governance.address 2>/dev/null || echo 'Not deployed')

Build Info:
- Build Size: $(du -sh .next | cut -f1)
- Build Time: $(date)
EOF

echo "🎉 Deployment completed successfully!"
echo "📊 Deployment report: deployment-report.txt"
echo "🌐 Network: $NETWORK"
echo "🏷️ Environment: $ENVIRONMENT"
