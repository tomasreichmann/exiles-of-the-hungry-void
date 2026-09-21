import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

const apiUrl = process.env.EXILES_API_URL ?? "http://127.0.0.1:3017";
const roomsUrl = process.env.EXILES_ROOMS_URL ?? "http://127.0.0.1:8787";

export default defineConfig(({ mode, command }) => ({
  base: command === "serve" ? "/" : "/ui/",
  define: { __READ_ONLY__: mode === "cloudflare" },
  plugins: [react()],
  server: {
    host: "127.0.0.1",
    port: 5417,
    proxy: {
      "/api/rooms": {
        target: roomsUrl,
        changeOrigin: true,
        configure(proxy) {
          proxy.on("proxyReq", (outgoing, incoming) => {
            // Wrangler dev sets the Worker URL to its own origin. Translate only
            // requests verified as same-origin at this loopback Vite boundary.
            if (incoming.headers.origin === `http://${incoming.headers.host}`) outgoing.setHeader("Origin", new URL(roomsUrl).origin);
          });
        },
      },
      "/api": apiUrl,
      "/assets": apiUrl,
      "/mighty-decks": apiUrl,
    },
  },
}));
