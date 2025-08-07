import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { ethers } from "ethers";
import { RAFFLE_ADDRESS } from "../contracts/constants";
import { RaffleABI } from "../abi";

type RaffleContextType = {
  provider: ethers.BrowserProvider | null;
  signer: ethers.Signer | null;
  contract: ethers.Contract | null;
};

const RaffleContext = createContext<RaffleContextType>({
  provider: null,
  signer: null,
  contract: null,
});

export const RaffleProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [provider, setProvider] = useState<ethers.BrowserProvider | null>(null);
  const [signer, setSigner] = useState<ethers.Signer | null>(null);

  // Setup provider + signer when window.ethereum is available
  const setupProvider = useCallback(async () => {
    if (window.ethereum) {
      const browserProvider = new ethers.BrowserProvider(window.ethereum);
      const signer = await browserProvider.getSigner();
      setProvider(browserProvider);
      setSigner(signer);
    }
  }, []);

  useEffect(() => {
    setupProvider();

    // // Optional: handle account change or chain change
    // window.ethereum?.on("accountsChanged", () => setupProvider());
    // window.ethereum?.on("chainChanged", () => window.location.reload());

    // return () => {
    //   window.ethereum?.removeListener("accountsChanged", setupProvider);
    //   window.ethereum?.removeListener("chainChanged", () => window.location.reload());
    // };
  }, [setupProvider]);

  const contract = useMemo(() => {
    if (!signer) return null;
    return new ethers.Contract(RAFFLE_ADDRESS, RaffleABI, signer);
  }, [signer]);

  const value = useMemo(() => ({provider, signer, contract}), [provider, signer, contract]);

  return (
    <RaffleContext.Provider value={value}>{children}</RaffleContext.Provider>
  );
};

export const useRaffleContext = () => useContext(RaffleContext);
