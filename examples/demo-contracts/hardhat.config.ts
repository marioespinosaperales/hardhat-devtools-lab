import { defineConfig } from "hardhat/config";
import fixtureReplay from "hardhat-fixture-replay";
import networkProfiler from "hardhat-network-profiler";
import semanticEvents from "hardhat-semantic-events";

export default defineConfig({
  plugins: [semanticEvents, fixtureReplay, networkProfiler],
  solidity: "0.8.28",
  semanticEvents: {
    abis: [
      "event Increment(uint256 by)",
      "event Transfer(address indexed from, address indexed to, uint256 value)",
    ],
    outputPath: "./out/semantic-events.json",
  },
  fixtureReplay: {
    outputPath: "./out/fixture.json",
  },
  networkProfiler: {
    outputPath: "./out/profiler.json",
    enableCallTraces: true,
  },
});
