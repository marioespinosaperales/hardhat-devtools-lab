# hardhat-network-profiler

Hardhat 3 plugin that accumulates **gasUsed** per transaction and a shallow **call-trace summary** (via `debug_traceTransaction` when available), then exports a JSON report.

## Config

```ts
import networkProfiler from "hardhat-network-profiler";

export default defineConfig({
  plugins: [networkProfiler],
  networkProfiler: {
    outputPath: "./out/profiler.json",
    enableCallTraces: true,
  },
});
```

## Task

```bash
pnpm hardhat network-profiler export
pnpm hardhat network-profiler export --output ./out/run-profile.json
```

## Report shape

```json
{
  "schemaVersion": "1.0.0",
  "generatedAt": "…",
  "summary": {
    "txCount": 2,
    "totalGasUsed": "210000",
    "avgGasUsed": "105000"
  },
  "transactions": [
    {
      "txHash": "0x…",
      "gasUsed": "21000",
      "status": "0x1",
      "callTraceSummary": { "type": "CALL", "calls": 0, "depth": 1 }
    }
  ]
}
```
