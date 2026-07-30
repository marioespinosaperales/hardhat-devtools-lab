import type { NetworkHooks } from "hardhat/types/hooks";

import { bindPersistPath } from "../persist.js";
import { getEnableCallTraces } from "../runtime.js";
import { pushProfile } from "../store.js";
import { summarizeTrace } from "../trace.js";

function isReceipt(value: unknown): value is {
  transactionHash?: string;
  gasUsed?: string;
  status?: string;
  blockNumber?: string;
} {
  return (
    typeof value === "object" &&
    value !== null &&
    "gasUsed" in value &&
    "transactionHash" in value
  );
}

function extractReceipt(response: unknown): unknown {
  if (isReceipt(response)) {
    return response;
  }
  if (
    typeof response === "object" &&
    response !== null &&
    "result" in response &&
    isReceipt((response as { result: unknown }).result)
  ) {
    return (response as { result: unknown }).result;
  }
  return null;
}

export default async (): Promise<Partial<NetworkHooks>> => {
  return {
    async onRequest(context, networkConnection, jsonRpcRequest, next) {
      bindPersistPath(context);
      const response = await next(context, networkConnection, jsonRpcRequest);

      if (jsonRpcRequest.method !== "eth_getTransactionReceipt") {
        return response;
      }

      const receipt = extractReceipt(response);
      if (receipt === null || !isReceipt(receipt) || !receipt.transactionHash) {
        return response;
      }

      let callTraceSummary = null;
      if (getEnableCallTraces()) {
        try {
          const trace = await networkConnection.provider.request({
            method: "debug_traceTransaction",
            params: [receipt.transactionHash, { disableStorage: true }],
          });
          callTraceSummary = summarizeTrace(trace);
        } catch {
          callTraceSummary = null;
        }
      }

      await pushProfile({
        txHash: receipt.transactionHash,
        gasUsed: receipt.gasUsed ?? "0x0",
        status: receipt.status ?? null,
        blockNumber: receipt.blockNumber ?? null,
        callTraceSummary,
      });

      return response;
    },
  };
};
