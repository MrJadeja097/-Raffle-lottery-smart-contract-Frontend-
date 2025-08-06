import { ethers } from "ethers";

import { RAFFLE_ADDRESS } from "../contracts/constants";
import { RaffleABI } from "../abi";

export async function getRaffleContract() {
  const p = new ethers.BrowserProvider(window.ethereum!);
  const signer = await p.getSigner();
  const contract = new ethers.Contract(RAFFLE_ADDRESS, RaffleABI, signer);
  return contract;
}
