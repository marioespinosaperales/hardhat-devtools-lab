# hardhat-semantic-events

Hardhat 3 plugin that captures transaction receipts during network use, decodes logs with configured ABIs, and exports a **canonical semantic-events grain** (JSON).

## Install

```bash
pnpm add -D hardhat-semantic-events
```

## Config

```ts
import { defineConfig } from "hardhat/config";
import semanticEvents from "hardhat-semantic-events";

export default defineConfig({
  plugins: [semanticEvents],
  semanticEvents: {
    // Optional human-readable ABI fragments (ethers format)
    abis: [
      "event Increment(uint256 by)",
      "event Transfer(address indexed from, address indexed to, uint256 value)",
    ],
    outputPath: "./out/semantic-events.json",
  },
});
```

## Usage

Run tests or scripts that send txs, then:

```bash
pnpm hardhat semantic-events export
# or
pnpm hardhat semantic-events export --output ./custom.json
```

## Grain shape

```json
{
  "schemaVersion": "1.0.0",
  "generatedAt": "2026-07-30T00:00:00.000Z",
  "events": [
    {
      "txHash": "0x…",
      "logIndex": 0,
      "address": "0x…",
      "blockNumber": "0x1",
      "eventName": "Increment",
      "args": { "by": "1" },
      "topics": ["0x…"],
      "data": "0x…",
      "decoded": true
    }
  ]
}
```

Undecoded logs are still emitted with `decoded: false` and `eventName: null`.
