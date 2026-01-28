import { ethers } from "ethers";
import abi from "./MiniLending.json";

const contractAddress = "0x0B306BF915C4d645ff596e518fAf3F9669b97016";


export async function getContract() {
  if (!window.ethereum) {
    throw new Error("MetaMask not found. Please install it.");
  }

  const provider = new ethers.providers.Web3Provider(window.ethereum);

  // Ask MetaMask to connect
  await provider.send("eth_requestAccounts", []);

  const signer = provider.getSigner(); // signer = the connected MetaMask account
  return new ethers.Contract(contractAddress, abi.abi, signer);
}
