import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import type { HardhatRuntimeEnvironment } from "hardhat/types/hre";

import { bindPersistPath } from "../persist.js";
import { getRecordedTxs } from "../store.js";
import type { FixtureFile } from "../types.js";

interface ExportTaskArguments {
  output: string;
}

export default async function (
  taskArguments: ExportTaskArguments,
  hre: HardhatRuntimeEnvironment,
): Promise<void> {
  bindPersistPath(hre);
  const relative =
    taskArguments.output !== ""
      ? taskArguments.output
      : hre.config.fixtureReplay.outputPath;
  const outputPath = path.resolve(
    hre.config.paths.root ?? process.cwd(),
    relative,
  );

  const payload: FixtureFile = {
    schemaVersion: "1.0.0",
    generatedAt: new Date().toISOString(),
    transactions: [...(await getRecordedTxs())],
  };

  await mkdir(path.dirname(outputPath), { recursive: true });
  await writeFile(outputPath, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
  console.log(
    `Exported ${payload.transactions.length} recorded tx(s) → ${outputPath}`,
  );
}
