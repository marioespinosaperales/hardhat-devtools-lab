import { emptyTask, task } from "hardhat/config";
import { ArgumentType } from "hardhat/types/arguments";
import type { HardhatPlugin } from "hardhat/types/plugins";

import "./type-extensions.js";

const plugin: HardhatPlugin = {
  id: "hardhat-fixture-replay",
  hookHandlers: {
    config: () => import("./hooks/config.js"),
    network: () => import("./hooks/network.js"),
  },
  tasks: [
    emptyTask("fixture-replay", "Fixture recording and replay").build(),
    task(
      ["fixture-replay", "export"],
      "Export recorded transaction sequence as JSON",
    )
      .addOption({
        name: "output",
        description: "Output JSON path",
        type: ArgumentType.STRING,
        defaultValue: "",
      })
      .setAction(() => import("./tasks/export.js"))
      .build(),
    task(
      ["fixture-replay", "replay"],
      "Replay a fixture file on a fresh network connection",
    )
      .addOption({
        name: "input",
        description: "Input fixture JSON path",
        type: ArgumentType.STRING,
        defaultValue: "./out/fixture.json",
      })
      .setAction(() => import("./tasks/replay.js"))
      .build(),
  ],
};

export default plugin;

export { clearRecordedTxs, getRecordedTxs } from "./store.js";
export type { FixtureFile, RecordedTx } from "./types.js";
