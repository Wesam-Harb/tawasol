import { Request } from "express";
import { ipKeyGenerator, Options, rateLimit } from "express-rate-limit";

interface LimiterConfig {
  windowMs: number;
  limit: number;
  message: string;
  useUserKey?: boolean;
  skipSuccessfulRequests?: boolean;
  skip?: Options["skip"];
}

/**
 * Generates an IP-based rate-limit key that safely normalizes IPv6 subnets.
 */
function getClientIpKey(req: Request): string {
  return ipKeyGenerator(req.ip ?? "unknown");
}

/**
 * Prefers the authenticated user ID (when run after `verifyToken`) so users
 * behind shared NAT/Wi-Fi do not share a single bucket, falling back to IP.
 */
function getUserOrIpKey(req: Request): string {
  if (req.user && typeof req.user === "object" && req.user.id) {
    return `user:${req.user.id}`;
  }
  return getClientIpKey(req);
}

/**
 * Builds an express-rate-limit middleware configured with standard headers and
 * a JSON 429 response matching GlobalErrorHandler's `{ status, message }` shape.
 */
export function createRateLimiter({
  windowMs,
  limit,
  message,
  useUserKey = false,
  skipSuccessfulRequests = false,
  skip,
}: LimiterConfig) {
  const options: Partial<Options> = {
    windowMs,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    skipSuccessfulRequests,
    ...(skip ? { skip } : {}),
    keyGenerator: useUserKey ? getUserOrIpKey : getClientIpKey,
    handler: (_req, res) => {
      res.status(429).json({
        status: "fail",
        message,
      });
    },
  };

  return rateLimit(options);
}

const skipInTest = () => process.env.NODE_ENV === "test";

/** Global baseline limiter for all `/api/v1` endpoints (200 req / 15 min per IP). */
export const apiLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 200,
  skip: skipInTest,
  message: "Too many requests from this IP, please try again later.",
});

/** Strict limiter for authentication endpoints (10 req / 15 min per IP). */
export const authLimiter = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skip: skipInTest,
  message: "Too many authentication attempts, please try again in 15 minutes.",
});

/** Limiter for write/upload/interaction routes (30 req / 1 min per user or IP). */
export const writeLimiter = createRateLimiter({
  windowMs: 60 * 1000,
  limit: 30,
  useUserKey: true,
  skip: skipInTest,
  message: "You are performing actions too quickly, please slow down.",
});
