const hre = require("hardhat");

async function main() {
  const accounts = await hre.ethers.getSigners();
  console.log("\n=== HARDHAT TEST ACCOUNTS ===\n");
  for (let i = 0; i < accounts.length; i++) {
    const account = accounts[i];
    console.log(`Account #${i}: ${account.address}`);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
