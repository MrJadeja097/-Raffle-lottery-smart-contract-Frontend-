// hooks/useSyncedCountdownTimer.ts
import { useEffect, useState } from "react";
import { Contract } from "ethers";

interface Props {
  raffleContract: Contract;
  interval: number; // in seconds
}

export function useSyncedCountdownTimer({ raffleContract, interval }: Props) {
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [isRunning, setIsRunning] = useState<boolean>(false);

  useEffect(() => {
    let intervalId: NodeJS.Timeout;

    async function syncTimer() {
      try {
        const lastTimestamp: bigint = await raffleContract.getLastTimestamp();
        const now = Math.floor(Date.now() / 1000);
        const elapsed = now - Number(lastTimestamp);
        const remaining = interval - elapsed;

        if (remaining > 0) {
          setTimeLeft(remaining);
          setIsRunning(true);

          intervalId = setInterval(() => {
            setTimeLeft((prev) => {
              if (prev <= 1) {
                clearInterval(intervalId);
                setIsRunning(false);
                return 0;
              }
              return prev - 1;
            });
          }, 1000);
        } else {
          setTimeLeft(0);
          setIsRunning(false);
        }
      } catch (error) {
        console.error("Error syncing countdown timer:", error);
      }
    }

    syncTimer();

    return () => {
      clearInterval(intervalId);
    };
  }, [raffleContract, interval]);

  return {
    timeLeft,
    isRunning,
  };
}
