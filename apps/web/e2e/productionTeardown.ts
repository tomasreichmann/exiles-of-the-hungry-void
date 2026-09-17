import { rmSync } from "node:fs";

export default async (): Promise<void> => {
  if (process.env.PRODUCTION_E2E_ROOT) {
    rmSync(process.env.PRODUCTION_E2E_ROOT, { recursive: true, force: true });
  }
};
