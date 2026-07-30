import type { HardhatUserConfig } from "hardhat/config";
import type { HardhatConfig } from "hardhat/types/config";
import type { HardhatUserConfigValidationError } from "hardhat/types/hooks";

import { setEnableCallTraces } from "./runtime.js";

export async function validatePluginConfig(
  userConfig: HardhatUserConfig,
): Promise<HardhatUserConfigValidationError[]> {
  if (userConfig.networkProfiler === undefined) {
    return [];
  }
  if (typeof userConfig.networkProfiler !== "object") {
    return [{ path: ["networkProfiler"], message: "Expected an object." }];
  }
  const errors: HardhatUserConfigValidationError[] = [];
  if (
    userConfig.networkProfiler.outputPath !== undefined &&
    typeof userConfig.networkProfiler.outputPath !== "string"
  ) {
    errors.push({
      path: ["networkProfiler", "outputPath"],
      message: "Expected a string path.",
    });
  }
  if (
    userConfig.networkProfiler.enableCallTraces !== undefined &&
    typeof userConfig.networkProfiler.enableCallTraces !== "boolean"
  ) {
    errors.push({
      path: ["networkProfiler", "enableCallTraces"],
      message: "Expected a boolean.",
    });
  }
  return errors;
}

export async function resolvePluginConfig(
  userConfig: HardhatUserConfig,
  partiallyResolvedConfig: HardhatConfig,
): Promise<HardhatConfig> {
  const enableCallTraces = userConfig.networkProfiler?.enableCallTraces ?? true;
  setEnableCallTraces(enableCallTraces);

  return {
    ...partiallyResolvedConfig,
    networkProfiler: {
      outputPath:
        userConfig.networkProfiler?.outputPath ?? "./out/profiler.json",
      enableCallTraces,
    },
  };
}
