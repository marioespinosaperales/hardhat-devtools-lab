import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { describe, it } from "node:test";

import {
  clearRecordedTxs,
  getRecordedTxs,
  pushRecordedTx,
  setPersistPath,
} from "../src/store.js";

describe("fixture store", () => {
  it("records txs with monotonic indices", async () => {
    const dir = await mkdtemp(path.join(os.tmpdir(), "fixture-store-"));
    setPersistPath(path.join(dir, "fixture-txs.json"));
    await clearRecordedTxs();
    await pushRecordedTx({
      method: "eth_sendTransaction",
      params: [{ from: "0x1", to: "0x2", value: "0x0" }],
      resultTxHash: "0xaaa",
      recordedAt: "2026-01-01T00:00:00.000Z",
    });
    await pushRecordedTx({
      method: "eth_sendRawTransaction",
      params: ["0xdead"],
      resultTxHash: "0xbbb",
      recordedAt: "2026-01-01T00:00:01.000Z",
    });

    const txs = await getRecordedTxs();
    assert.equal(txs.length, 2);
    assert.equal(txs[0]?.index, 0);
    assert.equal(txs[1]?.index, 1);
    assert.equal(txs[1]?.method, "eth_sendRawTransaction");
    await rm(dir, { recursive: true, force: true });
  });
});
