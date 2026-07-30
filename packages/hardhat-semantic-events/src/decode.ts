import { Interface, type LogDescription } from "ethers";

import type { SemanticEventGrain } from "./types.js";

interface RpcLog {
  address?: string;
  topics?: string[];
  data?: string;
  logIndex?: string | number;
  transactionHash?: string;
  blockNumber?: string;
}

interface RpcReceipt {
  transactionHash?: string;
  blockNumber?: string;
  logs?: RpcLog[];
}

function stringifyArg(value: unknown): string {
  if (typeof value === "bigint") {
    return value.toString();
  }
  if (Array.isArray(value)) {
    return JSON.stringify(value.map((v) => stringifyArg(v)));
  }
  if (value === null || value === undefined) {
    return String(value);
  }
  if (typeof value === "object") {
    return JSON.stringify(value);
  }
  return String(value);
}

function argsToRecord(parsed: LogDescription): Record<string, string> {
  const out: Record<string, string> = {};
  parsed.fragment.inputs.forEach((input, index) => {
    const key = input.name || `arg${index}`;
    out[key] = stringifyArg(parsed.args[index]);
  });
  return out;
}

export function decodeReceiptLogs(
  receipt: RpcReceipt,
  abis: string[],
): SemanticEventGrain[] {
  const iface = abis.length > 0 ? new Interface(abis) : null;
  const txHash = receipt.transactionHash ?? "0x";
  const blockNumber = receipt.blockNumber ?? "0x0";
  const logs = receipt.logs ?? [];

  return logs.map((log, index) => {
    const topics = log.topics ?? [];
    const data = log.data ?? "0x";
    const logIndex =
      typeof log.logIndex === "string"
        ? Number.parseInt(log.logIndex, 16)
        : (log.logIndex ?? index);

    let eventName: string | null = null;
    let args: Record<string, string> | null = null;
    let decoded = false;

    if (iface !== null && topics.length > 0) {
      try {
        const parsed = iface.parseLog({ topics, data });
        if (parsed !== null) {
          eventName = parsed.name;
          args = argsToRecord(parsed);
          decoded = true;
        }
      } catch {
        // Keep undecoded grain.
      }
    }

    return {
      txHash: log.transactionHash ?? txHash,
      logIndex,
      address: (log.address ?? "0x").toLowerCase(),
      blockNumber,
      eventName,
      args,
      topics,
      data,
      decoded,
    };
  });
}
