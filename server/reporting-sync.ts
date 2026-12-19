import { execFile } from "node:child_process";
import { existsSync, statSync, watchFile, unwatchFile } from "node:fs";
import { resolve } from "node:path";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);
const root = resolve(process.cwd());
const workbookPath = resolve(process.env.REPORTING_MASTER_PATH ?? resolve(root, "data/REPORTING_MASTER.xlsx"));
const snapshotPath = resolve(process.env.REPORTING_SNAPSHOT_PATH ?? resolve(root, "data/reporting-master.json"));
const importerPath = resolve(root, "scripts/import_reporting_master.py");
const seedScriptPath = resolve(root, "scripts/seed-reporting.ts");
const debounceMs = Number(process.env.REPORTING_SYNC_DEBOUNCE_MS ?? 2500);

let running = false;
let pending = false;
let timer: NodeJS.Timeout | undefined;
let lastObservedMtime = 0;

async function runSync(reason: string) {
  if (running) {
    pending = true;
    return;
  }
  running = true;
  try {
    console.log(`[reporting-sync] Starting ${reason} refresh from ${workbookPath}`);
    await execFileAsync("python3", [importerPath, workbookPath, snapshotPath], {
      cwd: root,
      maxBuffer: 10 * 1024 * 1024,
    });
    await execFileAsync("pnpm", ["exec", "tsx", seedScriptPath, snapshotPath], {
      cwd: root,
      maxBuffer: 10 * 1024 * 1024,
    });
    lastObservedMtime = statSync(workbookPath).mtimeMs;
    console.log("[reporting-sync] Refresh complete; dashboard and reports now use the latest workbook data");
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`[reporting-sync] Refresh failed: ${message}`);
  } finally {
    running = false;
    if (pending) {
      pending = false;
      scheduleSync("queued workbook change");
    }
  }
}

function scheduleSync(reason: string) {
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => {
    timer = undefined;
    void runSync(reason);
  }, debounceMs);
}

export function startReportingSync() {
  if (process.env.REPORTING_MASTER_AUTO_SYNC === "false") {
    console.log("[reporting-sync] Disabled by REPORTING_MASTER_AUTO_SYNC=false");
    return () => undefined;
  }
  if (!existsSync(workbookPath)) {
    console.warn(`[reporting-sync] Workbook not found; watcher not started: ${workbookPath}`);
    return () => undefined;
  }

  lastObservedMtime = statSync(workbookPath).mtimeMs;
  console.log(`[reporting-sync] Watching ${workbookPath} for saved changes`);
  watchFile(workbookPath, { interval: 2000 }, (current, previous) => {
    if (current.mtimeMs !== previous.mtimeMs && current.mtimeMs !== lastObservedMtime) {
      lastObservedMtime = current.mtimeMs;
      scheduleSync("saved workbook change");
    }
  });

  return () => {
    if (timer) clearTimeout(timer);
    unwatchFile(workbookPath);
    console.log("[reporting-sync] Watcher stopped");
  };
}
