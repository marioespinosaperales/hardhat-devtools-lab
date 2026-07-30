# demo-contracts

Shared Solidity example used to exercise the three Hardhat 3 DevTools plugins.

```bash
pnpm install   # from monorepo root
pnpm build
cd examples/demo-contracts
pnpm hardhat test
pnpm hardhat run scripts/demo-flow.ts
pnpm export:all
```
