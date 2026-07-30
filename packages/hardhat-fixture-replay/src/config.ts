import type { HardhatUserConfig } from "hardhat/config";
import type { HardhatConfig } from "hardhat/types/config";
import type { HardhatUserConfigValidationError } from "hardhat/types/hooks";

export async function validatePluginConfig(
  userConfig: HardhatUserConfig,
): Promise<HardhatUserConfigValidationError[]> {
  if (userConfig.fixtureReplay === undefined) {
    return [];
  }
  if (typeof userConfig.fixtureReplay !== "object") {
    return [
      { path: ["fixtureReplay"], message: "Expected an object." },
    ];
  }
  if (
    userConfig.fixtureReplay.outputPath !== undefined &&
    typeof userConfig.fixtureReplay.outputPath !== "string"
  ) {
    return [
      {
        path: ["fixtureReplay", "outputPath"],
        message: "Expected a string path.",
      },
    ];
  }
  return [];
}

export async function resolvePluginConfig(
  userConfig: HardhatUserConfig,
  partiallyResolvedConfig: HardhatConfig,
): Promise<HardhatConfig> {
  return {
    ...partiallyResolvedConfig,
    fixtureReplay: {
      outputPath:
        userConfig.fixtureReplay?.outputPath ?? "./out/fixture.json",
    },
  };
}
