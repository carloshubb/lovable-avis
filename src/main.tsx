import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { initAdminListener } from "./lib/adminUtils";

initAdminListener();

createRoot(document.getElementById("root")!).render(<App />);
