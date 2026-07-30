import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import type { RecordedTx } from "./types.js";

const memory: RecordedTx[] = [];
let persistPath: string | null = null;
let loaded = false;

export function setPersistPath(filePath: string | null): void {
  persistPath = filePath;
  loaded = false;
}

function defaultPersistPath(): string {
  return path.resolve(process.cwd(), ".hardhat-devtools", "fixture-txs.json");
}

async function ensureLoaded(): Promise<void> {
  if (loaded) {
    return;
  }
  loaded = true;
  const file = persistPath ?? defaultPersistPath();
  try {
    const raw = await readFile(file, "utf8");
    const parsed = JSON.parse(raw) as RecordedTx[];
    if (Array.isArray(parsed)) {
      memory.length = 0;
      memory.push(...parsed);
    }
  } catch {
    // missing file is fine
  }
}

async function flush(): Promise<void> {
  const file = persistPath ?? defaultPersistPath();
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, `${JSON.stringify(memory, null, 2)}\n`, "utf8");
}

export async function clearRecordedTxs(): Promise<void> {
  memory.length = 0;
  loaded = true;
  await flush();
}

export async function pushRecordedTx(
  tx: Omit<RecordedTx, "index">,
): Promise<void> {
  await ensureLoaded();
  memory.push({ ...tx, index: memory.length });
  await flush();
}

export async function getRecordedTxs(): Promise<readonly RecordedTx[]> {
  await ensureLoaded();
  return memory;
}
