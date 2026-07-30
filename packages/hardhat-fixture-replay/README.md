# hardhat-fixture-replay

Hardhat 3 plugin for **deterministic fixture capture**: record the sequence of `eth_sendTransaction` / `eth_sendRawTransaction` calls from a test run, export them as JSON, and replay on a fresh simulated network.

## Why

When a Hardhat test flakes or fails only after a long setup, replaying the recorded tx list on a clean chain shortens the debug loop (DX) without re-running the full Mocha/node:test suite logic.

## Config

```ts
import fixtureReplay from "hardhat-fixture-replay";

export default defineConfig({
  plugins: [fixtureReplay],
  fixtureReplay: {
    outputPath: "./out/fixture.json",
  },
});
```

## Tasks

```bash
# After a test/script run that sent txs:
pnpm hardhat fixture-replay export
pnpm hardhat fixture-replay export --output ./fixtures/demo.json

# Replay on a new connection (same process or after loading a fixture file):
pnpm hardhat fixture-replay replay --input ./out/fixture.json
```

## Determinism notes

- Replay re-sends the recorded JSON-RPC params in order on the current network connection.
- Account nonces and balances must match the recording environment (use a fresh Hardhat Network / EDR sim).
- Contract addresses from `CREATE` are stable only if the deployer nonce sequence matches.
- Raw txs (`eth_sendRawTransaction`) replay byte-for-byte; unsigned `eth_sendTransaction` objects depend on the node's signing account mapping.
