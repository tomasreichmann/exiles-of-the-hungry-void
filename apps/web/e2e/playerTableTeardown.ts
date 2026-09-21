import { readFileSync, realpathSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { basename, dirname, join } from "node:path";
export default async function teardown() {
  const path = process.env.PLAYER_TABLE_E2E_ROOT;
  if (!path) return;
  const target = realpathSync(path);
  if (dirname(target).toLowerCase() !== realpathSync(tmpdir()).toLowerCase() || !basename(target).startsWith("exiles-player-table-e2e-")) throw new Error("Refusing to remove a non-test workspace");
  const pid = Number(readFileSync(join(target, "worker.pid"), "utf8"));
  if (!Number.isSafeInteger(pid) || pid < 1) throw new Error("Invalid test Worker PID");
  if (process.platform === "win32") spawnSync("taskkill", ["/PID", String(pid), "/T", "/F"], { windowsHide: true });
  else { try { process.kill(pid, "SIGTERM"); } catch {} }
  await new Promise(resolve => setTimeout(resolve, 500));
  rmSync(target, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
}
