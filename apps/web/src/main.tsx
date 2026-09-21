import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { PlayerTableRoutes } from "./playerTable/PlayerTableRoutes.js";
import "./styles.css";
import "@mdxeditor/editor/style.css";
import "@mighty-decks/components/styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode><PlayerTableRoutes /></StrictMode>,
);
