import { toast } from "react-toastify";
import { RaffleABI } from "../abi";
import { ethers } from "ethers";
import { useEffect } from "react";
import { useRaffle } from "../hooks";

export function useRaffleGlobalEvents() {
  const { loadRaffleData } = useRaffle();

  useEffect(() => {
    const provider = new ethers.WebSocketProvider("wss://polygon-amoy.g.alchemy.com/v2/NVJAC41war1BGaopU6FFh");
    const contract = new ethers.Contract("0x38dE71cc5461baa7DC6a2ef9E1949316d7da7E8f",RaffleABI,provider);

    // contract.removeAllListeners("WinnerPicked");
    // contract.removeAllListeners("RaffleEntered");

    contract.on("WinnerPicked", async (winner: string) => {
      console.log("🏆 Global EVENT: WinnerPicked", winner);

      toast.info(`🏆 Winner: ${winner}`);
      await loadRaffleData();
    });

    contract.on("RaffleEntered", async (player: string) => {
      console.log("📢 EVENT: RaffleEntered", player);
      toast.success(`🎉 New Raffle Entry by: ${player}`);
      await loadRaffleData();
    });
  }, [loadRaffleData]);
}
