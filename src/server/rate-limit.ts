/**
 * Small in-memory limiter (one Node process on the VPS, so no shared store needed).
 * Two budgets: per visitor IP, and for the whole site per day, to cap API spend.
 */
export class RateLimiter {
  private readonly hits = new Map<string, number[]>();
  private day = '';
  private dayCount = 0;

  constructor(
    private readonly perIp: { max: number; windowMs: number },
    private readonly perDay: number,
    private readonly now: () => number = Date.now,
  ) {}

  /** Returns null if allowed, or the reason it is refused. */
  take(ip: string): 'ip' | 'day' | null {
    const now = this.now();
    const today = new Date(now).toISOString().slice(0, 10);
    if (today !== this.day) {
      this.day = today;
      this.dayCount = 0;
      this.hits.clear();
    }
    if (this.dayCount >= this.perDay) return 'day';

    const recent = (this.hits.get(ip) ?? []).filter((t) => now - t < this.perIp.windowMs);
    if (recent.length >= this.perIp.max) {
      this.hits.set(ip, recent);
      return 'ip';
    }
    recent.push(now);
    this.hits.set(ip, recent);
    this.dayCount++;
    return null;
  }
}
