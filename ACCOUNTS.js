// Hardhat Default Test Accounts
// Mnemonic: "test test test test test test test test test test test junk"

const accounts = [
  {
    index: 0,
    address: "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
    privateKey: "0xac0974bec39a17e36ba4a6b4d238ff944bacb476c6b8d6c1f02d45926ca8412a"
  },
  {
    index: 1,
    address: "0x70997970C51812dc3A010C7d01b50e0d17dc79C8",
    privateKey: "0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d"
  },
  {
    index: 2,
    address: "0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC",
    privateKey: "0x5de4111afa1a4b94908f83103db1f1e6a51252a495dcb5f19d2daad69c25b5f2"
  },
  {
    index: 3,
    address: "0x90F79bf6EB2c4f870365E785982E1f101E93b906",
    privateKey: "0x7c852118294e51e653712a81e05800f419f8abe0b746659e2a0891dba8c9e09a"
  },
  {
    index: 4,
    address: "0x15d34AAf54267DB7D7c367839AAf71A00a2C6A65",
    privateKey: "0x47e1c7a7119e0125e6934ff2e9f375fed8c5119be5dfb2b278c6eb91955d95b6"
  },
  {
    index: 5,
    address: "0x9965507D1a55bcC2695C58ba16FB37d819B0A4dc",
    privateKey: "0xc526ee95bf44d8fc405a158bb884f9d0313d4e4de33f28c25d00e24dc62add33"
  },
  {
    index: 6,
    address: "0x976EA74026E726554dB657fA54763abd0C3a0aa9",
    privateKey: "0x8b3a350cf5c34c9194ca85829a2df0ec3153be0318b5e2d3348e8175e8cff90a"
  },
  {
    index: 7,
    address: "0x14dC79964da2C08b23698B3D3cc7Ca32193d9955",
    privateKey: "0x2e114163041d15e801b324cb55faf8be1ab3355d9f5ba44435b19f9d54debc65"
  },
  {
    index: 8,
    address: "0x23618e81E3f5cdF7f54C3d65f7FBc0aBf5B21E8f",
    privateKey: "0x5294e9cbe7d8e5f4573a25eded5d6b6390749a1ecf5f31f23e51641d27490c45"
  },
  {
    index: 9,
    address: "0xa0Ee7A142d267C1f36714E4a8F75612F20a79720",
    privateKey: "0x4b9d2eec335cb269538f7b6a3ddb56b9415ce3f6d95f34ff3d3364be7b01e5ba"
  }
];

console.log("HARDHAT TEST ACCOUNTS - Copy the private keys below:\n");
accounts.forEach(acc => {
  console.log(`Account #${acc.index}`);
  console.log(`Address:     ${acc.address}`);
  console.log(`Private Key: ${acc.privateKey}`);
  console.log("");
});
