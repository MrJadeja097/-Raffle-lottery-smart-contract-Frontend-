import { ethers } from "ethers";
import { useState, useCallback, useEffect } from "react";
import { toast } from "react-toastify";
import type { RaffleData } from "../model";
import { getRaffleContract } from "../utils";

export function useRaffle(provider: ethers.BrowserProvider | undefined) {
  const [raffleData, setRaffleData] = useState<RaffleData>();
  const [loading, setLoading] = useState<boolean>(true);

  const loadRaffleData = useCallback(async () => {
    if (!provider) return;
    setLoading(true);
    try {
      const contract = await getRaffleContract();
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
  }, [provider]);

  const enterRaffle = async () => {
    try {
      if (!provider) return;
      const contract = await getRaffleContract();
      const fee = await contract.getEntranceFee();

      const tx = await toast.promise(
        contract.enterRaffle({ value: fee }),
        {
          pending: "Waiting for your confirmation...",
          success: "Transaction sent! Waiting for confirmation...",
          error: "Transaction rejected or failed.",
        }
      );
      
      await tx.wait();
      toast("🎟️ Raffle entered successfully!");
    } catch (error) {
      console.log("ERROR - ", error);
    } finally {
      await loadRaffleData();
    }
  };

    useEffect(() => {
    if (!provider) return;

    const setupListener = async () => {
      const contract = await getRaffleContract();

      contract.removeAllListeners("RaffleEntered");

      contract.on("RaffleEntered", async (player: string) => {
        console.log("📢 EVENT: RaffleEntered", player);
        toast.success(`🎉 New Raffle Entry by: ${player}`);
        await loadRaffleData();
      });
    };

    setupListener();

    return () => {
      getRaffleContract().then((contract) => {
        contract.removeAllListeners("RaffleEntered");
      });
    };
  }, [provider, loadRaffleData]);

  useEffect(() => {
    loadRaffleData();
  }, [loadRaffleData]);

  return { raffleData, loading, enterRaffle };
}
