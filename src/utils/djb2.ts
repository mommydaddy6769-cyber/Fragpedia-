export function djb2(str: string): number {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash) + str.charCodeAt(i);
  }
  return hash >>> 0;
}

export function djb2Signed(str: string): number {
  let hash = 5381;
  for (let i = 0; i < str.length; i++) {
    hash = ((hash << 5) + hash) + str.charCodeAt(i);
  }
  return hash;
}

export function hashToHue(str: string): number {
  return djb2(str) % 360;
}

export function hashToRange(str: string, min: number, max: number): number {
  return min + (djb2(str) % (max - min + 1));
}

export function hashToFloat(str: string, min = 0, max = 1): number {
  return min + (djb2(str) / 0xffffffff) * (max - min);
}

export function hashToBool(str: string, probability = 0.5): boolean {
  return hashToFloat(str) < probability;
}

export function hashToChoice<T>(str: string, choices: T[]): T {
  const index = djb2(str) % choices.length;
  return choices[index] as T;
}
