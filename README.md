# hardhat-devtools-lab

Hardhat 3 plugins and docs aligned with [Nomic Foundation](https://nomic.foundation/what-we-do) DevTools work: **extensibility (plugins) → DX tools → OSS → meta-infra literacy (EDR / Slang)**.

## Packages

| # | Package | Role |
|---|---|---|
| 1 | [`packages/hardhat-semantic-events`](./packages/hardhat-semantic-events) | Capture & decode logs in tests → canonical JSON grain; `semantic-events export` |
| 2 | [`packages/hardhat-fixture-replay`](./packages/hardhat-fixture-replay) | Record tx sequences from a run and re-execute them |
| 4 | [`packages/hardhat-network-profiler`](./packages/hardhat-network-profiler) | Per-run gas + call-trace summary export |

Example project: [`examples/demo-contracts`](./examples/demo-contracts).

## Docs

| # | Doc |
|---|---|
| 5 | [`docs/hardhat-network-edr.md`](./docs/hardhat-network-edr.md) — Hardhat Network ↔ EDR ADR |
| 3 / 6 / 7 | [`docs/oss-contributions.md`](./docs/oss-contributions.md) — upstream Hardhat / EDR / Slang PRs |

## Quick start

```bash
# Node 22+, pnpm
pnpm install
pnpm build
pnpm test
pnpm demo:test
```

From the demo project:

```bash
cd examples/demo-contracts
pnpm hardhat test
pnpm hardhat semantic-events export --output ./out/semantic-events.json
pnpm hardhat fixture-replay export --output ./out/fixture.json
pnpm hardhat network-profiler export --output ./out/profiler.json
```

## Stack

- Node 22+, pnpm
- Hardhat 3 plugin model ([plugin development](https://hardhat.org/docs/plugin-development))
- TypeScript (ESM)

## Portfolio hub

CV encapsulation: [marioespinosaperales/portfolio](https://github.com/marioespinosaperales/portfolio) — **Ethereum DevTools (Nomic-aligned)** section.
