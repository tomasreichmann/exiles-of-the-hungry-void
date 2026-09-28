import { roomIdSchema } from "@exiles/spec";
import { handleRooms } from "./rooms.js";
import { json } from "./http.js";

export default {
  async fetch(request, env): Promise<Response> {
    const url = new URL(request.url);
    if (url.pathname === "/api/rooms" || url.pathname.startsWith("/api/rooms/")) return handleRooms(request, env);
    if (/^\/(?:ui\/)?documents\/[^/]+\/?$/.test(url.pathname)) {
      if (!["GET", "HEAD"].includes(request.method)) return json({ error: { code: "method_not_allowed", message: "Unsupported method." } }, 405, { Allow: "GET, HEAD" });
      return env.ASSETS.fetch(new Request(new URL("/", url.origin), { method: request.method }));
    }
    const path = url.pathname.replace(/^\/ui(?=\/player-table(?:\/|$))/, "");
    const match = /^\/player-table\/rooms\/([^/]+)\/?$/.exec(path);
    const table = ["/player-table", "/player-table/"].includes(path) || (match && roomIdSchema.safeParse(match[1]).success);
    if (table) {
      if (!["GET", "HEAD"].includes(request.method)) return json({ error: { code: "method_not_allowed", message: "Unsupported method." } }, 405, { Allow: "GET, HEAD" });
      return env.ASSETS.fetch(new Request(new URL("/", url.origin), { method: request.method }));
    }
    return env.ASSETS.fetch(request);
  },
} satisfies ExportedHandler<Env>;
