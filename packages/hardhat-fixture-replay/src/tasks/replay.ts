import { readFile } from "node:fs/promises";
import path from "node:path";

import type { HardhatRuntimeEnvironment } from "hardhat/types/hre";

import type { FixtureFile } from "../types.js";

interface ReplayTaskArguments {
  input: string;
}

export default async function (
  taskArguments: ReplayTaskArguments,
  hre: HardhatRuntimeEnvironment,
): Promise<void> {
  const inputPath = path.resolve(
    hre.config.paths.root ?? process.cwd(),
    taskArguments.input,
  );
  const raw = await readFile(inputPath, "utf8");
  const fixture = JSON.parse(raw) as FixtureFile;

  if (!Array.isArray(fixture.transactions)) {
    throw new Error(`Invalid fixture file: ${inputPath}`);
  }

  const { provider } = await hre.network.create();
  const results: string[] = [];

  for (const tx of fixture.transactions) {
    const result = await provider.request({
      method: tx.method,
      params: tx.params,
    });
    results.push(typeof result === "string" ? result : JSON.stringify(result));
  }

  console.log(
    `Replayed ${results.length} transaction(s) from ${inputPath}`,
  );
  for (const [i, hash] of results.entries()) {
    console.log(`  [${i}] ${hash}`);
  }
}
