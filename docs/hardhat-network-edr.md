# ADR: Hardhat Network ↔ EDR

**Status:** Accepted (portfolio / literacy note)  
**Date:** 2026-07-30  
**Context:** Nomic Foundation DevTools track — understanding where Hardhat ends and the Ethereum Development Runtime begins.

## Decision

Treat **Hardhat Network** as the developer-facing orchestration layer (config, plugins, tasks, JSON-RPC surface used by tests/scripts) and **EDR** as the **Rust-based execution engine** that implements EVM simulation, forking, and related protocol behavior underneath that surface.

Plugin authors should assume:

1. Most DX extensions belong in **Hardhat plugins** (TypeScript): tasks, config, network hooks around JSON-RPC.
2. Consensus / EVM correctness, opcode semantics, and deep simulation fidelity live in **[EDR](https://github.com/NomicFoundation/edr)**.
3. Hardhat’s simulated network is not “a separate toy EVM forever”; it is increasingly **EDR-backed**. Changes to gas schedules, EOF, or edge-case eth_call behavior are EDR concerns even when users only see Hardhat APIs.

## What EDR is

From Nomic’s public positioning ([What we do](https://nomic.foundation/what-we-do)) and the EDR repository:

- EDR is an **Ethereum Development Runtime**: a reusable library for local/simulated execution used by tooling (notably Hardhat Network).
- It focuses on **spec-aware execution**, performance, and a stable embedding API for hosts (Hardhat, and potentially others).
- It is primarily **Rust**, with FFI / bindings consumed by Node-based tools.

## What Hardhat owns

- Project config (`hardhat.config.*`), compilation orchestration, tasks, and the **plugin system**.
- The JS/TS **NetworkConnection** / provider façade (`network.create()`, hooks like `onRequest`).
- Developer UX: error messages, fixtures helpers, toolbox plugins, Ignition, etc.

Hardhat decides *when* to create a simulated chain and *how* plugins observe JSON-RPC; EDR decides *how* that chain executes bytecode and advances state.

## API boundary (practical)

| Concern | Prefer |
|---|---|
| Decode logs in tests, export JSON grains | Hardhat plugin (this lab’s `hardhat-semantic-events`) |
| Record/replay tx sequences for DX | Hardhat plugin (`hardhat-fixture-replay`) |
| Aggregate gas / shallow traces for a run | Hardhat plugin calling `eth_getTransactionReceipt` / `debug_traceTransaction` |
| Wrong gas for an opcode after a hard fork | EDR issue / PR |
| Provider method missing or hook ergonomics | Hardhat issue / PR |
| Solidity grammar / parsing meta-infra | [Slang](https://github.com/NomicFoundation/slang) (compiler tooling), not EDR |

## Limits for EM interviews

This ADR documents **literacy and ownership boundaries**, not IC-level Rust EVM expertise. Credible EM narrative:

- Own **plugin extensibility and DX loops** on Hardhat 3.
- Speak accurately about **EDR as the execution substrate**.
- Contribute **scoped** upstream fixes/docs/tests; do not claim deep protocol authorship from a short track.

## Consequences

- Portfolio plugins stay in TypeScript against Hardhat 3 hooks/tasks.
- Upstream work splits: Hardhat for plugin/docs DX; EDR for runtime/spec notes; Slang for grammar/tooling docs or fixtures.
- Avoid marketing data pipelines as “running on EDR.”
