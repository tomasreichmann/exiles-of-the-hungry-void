import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { AppRouter } from "./routes.js";
import "./styles.css";
import "@mdxeditor/editor/style.css";
import "@mighty-decks/components/styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode><AppRouter /></StrictMode>,
);
