import { rmSync } from "node:fs";

export default async (): Promise<void> => {
  if (process.env.CARD_LAYOUT_ROOT) rmSync(process.env.CARD_LAYOUT_ROOT, { recursive: true, force: true });
};
