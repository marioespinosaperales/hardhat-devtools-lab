/**
 * Deploys Counter, emits Increment, and sends a value transfer so the DevTools
 * plugins persist semantic events, fixture txs, and profiler samples.
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { Interface } from "ethers";
import { network } from "hardhat";

const root = path.dirname(fileURLToPath(import.meta.url));
const artifactPath = path.resolve(
  root,
  "../artifacts/contracts/Counter.sol/Counter.json",
);

const artifact = JSON.parse(await readFile(artifactPath, "utf8")) as {
  abi: unknown[];
  bytecode: string;
};

const { provider } = await network.create();
const accounts = (await provider.request({
  method: "eth_accounts",
})) as string[];

if (accounts.length < 2) {
  throw new Error("Need at least two accounts");
}

const [from, to] = accounts;
const iface = new Interface(artifact.abi as string[]);

const deployHash = (await provider.request({
  method: "eth_sendTransaction",
  params: [
    {
      from,
      data: artifact.bytecode,
    },
  ],
})) as string;

const deployReceipt = (await provider.request({
  method: "eth_getTransactionReceipt",
  params: [deployHash],
})) as { contractAddress?: string };

const counter = deployReceipt.contractAddress;
if (counter === undefined || counter === null) {
  throw new Error("Counter deploy failed");
}

const incData = iface.encodeFunctionData("inc", []);
const incHash = await provider.request({
  method: "eth_sendTransaction",
  params: [
    {
      from,
      to: counter,
      data: incData,
    },
  ],
});

await provider.request({
  method: "eth_getTransactionReceipt",
  params: [incHash],
});

const transferHash = await provider.request({
  method: "eth_sendTransaction",
  params: [
    {
      from,
      to,
      value: "0x1",
    },
  ],
});

await provider.request({
  method: "eth_getTransactionReceipt",
  params: [transferHash],
});

console.log("demo-flow: Counter at", counter);
console.log("demo-flow: inc tx", incHash);
console.log("demo-flow: value transfer", transferHash);
console.log(
  "Next: pnpm hardhat semantic-events export && pnpm hardhat fixture-replay export && pnpm hardhat network-profiler export",
);
