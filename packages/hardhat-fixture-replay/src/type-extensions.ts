import type {
  FixtureReplayConfig,
  FixtureReplayUserConfig,
} from "./types.js";

import "hardhat/types/config";
declare module "hardhat/types/config" {
  interface HardhatUserConfig {
    fixtureReplay?: FixtureReplayUserConfig;
  }

  interface HardhatConfig {
    fixtureReplay: FixtureReplayConfig;
  }
}
