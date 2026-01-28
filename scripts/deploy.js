const { ethers } = require("hardhat");

async function main() {
  const MiniLending = await ethers.getContractFactory("MiniLending");
  const miniLending = await MiniLending.deploy();

  await miniLending.deployed();

  console.log("MiniLending deployed to:", miniLending.address);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
