import { emptyTask, task } from "hardhat/config";
import { ArgumentType } from "hardhat/types/arguments";
import type { HardhatPlugin } from "hardhat/types/plugins";

import "./type-extensions.js";

const plugin: HardhatPlugin = {
  id: "hardhat-semantic-events",
  hookHandlers: {
    config: () => import("./hooks/config.js"),
    network: () => import("./hooks/network.js"),
  },
  tasks: [
    emptyTask("semantic-events", "Semantic events plugin tasks").build(),
    task(["semantic-events", "export"], "Export captured decoded logs as canonical JSON grain")
      .addOption({
        name: "output",
        description:
          "Output JSON path (overrides config.semanticEvents.outputPath)",
        type: ArgumentType.STRING,
        defaultValue: "",
      })
      .setAction(() => import("./tasks/export.js"))
      .build(),
  ],
};

export default plugin;

export { clearSemanticEvents, getSemanticEvents } from "./store.js";
export type {
  SemanticEventGrain,
  SemanticEventsExport,
  SemanticEventsConfig,
  SemanticEventsUserConfig,
} from "./types.js";
