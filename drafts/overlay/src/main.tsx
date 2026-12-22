import { createRoot } from "react-dom/client";
import AustraliaGame from "australia-game";

const root = document.getElementById("root");
if (!root) {
  throw new Error("Missing #root");
}

createRoot(root).render(<AustraliaGame />);
