import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import type { HardhatRuntimeEnvironment } from "hardhat/types/hre";

import { bindPersistPath } from "../persist.js";
import { getProfiles } from "../store.js";
import type { ProfilerExport } from "../types.js";

interface ExportTaskArguments {
  output: string;
}

function hexToBigInt(value: string): bigint {
  return BigInt(value);
}

export default async function (
  taskArguments: ExportTaskArguments,
  hre: HardhatRuntimeEnvironment,
): Promise<void> {
  bindPersistPath(hre);
  const relative =
    taskArguments.output !== ""
      ? taskArguments.output
      : hre.config.networkProfiler.outputPath;
  const outputPath = path.resolve(
    hre.config.paths.root ?? process.cwd(),
    relative,
  );

  const transactions = [...(await getProfiles())];
  const total = transactions.reduce(
    (sum, tx) => sum + hexToBigInt(tx.gasUsed),
    0n,
  );
  const avg =
    transactions.length === 0 ? 0n : total / BigInt(transactions.length);

  const payload: ProfilerExport = {
    schemaVersion: "1.0.0",
    generatedAt: new Date().toISOString(),
    summary: {
      txCount: transactions.length,
      totalGasUsed: total.toString(),
      avgGasUsed: avg.toString(),
    },
    transactions,
  };

  await mkdir(path.dirname(outputPath), { recursive: true });
  await writeFile(outputPath, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  console.log(
    `Exported profiler report (${payload.summary.txCount} tx) → ${outputPath}`,
  );
}
