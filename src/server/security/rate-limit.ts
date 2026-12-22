import { RateLimitError } from "@/lib/errors";

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export interface RateLimiter {
  consume(key: string): Promise<RateLimitResult>;
  reset(key: string): Promise<void>;
}

interface Bucket {
  count: number;
  resetAt: number;
}

/** Ventana fija en memoria. Válida para una sola instancia; en producción se sustituye por Redis (fase 8). */
export class MemoryRateLimiter implements RateLimiter {
  private readonly buckets = new Map<string, Bucket>();

  constructor(
    private readonly limit: number,
    private readonly windowMs: number,
    private readonly now: () => number = Date.now,
  ) {}

  async consume(key: string): Promise<RateLimitResult> {
    const now = this.now();
    const current = this.buckets.get(key);
    const bucket = !current || current.resetAt <= now ? { count: 0, resetAt: now + this.windowMs } : current;
    const next = { ...bucket, count: bucket.count + 1 };
    this.buckets.set(key, next);
    this.prune(now);
    const allowed = next.count <= this.limit;
    return { allowed, remaining: Math.max(0, this.limit - next.count), retryAfterSeconds: allowed ? 0 : Math.ceil((next.resetAt - now) / 1000) };
  }

  async reset(key: string): Promise<void> {
    this.buckets.delete(key);
  }

  private prune(now: number): void {
    if (this.buckets.size < 10_000) return;
    for (const [k, b] of this.buckets) if (b.resetAt <= now) this.buckets.delete(k);
  }
}

export async function enforceRateLimit(limiter: RateLimiter, key: string): Promise<void> {
  const result = await limiter.consume(key);
  if (!result.allowed) throw new RateLimitError(result.retryAfterSeconds);
}

const LOGIN_ATTEMPTS = 5;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;

const globalLimiters = globalThis as unknown as { loginLimiter?: RateLimiter };
export const loginRateLimiter: RateLimiter = (globalLimiters.loginLimiter ??= new MemoryRateLimiter(LOGIN_ATTEMPTS, LOGIN_WINDOW_MS));
