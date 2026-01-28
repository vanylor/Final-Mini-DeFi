const { ethers } = require("hardhat");

async function main() {
  const contractAddress = "0x8A791620dd6260079BF849Dc5567aDC3F2FdC318"; // deployed address
  const MiniLending = await ethers.getContractFactory("MiniLending");
  const miniLending = MiniLending.attach(contractAddress);

  const [lender, borrower] = await ethers.getSigners();

  console.log("Lender address:", lender.address);
  console.log("Borrower address:", borrower.address);

  // Lender creates a loan for borrower with 1 ETH
  const tx1 = await miniLending.connect(lender).lend(borrower.address, {
    value: ethers.utils.parseEther("1"),
  });
  await tx1.wait();
  console.log("Loan created: lender sent 1 ETH to borrower");

  // Borrower repays loan ID 0 with 1 ETH
  const tx2 = await miniLending.connect(borrower).repay(0, {
    value: ethers.utils.parseEther("1"),
  });
  await tx2.wait();
  console.log("Borrower repaid loan 0 with 1 ETH");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
