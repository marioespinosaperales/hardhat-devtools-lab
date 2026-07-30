import type {
  NetworkProfilerConfig,
  NetworkProfilerUserConfig,
} from "./types.js";

import "hardhat/types/config";
declare module "hardhat/types/config" {
  interface HardhatUserConfig {
    networkProfiler?: NetworkProfilerUserConfig;
  }

  interface HardhatConfig {
    networkProfiler: NetworkProfilerConfig;
  }
}
