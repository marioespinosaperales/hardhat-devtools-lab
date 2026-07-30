export interface NetworkProfilerUserConfig {
  outputPath?: string;
  enableCallTraces?: boolean;
}

export interface NetworkProfilerConfig {
  outputPath: string;
  enableCallTraces: boolean;
}

export interface CallTraceSummary {
  type: string;
  calls: number;
  depth: number;
  error?: string;
}

export interface TxProfile {
  txHash: string;
  gasUsed: string;
  status: string | null;
  blockNumber: string | null;
  callTraceSummary: CallTraceSummary | null;
}

export interface ProfilerExport {
  schemaVersion: "1.0.0";
  generatedAt: string;
  summary: {
    txCount: number;
    totalGasUsed: string;
    avgGasUsed: string;
  };
  transactions: TxProfile[];
}
