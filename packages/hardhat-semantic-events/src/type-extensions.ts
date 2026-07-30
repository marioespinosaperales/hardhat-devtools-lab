import type {
  SemanticEventsConfig,
  SemanticEventsUserConfig,
} from "./types.js";

import "hardhat/types/config";
declare module "hardhat/types/config" {
  interface HardhatUserConfig {
    semanticEvents?: SemanticEventsUserConfig;
  }

  interface HardhatConfig {
    semanticEvents: SemanticEventsConfig;
  }
}
