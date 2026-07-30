import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import type { TxProfile } from "./types.js";

const memory: TxProfile[] = [];
let persistPath: string | null = null;
let loaded = false;

export function setPersistPath(filePath: string | null): void {
  persistPath = filePath;
  loaded = false;
}

function defaultPersistPath(): string {
  return path.resolve(process.cwd(), ".hardhat-devtools", "profiler.json");
}

async function ensureLoaded(): Promise<void> {
  if (loaded) {
    return;
  }
  loaded = true;
  const file = persistPath ?? defaultPersistPath();
  try {
    const raw = await readFile(file, "utf8");
    const parsed = JSON.parse(raw) as TxProfile[];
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

export async function clearProfiles(): Promise<void> {
  memory.length = 0;
  loaded = true;
  await flush();
}

export async function pushProfile(profile: TxProfile): Promise<void> {
  await ensureLoaded();
  if (memory.some((p) => p.txHash === profile.txHash)) {
    return;
  }
  memory.push(profile);
  await flush();
}

export async function getProfiles(): Promise<readonly TxProfile[]> {
  await ensureLoaded();
  return memory;
}
