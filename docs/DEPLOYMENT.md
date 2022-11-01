# Deployment Guide

This guide covers deploying the Blockchain Launchpad Platform to various environments.

## Prerequisites

- Node.js 16+ and npm
- Git
- Docker (optional)
- Cloud provider account (AWS, Vercel, etc.)

## Environment Setup

### 1. Environment Variables

Create environment files for different environments:

**`.env.local` (Development)**
```env
NODE_ENV=development
NEXT_PUBLIC_CHAIN_ID=1
NEXT_PUBLIC_RPC_URL=https://mainnet.infura.io/v3/YOUR_INFURA_KEY
NEXT_PUBLIC_LAUNCHPAD_CONTRACT_ADDRESS=
NEXT_PUBLIC_PLATFORM_TOKEN_ADDRESS=
```

**`.env.staging` (Staging)**
```env
NODE_ENV=production
NEXT_PUBLIC_CHAIN_ID=1
NEXT_PUBLIC_RPC_URL=https://mainnet.infura.io/v3/YOUR_INFURA_KEY
NEXT_PUBLIC_LAUNCHPAD_CONTRACT_ADDRESS=0x...
NEXT_PUBLIC_PLATFORM_TOKEN_ADDRESS=0x...
```

**`.env.production` (Production)**
```env
NODE_ENV=production
NEXT_PUBLIC_CHAIN_ID=1
NEXT_PUBLIC_RPC_URL=https://mainnet.infura.io/v3/YOUR_INFURA_KEY
NEXT_PUBLIC_LAUNCHPAD_CONTRACT_ADDRESS=0x...
NEXT_PUBLIC_PLATFORM_TOKEN_ADDRESS=0x...
```

### 2. Smart Contract Deployment

#### Deploy to Testnet

```bash
# Set environment variables
export PRIVATE_KEY=your_private_key
export INFURA_KEY=your_infura_key

# Deploy to Goerli testnet
npm run deploy:testnet
```

#### Deploy to Mainnet

```bash
# Set environment variables
export PRIVATE_KEY=your_private_key
export INFURA_KEY=your_infura_key
export ETHERSCAN_API_KEY=your_etherscan_key

# Deploy to mainnet
npm run deploy:mainnet
```

#### Verify Contracts

```bash
# Verify on Etherscan
npm run verify:mainnet
```

## Frontend Deployment

### 1. Vercel Deployment

#### Automatic Deployment

1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

#### Manual Deployment

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel --prod
```

### 2. Netlify Deployment

#### Automatic Deployment

1. Connect your GitHub repository to Netlify
2. Set build command: `npm run build`
3. Set publish directory: `.next`
4. Set environment variables in Netlify dashboard

#### Manual Deployment

```bash
# Install Netlify CLI
npm install -g netlify-cli

# Build and deploy
npm run build
netlify deploy --prod --dir=.next
```

### 3. AWS Deployment

#### Using AWS Amplify

1. Connect your GitHub repository to AWS Amplify
2. Set build settings:
   ```yaml
   version: 1
   frontend:
     phases:
       preBuild:
         commands:
           - npm ci
       build:
         commands:
           - npm run build
     artifacts:
       baseDirectory: .next
       files:
         - '**/*'
   ```
3. Set environment variables in Amplify console

#### Using AWS S3 + CloudFront

```bash
# Build the application
npm run build

# Upload to S3
aws s3 sync .next s3://your-bucket-name --delete

# Invalidate CloudFront cache
aws cloudfront create-invalidation --distribution-id YOUR_DISTRIBUTION_ID --paths "/*"
```

### 4. Docker Deployment

#### Create Dockerfile

```dockerfile
FROM node:16-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production

FROM node:16-alpine AS builder
WORKDIR /app
COPY . .
COPY --from=deps /app/node_modules ./node_modules
RUN npm run build

FROM node:16-alpine AS runner
WORKDIR /app
ENV NODE_ENV production
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
USER nextjs
EXPOSE 3000
ENV PORT 3000
CMD ["node", "server.js"]
```

#### Build and Run

```bash
# Build Docker image
docker build -t launchpad-platform .

# Run container
docker run -p 3000:3000 launchpad-platform
```

## Database Setup

### PostgreSQL (Recommended)

```bash
# Install PostgreSQL
sudo apt-get install postgresql postgresql-contrib

# Create database
sudo -u postgres createdb launchpad_db

# Create user
sudo -u postgres createuser launchpad_user

# Set password
sudo -u postgres psql -c "ALTER USER launchpad_user PASSWORD 'your_password';"

# Grant privileges
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE launchpad_db TO launchpad_user;"
```

### MongoDB (Alternative)

```bash
# Install MongoDB
sudo apt-get install mongodb

# Start MongoDB service
sudo systemctl start mongodb

# Create database and user
mongo
> use launchpad_db
> db.createUser({user: "launchpad_user", pwd: "your_password", roles: ["readWrite"]})
```

## Monitoring and Logging

### 1. Application Monitoring

#### Sentry Integration

```bash
# Install Sentry
npm install @sentry/nextjs

# Configure in next.config.js
const { withSentryConfig } = require('@sentry/nextjs');

module.exports = withSentryConfig({
  // Your Next.js config
}, {
  // Sentry config
  org: 'your-org',
  project: 'launchpad-platform',
});
```

#### LogRocket Integration

```bash
# Install LogRocket
npm install logrocket

# Initialize in _app.tsx
import LogRocket from 'logrocket';
LogRocket.init('your-app-id');
```

### 2. Infrastructure Monitoring

#### AWS CloudWatch

```bash
# Install CloudWatch agent
wget https://s3.amazonaws.com/amazoncloudwatch-agent/amazon_linux/amd64/latest/amazon-cloudwatch-agent.rpm
sudo rpm -U ./amazon-cloudwatch-agent.rpm
```

#### Prometheus + Grafana

```yaml
# docker-compose.yml
version: '3.8'
services:
  prometheus:
    image: prom/prometheus
    ports:
      - "9090:9090"
    volumes:
      - ./prometheus.yml:/etc/prometheus/prometheus.yml
  
  grafana:
    image: grafana/grafana
    ports:
      - "3001:3000"
    environment:
      - GF_SECURITY_ADMIN_PASSWORD=admin
```

## Security Configuration

### 1. SSL/TLS

#### Let's Encrypt (Free)

```bash
# Install Certbot
sudo apt-get install certbot

# Generate certificate
sudo certbot certonly --standalone -d yourdomain.com
```

#### AWS Certificate Manager

```bash
# Request certificate in AWS Console
# Attach to CloudFront distribution
```

### 2. Security Headers

```javascript
// next.config.js
const securityHeaders = [
  {
    key: 'X-DNS-Prefetch-Control',
    value: 'on'
  },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains; preload'
  },
  {
    key: 'X-Frame-Options',
    value: 'DENY'
  },
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff'
  },
  {
    key: 'Referrer-Policy',
    value: 'origin-when-cross-origin'
  }
];

module.exports = {
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: securityHeaders,
      },
    ];
  },
};
```

## Performance Optimization

### 1. CDN Configuration

#### CloudFront

```json
{
  "CacheBehaviors": {
    "PathPattern": "/_next/static/*",
    "TargetOriginId": "S3-Origin",
    "ViewerProtocolPolicy": "redirect-to-https",
    "MinTTL": 0,
    "DefaultTTL": 31536000,
    "MaxTTL": 31536000
  }
}
```

#### Vercel Edge Network

```javascript
// vercel.json
{
  "functions": {
    "pages/api/**/*.js": {
      "maxDuration": 30
    }
  },
  "regions": ["iad1", "sfo1", "lhr1"]
}
```

### 2. Database Optimization

#### Connection Pooling

```javascript
// lib/db.js
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});
```

#### Query Optimization

```sql
-- Add indexes
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_projects_created_at ON projects(created_at);
CREATE INDEX idx_contributions_user_id ON contributions(user_id);
```

## Backup and Recovery

### 1. Database Backup

```bash
# PostgreSQL backup
pg_dump -h localhost -U launchpad_user -d launchpad_db > backup.sql

# Restore
psql -h localhost -U launchpad_user -d launchpad_db < backup.sql
```

### 2. File Storage Backup

```bash
# AWS S3 backup
aws s3 sync s3://your-bucket s3://your-backup-bucket

# Google Cloud Storage backup
gsutil -m cp -r gs://your-bucket gs://your-backup-bucket
```

## Troubleshooting

### Common Issues

1. **Build Failures**
   - Check Node.js version compatibility
   - Clear npm cache: `npm cache clean --force`
   - Delete node_modules and reinstall

2. **Database Connection Issues**
   - Verify connection string
   - Check firewall settings
   - Ensure database is running

3. **Smart Contract Deployment Issues**
   - Verify private key and RPC URL
   - Check gas limits
   - Ensure sufficient ETH balance

### Health Checks

```bash
# Application health
curl https://yourdomain.com/api/health

# Database health
curl https://yourdomain.com/api/health/db

# Smart contract health
curl https://yourdomain.com/api/health/contracts
```

## Maintenance

### Regular Tasks

1. **Weekly**
   - Monitor error rates
   - Check database performance
   - Review security logs

2. **Monthly**
   - Update dependencies
   - Backup databases
   - Review and rotate API keys

3. **Quarterly**
   - Security audit
   - Performance review
   - Disaster recovery testing
