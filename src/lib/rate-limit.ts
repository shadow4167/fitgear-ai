const WINDOW_MS = 5 * 60 * 1000;
const MAX_REQUESTS = 30;
const MAX_TRACKED_CLIENTS = 5000;

const hits = new Map<string, number[]>();

// Best effort only: memory is per server instance, so this slows down one abusive
// client hammering the paid AI routes rather than stopping a determined one.
export function isRateLimited(req: Request): boolean {
  const client = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  const now = Date.now();
  if (hits.size > MAX_TRACKED_CLIENTS) hits.clear();
  const recent = (hits.get(client) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(client, recent);
  return recent.length > MAX_REQUESTS;
}
