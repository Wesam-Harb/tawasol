import express from "express";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { createRateLimiter } from "../src/middlewares/rateLimiter.js";

describe("Rate Limiter Middleware", () => {
  it("returns 429 and RateLimit headers after exceeding the configured limit", async () => {
    const miniApp = express();
    const limiter = createRateLimiter({
      windowMs: 60_000,
      limit: 2,
      message: "Rate limit exceeded",
    });

    miniApp.get("/ping", limiter, (_req, res) => {
      res.status(200).json({ ok: true });
    });

    const first = await request(miniApp).get("/ping");
    expect(first.status).toBe(200);
    expect(first.headers["ratelimit"]).toBeDefined();
    expect(first.headers["ratelimit-policy"]).toBeDefined();

    const second = await request(miniApp).get("/ping");
    expect(second.status).toBe(200);

    const third = await request(miniApp).get("/ping");
    expect(third.status).toBe(429);
    expect(third.headers["ratelimit"]).toBeDefined();
    expect(third.headers["retry-after"]).toBeDefined();
    expect(third.body).toEqual({
      status: "fail",
      message: "Rate limit exceeded",
    });
  });
});
