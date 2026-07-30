export interface FixtureReplayUserConfig {
  outputPath?: string;
}

export interface FixtureReplayConfig {
  outputPath: string;
}

export interface RecordedTx {
  index: number;
  method: "eth_sendTransaction" | "eth_sendRawTransaction";
  params: unknown[];
  resultTxHash: string | null;
  recordedAt: string;
}

export interface FixtureFile {
  schemaVersion: "1.0.0";
  generatedAt: string;
  transactions: RecordedTx[];
}
