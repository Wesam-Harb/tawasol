import { describe, expect, it } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import Post from "../src/models/post.model.js";
import { registerTestUser } from "./helpers.js";

describe("Explore Pagination API", () => {
  it("returns newest-first slices, accurate hasMore flags, and empty out-of-range pages", async () => {
    const author = await registerTestUser();
    const baseTime = new Date("2025-01-01T00:00:00.000Z").getTime();

    await Post.insertMany([
      { user: author.id, content: "Post 1", createdAt: new Date(baseTime + 1000) },
      { user: author.id, content: "Post 2", createdAt: new Date(baseTime + 2000) },
      { user: author.id, content: "Post 3", createdAt: new Date(baseTime + 3000) },
      { user: author.id, content: "Post 4", createdAt: new Date(baseTime + 4000) },
      { user: author.id, content: "Post 5", createdAt: new Date(baseTime + 5000) },
    ]);

    const page1 = await request(app)
      .get("/api/v1/post/explore?page=1&limit=2")
      .set("Cookie", author.cookie);

    expect(page1.status).toBe(200);
    expect(page1.body.data.formattedPosts).toHaveLength(2);
    expect(page1.body.data.formattedPosts.map((p: { content: string }) => p.content)).toEqual([
      "Post 5",
      "Post 4",
    ]);
    expect(page1.body.pagination).toEqual({
      page: 1,
      limit: 2,
      total: 5,
      totalPages: 3,
      hasMore: true,
    });

    const page3 = await request(app)
      .get("/api/v1/post/explore?page=3&limit=2")
      .set("Cookie", author.cookie);

    expect(page3.status).toBe(200);
    expect(page3.body.data.formattedPosts.map((p: { content: string }) => p.content)).toEqual([
      "Post 1",
    ]);
    expect(page3.body.pagination.hasMore).toBe(false);

    const outOfRange = await request(app)
      .get("/api/v1/post/explore?page=10&limit=2")
      .set("Cookie", author.cookie);

    expect(outOfRange.status).toBe(200);
    expect(outOfRange.body.data.formattedPosts).toEqual([]);
    expect(outOfRange.body.pagination.hasMore).toBe(false);
  });
});
