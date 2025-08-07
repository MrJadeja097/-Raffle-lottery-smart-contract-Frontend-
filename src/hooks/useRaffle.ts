import { ethers } from "ethers";
import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import type { RaffleData } from "../model";
import { useRaffleContext } from "../contex";

export function useRaffle() {
  const { provider, contract } = useRaffleContext();
  const [raffleData, setRaffleData] = useState<RaffleData>();
  const [loading, setLoading] = useState<boolean>(true);

  const reload = async() => {
    await loadRaffleData();
    console.log("Realod called..")
  };

  const loadRaffleData = async () => {
    setLoading(true);
    try {
      if (!contract) return;
      const entranceFee = BigInt(await contract.getEntranceFee());
      const totalPlayers = await contract.getPlayersLength();
      const recentWinner = await contract.getRecentWinner();
      const lastTimeStamp = await contract.getLastTimeStamp();
      const interval = await contract.getInterval();

      setRaffleData({
        entranceFee: ethers.formatUnits(entranceFee),
        totalPlayers,
        recentWinner,
        lastTimeStamp,
        interval,
      });
    } catch (err) {
      console.error("Failed to load raffle data", err);
    } finally {
      setLoading(false);
    }
  };

  const enterRaffle = async () => {
    try {
      if (!contract) return;
      const fee = await contract.getEntranceFee();
      const tx = await toast.promise(contract.enterRaffle({ value: fee }), {
        pending: "Waiting for your confirmation...",
        success: "Transaction sent! Waiting for confirmation...",
        error: "Transaction rejected or failed.",
      });

      await tx.wait();
      toast("🎟️ Raffle entered successfully!");
    } catch (error) {
      console.log("ERROR - ", error);
    } finally {
      await loadRaffleData();
    }
  };

  useEffect(() => {
    loadRaffleData();
  }, [provider]);

  return { raffleData, loading, enterRaffle, reload };
}
