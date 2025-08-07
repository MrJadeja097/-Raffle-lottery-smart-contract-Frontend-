import type { Eip1193Provider } from "ethers";
import { useEffect, useState, useCallback } from "react";
import { useRaffleContext } from "../contex";

declare global {
  interface Window {
    ethereum?: Eip1193Provider & {
      on?: (event: string, callback: (...args: any[]) => void) => void;
      removeListener?: (
        event: string,
        callback: (...args: any[]) => void
      ) => void;
    };
  }
}

export function useWallet() {
  const [account, setAccount] = useState<string>();
  const [chainId, setChainId] = useState<string>();
  const [isConnected, setIsConnected] = useState(false);
  const { provider } = useRaffleContext();

  const connectWallet = useCallback(async () => {
    if (!provider) return;
    if (!window.ethereum) {
      alert("MetaMask not found. Please install it.");
      return;
    }
    const accounts: string[] = await window.ethereum.request({
      method: "eth_requestAccounts",
    });

    if (accounts.length > 0) {
      setAccount(accounts[0]);
      setIsConnected(true);
    }

    const network = await provider.getNetwork();
    setChainId(network.chainId.toString());
  }, [provider]);

  useEffect(() => {
    if (!window.ethereum) return;
    if (!provider) return;

    const init = async () => {
      const accounts = await provider.listAccounts();
      if (accounts.length > 0) {
        setAccount(accounts[0].address);
        setIsConnected(true);
      }

      const network = await provider.getNetwork();
      setChainId(network.chainId.toString());
    };

    init();

    window.ethereum?.on?.("accountsChanged", (accounts: string[]) => {
      setAccount(accounts[0] ?? undefined);
      setIsConnected(accounts.length > 0);
    });

    window.ethereum?.on?.("chainChanged", () => {
      window.location.reload();
    });

    return () => {
      window.ethereum?.removeListener?.("accountsChanged", () => {});
      window.ethereum?.removeListener?.("chainChanged", () => {});
    };
  }, []);

  return { account, chainId, isConnected, connectWallet };
}
