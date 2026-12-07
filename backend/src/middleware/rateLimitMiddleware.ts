
import type { RequestHandler } from "express";

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

function createIpRateLimiter(
  maxRequests: number,
  windowMs: number,
  message: string
): RequestHandler {
  const requests = new Map<string, RateLimitEntry>();

  return (req, res, next) => {
    const now = Date.now();

    // Remove expired entries.
    for (const [ip, entry] of requests) {
      if (now >= entry.resetAt) {
        requests.delete(ip);
      }
    }

    const clientIp = req.ip || req.socket.remoteAddress || "unknown";
    let entry = requests.get(clientIp);

    if (!entry || now >= entry.resetAt) {
      entry = {
        count: 1,
        resetAt: now + windowMs,
      };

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

const ONE_MINUTE = 60 * 1000;

// Login: maximum 3 requests per IP per minute.
export const loginRateLimiter = createIpRateLimiter(
  3,
  ONE_MINUTE,
  "Too many login requests. Please try again in 1 minute."
);

// Payment order: maximum 3 requests per IP per minute.
export const paymentOrderRateLimiter = createIpRateLimiter(
  3,
  ONE_MINUTE,
  "There are too many payment requests right now. Please try again in 1 minute."
);
