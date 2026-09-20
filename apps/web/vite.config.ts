import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const apiUrl = process.env.EXILES_API_URL ?? "http://127.0.0.1:3017";

export default defineConfig(({ mode }) => ({
  base: "/ui/",
  define: { __READ_ONLY__: mode === "cloudflare" },
  plugins: [react()],
  server: {
    host: "127.0.0.1",
    port: 5417,
    proxy: {
      "/api": apiUrl,
      "/assets": apiUrl,
      "/mighty-decks": apiUrl,
    },
  },
}));
