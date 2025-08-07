import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";
import { ToastContainer } from "react-toastify";
import { RaffleProvider } from "./contex/RaffleContract.tsx";

createRoot(document.getElementById("root")!).render(
  <>
    {/* <StrictMode> */}
      <RaffleProvider>
      <App />
      <ToastContainer position="top-center" autoClose={3000} hideProgressBar={true} closeButton={false} theme={"dark"} closeOnClick />
      </RaffleProvider>
    {/* </StrictMode> */}
  </>
);
