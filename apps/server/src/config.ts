import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));

export const getAdventureRoot = (): string =>
  process.env.ADVENTURE_ROOT
    ? resolve(process.env.ADVENTURE_ROOT)
    : resolve(here, "../../../");

export const getPort = (): number => {
  const port = Number(process.env.PORT ?? "3017");
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("PORT must be a valid TCP port.");
  }
  return port;
};
