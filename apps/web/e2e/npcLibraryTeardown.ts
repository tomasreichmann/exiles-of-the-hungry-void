import { rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, resolve } from "node:path";

export default async (): Promise<void> => {
  const root = process.env.NPC_LIBRARY_E2E_ROOT;
  if (!root) return;
  const resolved = resolve(root);
  if (dirname(resolved) !== resolve(tmpdir()) || !basename(resolved).startsWith("exiles-npc-library-")) {
    throw new Error("Refusing to remove a non-fixture workspace");
  }
  rmSync(resolved, { recursive: true, force: true });
};
