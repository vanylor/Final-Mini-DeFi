const { ethers } = require("hardhat");

async function main() {
  console.log("Deploying MiniLending contract to Sepolia testnet...\n");

  // Get the signer
  const [deployer] = await ethers.getSigners();
  console.log("Deploying with account:", deployer.address);
  console.log("Account balance:", (await deployer.getBalance()).toString());

  // Deploy the contract
  const MiniLending = await ethers.getContractFactory("MiniLending");
  const miniLending = await MiniLending.deploy();

  await miniLending.deployed();

  console.log("\n✓ MiniLending deployed successfully!");
  console.log("Contract Address:", miniLending.address);
  console.log("\nSave this address! You'll need it for the frontend.\n");

  // Wait for confirmations before verifying
  console.log("Waiting for 5 block confirmations before attempting verification...");
  await miniLending.deployTransaction.wait(5);

  // Verify on Etherscan
  if (process.env.ETHERSCAN_API_KEY) {
    console.log("\nVerifying contract on Etherscan...");
    try {
      await hre.run("verify:verify", {
        address: miniLending.address,
        constructorArguments: [],
      });
      console.log("✓ Contract verified on Etherscan!");
    } catch (err) {
      if (err.message.includes("Already Verified")) {
        console.log("✓ Contract is already verified on Etherscan");
      } else {
        console.log("Verification failed:", err.message);
      }
    }
  } else {
    console.log("\n⚠ ETHERSCAN_API_KEY not set. Skipping verification.");
    console.log("To verify manually, run:");
    console.log(`npx hardhat verify --network sepolia ${miniLending.address}`);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
