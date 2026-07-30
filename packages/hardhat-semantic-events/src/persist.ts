import path from "node:path";

import type { HookContext } from "hardhat/types/hooks";

import { setPersistPath } from "./store.js";

export function bindPersistPath(context: HookContext): void {
  const root = context.config.paths.root ?? process.cwd();
  setPersistPath(
    path.join(root, ".hardhat-devtools", "semantic-events.json"),
  );
}
