export interface SemanticEventsUserConfig {
  /** Human-readable ABI fragments used to decode logs (ethers format). */
  abis?: string[];
  /** Default path for `semantic-events export`. */
  outputPath?: string;
}

export interface SemanticEventsConfig {
  abis: string[];
  outputPath: string;
}

export interface SemanticEventGrain {
  txHash: string;
  logIndex: number;
  address: string;
  blockNumber: string;
  eventName: string | null;
  args: Record<string, string> | null;
  topics: string[];
  data: string;
  decoded: boolean;
}

export interface SemanticEventsExport {
  schemaVersion: "1.0.0";
  generatedAt: string;
  events: SemanticEventGrain[];
}
