# DAO Governance Smart Contract System

A production-ready Decentralized Autonomous Organization (DAO) governance system built with Solidity, Hardhat, and OpenZeppelin Contracts.

## Table of Contents

- [Features](#features)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Deployment](#deployment)
- [Smart Contracts](#smart-contracts)
- [Testing](#testing)
- [Contract Interaction](#contract-interaction)

## Features

✅ ERC-20 Governance Token with voting power delegation
✅ TimelockController with configurable execution delays
✅ Governor Contract with full proposal lifecycle management
✅ Off-Chain Voting Integration
✅ Comprehensive Test Suite
✅ Gas-Optimized Implementation
✅ Docker Support

## Prerequisites

- Node.js v16.0.0 or higher
- npm v7.0.0 or higher
- Git
- Docker & Docker Compose (optional)

## Installation

```bash
git clone <your-repo-url>
cd dao-governance
npm install
```

Verify installation:
```bash
npx hardhat --version
```

## Configuration

Create `.env` file:
```bash
cp .env.example .env
```

Edit with your settings:
```
RPC_URL=http://127.0.0.1:8545
PRIVATE_KEY=your_private_key_here
INITIAL_TOKEN_SUPPLY=1000000
MIN_DELAY=86400
```

## Deployment

### Local Network
```bash
npx hardhat node
npx hardhat run scripts/deploy.js --network localhost
```

### Sepolia Testnet
```bash
npx hardhat run scripts/deploy.js --network sepolia
```

## Smart Contracts

### GOVToken.sol
ERC-20 governance token with voting capabilities and delegation.

### DAOTimelock.sol
Manages execution delays for governance decisions with role-based access control.

### DAOGovernor.sol
Main governance contract managing proposals and voting.

**Settings:**
- Voting Delay: 100 blocks
- Voting Period: 50,400 blocks (~1 week)
- Proposal Threshold: 10 tokens
- Quorum: 4% of total supply

### Treasury.sol
Fund management contract controlled by the DAO.

## Testing

Run all tests:
```bash
npm test
```

Generate coverage report:
```bash
npx hardhat coverage
```

## Contract Interaction

### Create a Proposal
```javascript
const governor = await ethers.getContractAt("DAOGovernor", GOVERNOR_ADDRESS);
const targets = [TREASURY_ADDRESS];
const calldatas = [treasury.interface.encodeFunctionData('withdrawFunds', [...])];
const description = "Proposal #1: Withdraw 1 ETH";

await governor.propose(targets, [0], calldatas, description);
```

### Vote on a Proposal
```javascript
// 0 = Against, 1 = For, 2 = Abstain
await governor.castVote(proposalId, 1);
```
