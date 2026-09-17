import { buildApp } from "./app.js";
import { getAdventureRoot, getPort } from "./config.js";

const app = await buildApp({ adventureRoot: getAdventureRoot() });
await app.listen({ host: "127.0.0.1", port: getPort() });
