const { ethers } = require("hardhat");

async function main() {
  const MiniLending = await ethers.getContractFactory("MiniLending");
  const miniLending = await MiniLending.deploy();

  // No .wait() needed in Hardhat v2
  console.log("MiniLending deployed to:", miniLending.address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
