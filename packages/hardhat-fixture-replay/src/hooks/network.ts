import type { NetworkHooks } from "hardhat/types/hooks";

import { bindPersistPath } from "../persist.js";
import { pushRecordedTx } from "../store.js";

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

      if (
        jsonRpcRequest.method === "eth_sendTransaction" ||
        jsonRpcRequest.method === "eth_sendRawTransaction"
      ) {
        await pushRecordedTx({
          method: jsonRpcRequest.method,
          params: Array.isArray(jsonRpcRequest.params)
            ? [...jsonRpcRequest.params]
            : [],
          resultTxHash: extractTxHash(response),
          recordedAt: new Date().toISOString(),
        });
      }

      return response;
    },
  };
};
