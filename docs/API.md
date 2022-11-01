# API Documentation

## Overview

The Blockchain Launchpad Platform provides a RESTful API for managing projects, staking, and governance. All API endpoints return JSON responses and follow standard HTTP status codes.

## Base URL

```
https://api.launchpad.com/v1
```

## Authentication

Most endpoints require authentication via API key or JWT token. Include the token in the Authorization header:

```
Authorization: Bearer <your-token>
```

## Rate Limiting

API requests are rate limited to 1000 requests per hour per API key. Rate limit headers are included in responses:

- `X-RateLimit-Limit`: Maximum requests per hour
- `X-RateLimit-Remaining`: Remaining requests in current window
- `X-RateLimit-Reset`: Time when the rate limit resets

## Error Handling

All errors follow a consistent format:

```json
{
  "success": false,
  "error": "Error message",
  "code": "ERROR_CODE",
  "details": {}
}
```

## Projects API

### List Projects

Get a paginated list of projects.

**Endpoint:** `GET /projects`

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10, max: 100)
- `status` (optional): Filter by status (`live`, `upcoming`, `completed`, `failed`)
- `search` (optional): Search in name, symbol, or description

**Response:**
```json
{
  "success": true,
  "data": {
    "data": [
      {
        "id": "1",
        "name": "DeFi Protocol",
        "symbol": "DEFI",
        "description": "A revolutionary DeFi protocol",
        "status": "live",
        "raisedAmount": "1250000",
        "hardCap": "2000000",
        "participants": 1250,
        "pricePerToken": "0.05",
        "launchDate": "2023-01-15T00:00:00Z",
        "endDate": "2023-01-22T00:00:00Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 50,
      "totalPages": 5
    }
  }
}
```

### Get Project Details

Get detailed information about a specific project.

**Endpoint:** `GET /projects/{id}`

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "1",
    "name": "DeFi Protocol",
    "symbol": "DEFI",
    "description": "A revolutionary DeFi protocol",
    "website": "https://defiprotocol.com",
    "whitepaper": "https://defiprotocol.com/whitepaper.pdf",
    "logo": "/images/defi-logo.png",
    "team": [
      {
        "name": "John Smith",
        "role": "CEO",
        "bio": "Former Goldman Sachs executive",
        "avatar": "/images/john-smith.jpg",
        "socialLinks": {
          "twitter": "https://twitter.com/johnsmith",
          "linkedin": "https://linkedin.com/in/johnsmith"
        }
      }
    ],
    "tokenomics": {
      "totalSupply": "1000000000",
      "publicSale": 40,
      "team": 20,
      "advisors": 5,
      "marketing": 10,
      "liquidity": 15,
      "treasury": 10
    },
    "status": "live",
    "launchDate": "2023-01-15T00:00:00Z",
    "endDate": "2023-01-22T00:00:00Z",
    "totalSupply": "1000000000",
    "pricePerToken": "0.05",
    "minContribution": "0.1",
    "maxContribution": "10",
    "softCap": "500000",
    "hardCap": "2000000",
    "raisedAmount": "1250000",
    "participants": 1250,
    "contractAddress": "0x1234567890123456789012345678901234567890"
  }
}
```

## Staking API

### Get Staking Info

Get staking information for a user.

**Endpoint:** `GET /staking/{address}`

**Response:**
```json
{
  "success": true,
  "data": {
    "stakedAmount": "5000.0",
    "stakingRewards": "125.5",
    "stakingPeriod": 90,
    "canUnstake": true,
    "unstakePenalty": "0"
  }
}
```

### Stake Tokens

Stake platform tokens.

**Endpoint:** `POST /staking/stake`

**Request Body:**
```json
{
  "amount": "1000",
  "userAddress": "0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "transactionHash": "0x1234567890abcdef...",
    "stakedAmount": "1000",
    "timestamp": "2023-01-15T10:30:00Z"
  },
  "message": "Staking successful"
}
```

### Unstake Tokens

Unstake platform tokens.

**Endpoint:** `POST /staking/unstake`

**Request Body:**
```json
{
  "amount": "500",
  "userAddress": "0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "transactionHash": "0x1234567890abcdef...",
    "unstakedAmount": "500",
    "rewards": "25.5",
    "timestamp": "2023-01-15T10:30:00Z"
  },
  "message": "Unstaking successful"
}
```

### Claim Rewards

Claim staking rewards.

**Endpoint:** `POST /staking/claim`

**Request Body:**
```json
{
  "userAddress": "0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "transactionHash": "0x1234567890abcdef...",
    "claimedAmount": "125.5",
    "timestamp": "2023-01-15T10:30:00Z"
  },
  "message": "Rewards claimed successfully"
}
```

## Governance API

### List Proposals

Get a list of governance proposals.

**Endpoint:** `GET /governance/proposals`

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `status` (optional): Filter by status (`active`, `pending`, `executed`, `canceled`)

**Response:**
```json
{
  "success": true,
  "data": {
    "data": [
      {
        "id": 1,
        "title": "Increase Platform Fee to 7%",
        "description": "This proposal suggests increasing the platform fee...",
        "status": "active",
        "forVotes": 1500000,
        "againstVotes": 500000,
        "startTime": "2023-01-15T00:00:00Z",
        "endTime": "2023-01-18T00:00:00Z",
        "proposer": "0x1234567890123456789012345678901234567890"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 25,
      "totalPages": 3
    }
  }
}
```

### Get Proposal Details

Get detailed information about a specific proposal.

**Endpoint:** `GET /governance/proposals/{id}`

**Response:**
```json
{
  "success": true,
  "data": {
    "id": 1,
    "title": "Increase Platform Fee to 7%",
    "description": "This proposal suggests increasing the platform fee...",
    "status": "active",
    "forVotes": 1500000,
    "againstVotes": 500000,
    "startTime": "2023-01-15T00:00:00Z",
    "endTime": "2023-01-18T00:00:00Z",
    "proposer": "0x1234567890123456789012345678901234567890",
    "executed": false,
    "canceled": false
  }
}
```

### Vote on Proposal

Vote on a governance proposal.

**Endpoint:** `POST /governance/proposals/{id}/vote`

**Request Body:**
```json
{
  "support": true,
  "voterAddress": "0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "transactionHash": "0x1234567890abcdef...",
    "proposalId": 1,
    "support": true,
    "voterAddress": "0x742d35Cc6634C0532925a3b8D4C9db96C4b4d8b6",
    "timestamp": "2023-01-15T10:30:00Z"
  },
  "message": "Vote submitted successfully"
}
```

## WebSocket API

### Real-time Updates

Connect to WebSocket for real-time updates:

```
wss://api.launchpad.com/ws
```

**Events:**
- `project_updated`: Project information updated
- `contribution_made`: New contribution made
- `proposal_created`: New governance proposal created
- `vote_cast`: Vote cast on proposal

**Example:**
```javascript
const ws = new WebSocket('wss://api.launchpad.com/ws');

ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  console.log('Received:', data);
};
```

## SDK

### JavaScript/TypeScript SDK

```bash
npm install @launchpad/sdk
```

```javascript
import { LaunchpadSDK } from '@launchpad/sdk';

const sdk = new LaunchpadSDK({
  apiKey: 'your-api-key',
  network: 'mainnet'
});

// Get projects
const projects = await sdk.projects.list();

// Stake tokens
const result = await sdk.staking.stake('1000');
```

## Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `429` - Too Many Requests
- `500` - Internal Server Error

## Changelog

### v1.0.0 (2023-01-15)
- Initial API release
- Projects, staking, and governance endpoints
- WebSocket support for real-time updates
