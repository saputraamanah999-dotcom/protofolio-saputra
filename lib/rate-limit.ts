/** Rate limiter in-memory per IP (cukup untuk trafik portofolio; Redis bila scale-up). */
const hits = new Map<string, { count: number; reset: number }>();

export function rateLimit(key: string, max = 5, windowMs = 60 * 60 * 1000): boolean {
  const now = Date.now();
  const cur = hits.get(key);
  if (!cur || now > cur.reset) {
    hits.set(key, { count: 1, reset: now + windowMs });
    return true;
  }
  if (cur.count >= max) return false;
  cur.count++;
  return true;
}

export function clientIp(req: Request): string {
  const h = (n: string) => req.headers.get(n) ?? "";
  return (
    h("x-forwarded-for").split(",")[0]?.trim() ||
    h("x-real-ip") ||
    "unknown"
  );
}
