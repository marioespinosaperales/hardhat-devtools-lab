import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import type { SemanticEventGrain } from "./types.js";

const memory: SemanticEventGrain[] = [];
let persistPath: string | null = null;
let loaded = false;

export function setPersistPath(filePath: string | null): void {
  persistPath = filePath;
  loaded = false;
}

function defaultPersistPath(): string {
  return path.resolve(process.cwd(), ".hardhat-devtools", "semantic-events.json");
}

async function ensureLoaded(): Promise<void> {
  if (loaded) {
    return;
  }
  loaded = true;
  const file = persistPath ?? defaultPersistPath();
  try {
    const raw = await readFile(file, "utf8");
    const parsed = JSON.parse(raw) as SemanticEventGrain[];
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

export async function clearSemanticEvents(): Promise<void> {
  memory.length = 0;
  loaded = true;
  await flush();
}

export async function pushSemanticEvents(
  batch: SemanticEventGrain[],
): Promise<void> {
  await ensureLoaded();
  for (const event of batch) {
    const exists = memory.some(
      (e) => e.txHash === event.txHash && e.logIndex === event.logIndex,
    );
    if (!exists) {
      memory.push(event);
    }
  }
  await flush();
}

export async function getSemanticEvents(): Promise<
  readonly SemanticEventGrain[]
> {
  await ensureLoaded();
  return memory;
}
