import assert from "node:assert/strict";
import { readFile, rm } from "node:fs/promises";
import path from "node:path";
import { describe, it } from "node:test";

import { createHardhatRuntimeEnvironment } from "hardhat/hre";

import fixtureReplay, {
  clearRecordedTxs,
  getRecordedTxs,
} from "hardhat-fixture-replay";
import networkProfiler, {
  clearProfiles,
  getProfiles,
} from "hardhat-network-profiler";
import semanticEvents, {
  clearSemanticEvents,
  getSemanticEvents,
} from "hardhat-semantic-events";

describe("demo-contracts plugin integration", () => {
  it("captures events, fixtures, and gas profiles from a value transfer", async () => {
    const hre = await createHardhatRuntimeEnvironment({
      plugins: [semanticEvents, fixtureReplay, networkProfiler],
      semanticEvents: {
        abis: ["event Increment(uint256 by)"],
        outputPath: "./out/semantic-events.json",
      },
      fixtureReplay: { outputPath: "./out/fixture.json" },
      networkProfiler: {
        outputPath: "./out/profiler.json",
        enableCallTraces: false,
      },
    });

    await clearSemanticEvents();
    await clearRecordedTxs();
    await clearProfiles();

    const { provider } = await hre.network.create();
    const accounts = (await provider.request({
      method: "eth_accounts",
    })) as string[];

    const txHash = (await provider.request({
      method: "eth_sendTransaction",
      params: [
        {
          from: accounts[0],
          to: accounts[1],
          value: "0x1",
        },
      ],
    })) as string;

    await provider.request({
      method: "eth_getTransactionReceipt",
      params: [txHash],
    });

    assert.ok((await getRecordedTxs()).length >= 1, "fixture should record send");
    assert.ok((await getProfiles()).length >= 1, "profiler should record gas");

    const outDir = path.resolve(hre.config.paths.root ?? process.cwd(), "out");
    await rm(outDir, { recursive: true, force: true });

    await hre.tasks.getTask(["semantic-events", "export"]).run({ output: "" });
    await hre.tasks.getTask(["fixture-replay", "export"]).run({ output: "" });
    await hre.tasks.getTask(["network-profiler", "export"]).run({ output: "" });

    const fixture = JSON.parse(
      await readFile(path.join(outDir, "fixture.json"), "utf8"),
    ) as { transactions: unknown[] };
    const profiler = JSON.parse(
      await readFile(path.join(outDir, "profiler.json"), "utf8"),
    ) as { summary: { txCount: number } };

    assert.ok(fixture.transactions.length >= 1);
    assert.ok(profiler.summary.txCount >= 1);
    assert.ok(Array.isArray(await getSemanticEvents()));
  });
});
