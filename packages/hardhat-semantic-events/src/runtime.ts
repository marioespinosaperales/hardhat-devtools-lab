let runtimeAbis: string[] = [];

export function setRuntimeAbis(abis: string[]): void {
  runtimeAbis = abis;
}

export function getRuntimeAbis(): string[] {
  return runtimeAbis;
}
