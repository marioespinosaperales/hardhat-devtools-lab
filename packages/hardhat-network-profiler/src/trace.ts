import type { CallTraceSummary } from "./types.js";

interface TraceFrame {
  type?: string;
  calls?: TraceFrame[];
  error?: string;
  from?: string;
  to?: string;
}

function walk(frame: TraceFrame, depth: number): {
  calls: number;
  maxDepth: number;
  error?: string;
} {
  const children = frame.calls ?? [];
  let calls = children.length;
  let maxDepth = depth;
  let error = frame.error;

  for (const child of children) {
    const nested = walk(child, depth + 1);
    calls += nested.calls;
    maxDepth = Math.max(maxDepth, nested.maxDepth);
    error = error ?? nested.error;
  }

  return { calls, maxDepth, error };
}

export function summarizeTrace(trace: unknown): CallTraceSummary | null {
  if (typeof trace !== "object" || trace === null) {
    return null;
  }

  // Hardhat / EDR may return { structLogs } (geth) or a call tree.
  if ("structLogs" in trace && Array.isArray((trace as { structLogs: unknown }).structLogs)) {
    const logs = (trace as { structLogs: Array<{ depth?: number; op?: string; error?: string }> })
      .structLogs;
    const maxDepth = logs.reduce(
      (max, row) => Math.max(max, row.depth ?? 0),
      0,
    );
    const error = logs.find((row) => row.error)?.error;
    return {
      type: "structLogs",
      calls: logs.filter((row) => row.op === "CALL" || row.op === "DELEGATECALL" || row.op === "STATICCALL").length,
      depth: maxDepth,
      ...(error !== undefined ? { error } : {}),
    };
  }

  const frame = trace as TraceFrame;
  const walked = walk(frame, 1);
  return {
    type: frame.type ?? "CALL",
    calls: walked.calls,
    depth: walked.maxDepth,
    ...(walked.error !== undefined ? { error: walked.error } : {}),
  };
}
