import type { NetworkHooks } from "hardhat/types/hooks";

import { decodeReceiptLogs } from "../decode.js";
import { bindPersistPath } from "../persist.js";
import { getRuntimeAbis } from "../runtime.js";
import { pushSemanticEvents } from "../store.js";

function isReceipt(value: unknown): value is {
  transactionHash?: string;
  blockNumber?: string;
  logs?: unknown[];
} {
  return (
    typeof value === "object" &&
    value !== null &&
    "logs" in value &&
    Array.isArray((value as { logs: unknown }).logs)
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

function extractTxHash(response: unknown): string | null {
  if (typeof response === "string" && response.startsWith("0x")) {
    return response;
  }
  if (
    typeof response === "object" &&
    response !== null &&
    "result" in response &&
    typeof (response as { result: unknown }).result === "string"
  ) {
    return (response as { result: string }).result;
  }
  return null;
}

export default async (): Promise<Partial<NetworkHooks>> => {
  return {
    async onRequest(context, networkConnection, jsonRpcRequest, next) {
      bindPersistPath(context);
      const response = await next(context, networkConnection, jsonRpcRequest);

      if (jsonRpcRequest.method === "eth_getTransactionReceipt") {
        const receipt = extractReceipt(response);
        if (receipt !== null && isReceipt(receipt)) {
          await pushSemanticEvents(
            decodeReceiptLogs(
              receipt as {
                transactionHash?: string;
                blockNumber?: string;
                logs?: Array<{
                  address?: string;
                  topics?: string[];
                  data?: string;
                  logIndex?: string | number;
                  transactionHash?: string;
                  blockNumber?: string;
                }>;
              },
              getRuntimeAbis(),
            ),
          );
        }
        return response;
      }

      if (
        jsonRpcRequest.method === "eth_sendTransaction" ||
        jsonRpcRequest.method === "eth_sendRawTransaction"
      ) {
        const txHash = extractTxHash(response);
        if (txHash !== null) {
          try {
            await networkConnection.provider.request({
              method: "eth_getTransactionReceipt",
              params: [txHash],
            });
          } catch {
            // Caller may fetch the receipt later.
          }
        }
      }

      return response;
    },
  };
};
