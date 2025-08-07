import { toast } from "react-toastify";
import { RaffleABI } from "../abi";
import { ethers } from "ethers";
import { useEffect } from "react";
import { useRaffle } from "../hooks";
import { RAFFLE_ADDRESS } from "../contracts";

export function useRaffleGlobalEvents() {
  const { reload } = useRaffle();

  useEffect(() => {
    const provider = new ethers.WebSocketProvider("wss://polygon-amoy.g.alchemy.com/v2/NVJAC41war1BGaopU6FFh");
    const contract = new ethers.Contract(RAFFLE_ADDRESS,RaffleABI,provider);

    // contract.removeAllListeners("WinnerPicked");
    // contract.removeAllListeners("RaffleEntered");

    contract.on("WinnerPicked",  (winner: string) => {
      console.log("🏆 Global EVENT: WinnerPicked", winner);

      toast.info(`🏆 Winner: ${winner}`);
       reload();
    });

    contract.on("RaffleEntered",  (player: string) => {
      console.log("📢 EVENT: RaffleEntered", player);
      toast.success(`🎉 New Raffle Entry by: ${player}`);
       reload();
    });
  }, []);
}
