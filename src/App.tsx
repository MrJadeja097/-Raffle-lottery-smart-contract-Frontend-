import { RaffleCard, WalletStatus } from "./components";
import { useRaffleGlobalEvents } from "./events";

const App = () => {
    useRaffleGlobalEvents();
  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="flex justify-end mb-4">
        <WalletStatus />
      </div>
      <div className="flex justify-center">
        <RaffleCard />
      </div>
    </div>
  );
};

export default App;
