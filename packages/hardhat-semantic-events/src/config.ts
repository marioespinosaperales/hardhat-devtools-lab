import type { HardhatUserConfig } from "hardhat/config";
import type { HardhatConfig } from "hardhat/types/config";
import type { HardhatUserConfigValidationError } from "hardhat/types/hooks";

import { setRuntimeAbis } from "./runtime.js";

export async function validatePluginConfig(
  userConfig: HardhatUserConfig,
): Promise<HardhatUserConfigValidationError[]> {
  if (userConfig.semanticEvents === undefined) {
    return [];
  }

  if (typeof userConfig.semanticEvents !== "object") {
    return [
      {
        path: ["semanticEvents"],
        message: "Expected an object.",
      },
    ];
  }

  const errors: HardhatUserConfigValidationError[] = [];
  const { abis, outputPath } = userConfig.semanticEvents;

  if (abis !== undefined) {
    if (!Array.isArray(abis) || abis.some((a) => typeof a !== "string")) {
      errors.push({
        path: ["semanticEvents", "abis"],
        message: "Expected an array of ABI fragment strings.",
      });
    }
  }

  if (outputPath !== undefined && typeof outputPath !== "string") {
    errors.push({
      path: ["semanticEvents", "outputPath"],
      message: "Expected a string path.",
    });
  }

  return errors;
}

export async function resolvePluginConfig(
  userConfig: HardhatUserConfig,
  partiallyResolvedConfig: HardhatConfig,
): Promise<HardhatConfig> {
  const abis = userConfig.semanticEvents?.abis ?? [];
  setRuntimeAbis(abis);

  return {
    ...partiallyResolvedConfig,
    semanticEvents: {
      abis,
      outputPath:
        userConfig.semanticEvents?.outputPath ?? "./out/semantic-events.json",
    },
  };
}
