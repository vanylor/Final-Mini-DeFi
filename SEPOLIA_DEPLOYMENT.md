# Sepolia Testnet Deployment Guide

## Overview
This guide will help you deploy your MiniLending contract to the Sepolia testnet.

## Prerequisites

### 1. Create a .env file
Copy `.env.example` to `.env` and fill in your actual values:

```bash
cp .env.example .env
```

### 2. Get an Infura or Alchemy API Key

**Option A: Using Infura**
1. Go to https://infura.io
2. Sign up for a free account
3. Create a new project
4. Select Sepolia network
5. Copy your API key
6. Add to `.env`:
   ```
   INFURA_API_KEY=your_key_here
   ```

**Option B: Using Alchemy (Recommended)**
1. Go to https://www.alchemy.com
2. Sign up for a free account
3. Create a new app
4. Select Ethereum → Sepolia
5. Copy your API key
6. Add to `.env`:
   ```
   ALCHEMY_API_KEY=your_key_here
   ```

### 3. Get a Private Key

**Using an existing wallet:**
1. Export your private key from MetaMask:
   - Open MetaMask
   - Click account menu → Settings → Security & Privacy → Show Private Key
   - Copy your private key
   - Add to `.env`:
     ```
     PRIVATE_KEY=0x...
     ```

**⚠️ SECURITY WARNING:**
- NEVER commit your `.env` file to version control
- `.env` is in `.gitignore` by default
- Only use accounts with test ETH you're willing to lose

### 4. Get Sepolia Testnet ETH

You need testnet ETH to pay for gas. Get it from a faucet:
- **Sepoliafaucet.com**: https://sepoliafaucet.com (requires GitHub account)
- **Alchemy Faucet**: https://www.alchemy.com/faucets/ethereum-sepolia
- **LearnWeb3 Faucet**: https://learnweb3.io/faucets/sepolia

### 5. (Optional) Get an Etherscan API Key

For contract verification on Etherscan:
1. Go to https://etherscan.io/apis
2. Sign up for a free account
3. Create a new API key
4. Add to `.env`:
   ```
   ETHERSCAN_API_KEY=your_key_here
   ```

## Deployment

### Deploy to Sepolia

```bash
npx hardhat run scripts/deploy-sepolia.js --network sepolia
```

The script will:
1. Deploy your MiniLending contract
2. Output the contract address
3. Wait for 5 block confirmations
4. Automatically verify on Etherscan (if API key is set)

### Example Output
```
Deploying MiniLending contract to Sepolia testnet...

Deploying with account: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266
Account balance: 500000000000000000

✓ MiniLending deployed successfully!
Contract Address: 0x1234567890123456789012345678901234567890

Waiting for 5 block confirmations before attempting verification...

Verifying contract on Etherscan...
✓ Contract verified on Etherscan!
```

## Update Frontend

After deployment, update your frontend with the new contract address:

1. Open `frontend/src/App.jsx`
2. Find the `CONTRACT_ADDRESS` constant
3. Replace it with your deployed address:
   ```javascript
   const CONTRACT_ADDRESS = "0x1234567890123456789012345678901234567890";
   ```

## Verify on Etherscan (Manual)

If automatic verification fails, verify manually:

```bash
npx hardhat verify --network sepolia YOUR_CONTRACT_ADDRESS
```

## View Your Contract

Visit Sepolia Etherscan to view your contract:
```
https://sepolia.etherscan.io/address/YOUR_CONTRACT_ADDRESS
```

## Troubleshooting

### "Error: insufficient funds for gas"
- You need testnet ETH. Get it from a faucet (see step 4 above)

### "Error: could not resolve"
- Your RPC URL is invalid
- Check that your Infura/Alchemy API key is correct
- Check your internet connection

### "Error: Invalid account"
- Your private key format is incorrect
- Private keys should start with `0x`
- Don't include quotes around the key in `.env`

### "Error: Transaction reverted"
- Your contract may have issues
- Test locally first with `npm hardhat node`

## More Info

- [Sepolia Faucets](https://sepoliafaucet.com)
- [Hardhat Deployment Guide](https://hardhat.org/hardhat-runner/docs/guides/deploying)
- [Etherscan Verification](https://hardhat.org/hardhat-runner/plugins/nomiclabs-hardhat-etherscan)
