import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { summarizeTrace } from "../src/trace.js";

describe("summarizeTrace", () => {
  it("summarizes a call tree", () => {
    const summary = summarizeTrace({
      type: "CALL",
      calls: [
        { type: "STATICCALL", calls: [] },
        { type: "CALL", calls: [{ type: "DELEGATECALL", calls: [] }] },
      ],
    });

    assert.notEqual(summary, null);
    assert.equal(summary?.type, "CALL");
    assert.equal(summary?.calls, 3);
    assert.equal(summary?.depth, 3);
  });

  it("summarizes geth-style structLogs", () => {
    const summary = summarizeTrace({
      structLogs: [
        { depth: 1, op: "PUSH1" },
        { depth: 1, op: "CALL" },
        { depth: 2, op: "RETURN" },
      ],
    });

    assert.equal(summary?.type, "structLogs");
    assert.equal(summary?.calls, 1);
    assert.equal(summary?.depth, 2);
  });
});
