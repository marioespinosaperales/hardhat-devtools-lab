import { emptyTask, task } from "hardhat/config";
import { ArgumentType } from "hardhat/types/arguments";
import type { HardhatPlugin } from "hardhat/types/plugins";

import "./type-extensions.js";

const plugin: HardhatPlugin = {
  id: "hardhat-network-profiler",
  hookHandlers: {
    config: () => import("./hooks/config.js"),
    network: () => import("./hooks/network.js"),
  },
  tasks: [
    emptyTask("network-profiler", "Network gas / call-trace profiler").build(),
    task(
      ["network-profiler", "export"],
      "Export accumulated gas and call-trace summary JSON",
    )
      .addOption({
        name: "output",
        description: "Output JSON path",
        type: ArgumentType.STRING,
        defaultValue: "",
      })
      .setAction(() => import("./tasks/export.js"))
      .build(),
  ],
};

export default plugin;

export { clearProfiles, getProfiles } from "./store.js";
export { summarizeTrace } from "./trace.js";
export type { ProfilerExport, TxProfile } from "./types.js";
