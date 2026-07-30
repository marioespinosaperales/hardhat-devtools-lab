# Upstream OSS contributions (Nomic)

Log of PRs / issues against Nomic Foundation repositories for the DevTools track.

| # | Project | Contribution | Link | Status |
|---|---|---|---|---|
| 3 | Hardhat | *(pending — see below)* | | |
| 6 | EDR | *(pending)* | | |
| 7 | Slang | *(pending)* | | |

## Process notes

- Prefer a short issue or clear PR description over typo-only edits (Hardhat explicitly discourages airdrop-style micro-PRs).
- Link learnings back to plugin work in this monorepo when relevant.
- Update this table when PRs are opened or merged.

## Learning log

- Hardhat 3 plugins export a `HardhatPlugin` object (`id`, `hookHandlers`, `tasks`) rather than the Hardhat 2 `extendEnvironment` / `extendConfig` pattern.
- Network hooks (`onRequest`) are the right seam for receipt/log capture without patching user test code.
- EDR sits under Hardhat Network; `debug_traceTransaction` availability depends on the simulated backend.
