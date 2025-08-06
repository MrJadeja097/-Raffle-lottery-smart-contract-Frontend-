import React from "react";
import { useWallet } from "../hooks/useWallet";

export const WalletStatus: React.FC = () => {
  const { account, chainId, isConnected, connectWallet } = useWallet();

  if (!isConnected) {
    return (
      <button
        onClick={connectWallet}
        className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded"
      >
        Connect Wallet
      </button>
    );
  }

  return (
    <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-2 rounded flex flex-col gap-1">
      <p className="text-sm font-medium">🟢 Connected</p>
      <p className="text-xs">Address: {account?.slice(0, 6)}...{account?.slice(-4)}</p>
      <p className="text-xs">Chain ID: {chainId}</p>
    </div>
  );
};
