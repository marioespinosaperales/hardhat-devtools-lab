import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { Interface, id, zeroPadValue } from "ethers";

import { decodeReceiptLogs } from "../src/decode.js";

describe("decodeReceiptLogs", () => {
  it("decodes Increment events into the canonical grain", () => {
    const abi = ["event Increment(uint256 by)"];
    const iface = new Interface(abi);
    const data = iface.encodeEventLog("Increment", [3n]);

    const grains = decodeReceiptLogs(
      {
        transactionHash: "0xabc",
        blockNumber: "0x1",
        logs: [
          {
            address: "0x1234567890123456789012345678901234567890",
            topics: data.topics as string[],
            data: data.data,
            logIndex: "0x0",
            transactionHash: "0xabc",
            blockNumber: "0x1",
          },
        ],
      },
      abi,
    );

    assert.equal(grains.length, 1);
    assert.equal(grains[0]?.decoded, true);
    assert.equal(grains[0]?.eventName, "Increment");
    assert.equal(grains[0]?.args?.by, "3");
    assert.equal(grains[0]?.txHash, "0xabc");
  });

  it("keeps undecoded logs when topic is unknown", () => {
    const grains = decodeReceiptLogs(
      {
        transactionHash: "0xdef",
        blockNumber: "0x2",
        logs: [
          {
            address: "0x1234567890123456789012345678901234567890",
            topics: [id("UnknownEvent(uint256)"), zeroPadValue("0x01", 32)],
            data: "0x",
            logIndex: 0,
          },
        ],
      },
      ["event Increment(uint256 by)"],
    );

    assert.equal(grains[0]?.decoded, false);
    assert.equal(grains[0]?.eventName, null);
  });
});
