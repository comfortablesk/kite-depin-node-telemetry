export class SlidingWindowRateLimiter {
  private timestamps: Map<string, number[]> = new Map();

  constructor(private windowMs: number = 60000, private maxRequests: number = 100) {
    if (!Number.isFinite(windowMs) || windowMs <= 0) {
      throw new RangeError('windowMs must be a positive finite number');
    }
    if (!Number.isFinite(maxRequests) || maxRequests <= 0) {
      throw new RangeError('maxRequests must be a positive finite number');
    }
  }

  private getActiveTimestamps(clientId: string, windowStart: number): number[] {
    const history = this.timestamps.get(clientId) || [];
    return history.filter(ts => ts > windowStart);
  }

  public isAllowed(clientId: string): boolean {
    const now = Date.now();
    const windowStart = now - this.windowMs;
    const active = this.getActiveTimestamps(clientId, windowStart);

    if (active.length >= this.maxRequests) {
      return false;
    }

    active.push(now);
    this.timestamps.set(clientId, active);
    return true;
  }
}
