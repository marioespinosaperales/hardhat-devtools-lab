import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

import type { HardhatRuntimeEnvironment } from "hardhat/types/hre";

import { bindPersistPath } from "../persist.js";
import { getSemanticEvents } from "../store.js";
import type { SemanticEventsExport } from "../types.js";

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
      : hre.config.semanticEvents.outputPath;
  const outputPath = path.resolve(
    hre.config.paths.root ?? process.cwd(),
    relative,
  );

  const payload: SemanticEventsExport = {
    schemaVersion: "1.0.0",
    generatedAt: new Date().toISOString(),
    events: [...(await getSemanticEvents())],
  };

  await mkdir(path.dirname(outputPath), { recursive: true });
  await writeFile(outputPath, `${JSON.stringify(payload, null, 2)}\n`, "utf8");

  console.log(
    `Exported ${payload.events.length} semantic event(s) → ${outputPath}`,
  );
}
