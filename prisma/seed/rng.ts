/** Generador determinista (mulberry32) para que el seed sea reproducible. */
export function createRng(seed: number) {
  let state = seed >>> 0;
  const next = (): number => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int: (min: number, max: number): number => Math.floor(next() * (max - min + 1)) + min,
    pick: <T>(items: readonly T[]): T => {
      if (items.length === 0) throw new Error("pick() sobre lista vacía");
      return items[Math.floor(next() * items.length)] as T;
    },
    bool: (probability = 0.5): boolean => next() < probability,
    code: (length: number): string => {
      const alphabet = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";
      return Array.from({ length }, () => alphabet[Math.floor(next() * alphabet.length)]).join("");
    },
    token: (): string => {
      const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
      return Array.from({ length: 43 }, () => chars[Math.floor(next() * 64)]).join("");
    },
  };
}

export type Rng = ReturnType<typeof createRng>;
