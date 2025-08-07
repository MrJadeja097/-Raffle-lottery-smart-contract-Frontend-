import { useEffect, useRef, useState } from "react";
import { useRaffle } from "../hooks";

export const RaffleCard = () => {
  const { raffleData, loading, enterRaffle } = useRaffle();

  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [msg, setmsg] = useState<string>("⏳ Waiting for next round ...");
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const syncTimer = async () => {
    try {
      if (!raffleData?.lastTimeStamp) return;

      const lastTimestamp = Number(raffleData.lastTimeStamp);
      const now = Math.floor(Date.now() / 1000);
      const elapsed = now - Number(lastTimestamp);
      const remaining = Number(raffleData.interval) - elapsed;

      if (remaining > 0) {
        setTimeLeft(remaining);
        setIsRunning(true);
      } else {
        setTimeLeft(0);
        setIsRunning(false);
      }
    } catch (err) {
      console.error("Failed to sync timer", err);
    }
  };

  useEffect(() => {
    syncTimer();

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [raffleData]);

  useEffect(() => {
    if (!isRunning) return;

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          setIsRunning(false);
          handleTimerExpire();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning]);

  const handleEnterRaffle = async () => {
    try {
      const txPromise = enterRaffle();

      await txPromise;

      syncTimer();
      setmsg(`Winner will be announced in : ${formatTime(timeLeft)}`);
    } catch (err) {
      console.error("Enter raffle failed", err);
    }
  };

  const handleTimerExpire = () => {
    setmsg(`Waiting for announcing winner ...`);
    console.log("⏰ Timer ended!");
  };

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  if (loading || !raffleData) {
    return (
      <div className="bg-white p-6 shadow-xl rounded-xl text-center">
        <h2 className="text-xl font-bold mb-4">🎟️ Raffle Lottery</h2>
        <p className="text-gray-500">Loading raffle data...</p>
      </div>
    );
  }

  return (
    <div className="bg-white p-6 shadow-xl rounded-xl text-center">
      <h2 className="text-xl font-bold mb-4">🎟️ Raffle Lottery</h2>
      <p>Entrance Fee: {raffleData?.entranceFee} ETH</p>
      <p>Total Players: {raffleData?.totalPlayers}</p>
      <p>Last Winner: {raffleData?.recentWinner}</p>

      {isRunning && raffleData?.totalPlayers != 0 ? (
        <p className="mt-4 text-green-600 text-lg">
          Winner will be announced in : {formatTime(timeLeft)}
        </p>
      ) : (
        <p className="mt-4 text-red-500 text-lg">⏳ Waiting for next round</p>
      )}

      <button
        onClick={handleEnterRaffle}
        className="mt-4 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
      >
        Enter Raffle
      </button>
    </div>
  );
};
