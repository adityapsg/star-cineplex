import type { RequestHandler } from "express";

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

/**
 * In-memory, per-IP fixed-window rate limiter.
 * The first `maxRequests` requests are allowed; the next request is blocked
 * until the 15-minute window expires.
 */
function createIpRateLimiter(
  maxRequests: number,
  windowMs: number,
  message: string
): RequestHandler {
  const requests = new Map<string, RateLimitEntry>();

  return (req, res, next) => {
    const now = Date.now();

    // Remove expired entries so the map does not grow indefinitely.
    for (const [ip, entry] of requests) {
      if (now >= entry.resetAt) {
        requests.delete(ip);
      }
    }

    // Express supplies req.ip. The socket address is a fallback.
    const clientIp = req.ip || req.socket.remoteAddress || "unknown";
    let entry = requests.get(clientIp);

    if (!entry || now >= entry.resetAt) {
      entry = { count: 1, resetAt: now + windowMs };
      requests.set(clientIp, entry);
      next();
      return;
    }

    if (entry.count >= maxRequests) {
      const retryAfterSeconds = Math.max(
        1,
        Math.ceil((entry.resetAt - now) / 1000)
      );

      res.setHeader("Retry-After", String(retryAfterSeconds));
      res.status(429).json({
        success: false,
        message,
        retryAfterSeconds,
      });
      return;
    }

    entry.count += 1;
    next();
  };
}

const FIFTEEN_MINUTES = 15 * 60 * 1000;

// Login API: allow 5 requests per IP in each 15-minute window.
export const loginRateLimiter = createIpRateLimiter(
  3,
  FIFTEEN_MINUTES,
  "Too many login requests. Please try again after 15 minutes."
);

// Payment order API (triggered by the Continue to details/payment flow):
// allow 5 order-creation requests per IP in each 15-minute window.
export const paymentOrderRateLimiter = createIpRateLimiter(
  200,
  FIFTEEN_MINUTES,
  "Too many payment requests. Please try again after 15 minutes."
);
