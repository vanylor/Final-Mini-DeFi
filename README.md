# Mini DeFi - P2P Lending Protocol

A decentralized peer-to-peer lending platform built with Hardhat, Solidity smart contracts, and a React frontend powered by Vite.

## Project Structure

```
mini-defi/
├── contracts/          # Solidity smart contracts
│   ├── Lock.sol
│   └── MiniLending.sol
├── frontend/           # React + Vite application
│   └── src/
├── scripts/            # Deployment and interaction scripts
├── test/               # Smart contract tests
└── ignition/           # Hardhat Ignition modules
```

## Prerequisites

- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **npm** or **yarn** - comes with Node.js
- **Hardhat** - will be installed via npm

## Installation

### 1. Clone the Repository
```bash
git clone <repository-url>
cd mini-defi
```

### 2. Install Backend Dependencies
```bash
npm install
```

### 3. Install Frontend Dependencies
```bash
cd frontend
npm install
cd ..
```

### 4. Set Up Environment Variables
```bash
# Copy the example environment file
cp .env.example .env

# Edit .env and add your configuration (optional for local development)
```

## Getting Started

### Compile Smart Contracts
```bash
npx hardhat compile
```

### Deploy Smart Contracts (Local)
```bash
# Start a local Hardhat node
npx hardhat node

# In a new terminal, deploy the contracts
npx hardhat run scripts/deploy.js --network localhost
```

### Run the Frontend
```bash
cd frontend
npm run dev
```

The frontend will be available at `http://localhost:5173`

## Available Scripts

### Backend
- `npx hardhat compile` - Compile smart contracts
- `npx hardhat test` - Run contract tests
- `npx hardhat run scripts/deploy.js` - Deploy contracts
- `npx hardhat node` - Start a local blockchain node

### Frontend
- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Smart Contracts

### MiniLending.sol
The main lending contract implementing P2P lending functionality.

### Lock.sol
Time-lock contract for security purposes.

## Configuration

Edit `hardhat.config.cjs` to configure:
- Network connections (localhost, testnet, mainnet)
- Accounts for deployment
- Compiler settings

## Contributing

1. Create a new branch for your feature: `git checkout -b feature/your-feature`
2. Make your changes and commit: `git commit -m "Add your feature"`
3. Push to the branch: `git push origin feature/your-feature`
4. Create a Pull Request

## Troubleshooting

### Port Already in Use
If port 8545 (Hardhat node) or 5173 (Vite) is already in use:
- Stop other processes or specify a different port in the config

### Dependencies Installation Issues
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

## License

ISC
