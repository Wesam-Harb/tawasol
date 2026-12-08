import { describe, expect, it } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import { cache } from "../src/utils/cache.js";
import { createTestPost, registerTestUser } from "./helpers.js";

describe("Explore Cache Invalidation", () => {
  it("invalidates the explore feed cache after a new post is created", async () => {
    const author = await registerTestUser();
    await createTestPost(author.cookie, "Initial explore post");

    const firstExplore = await request(app)
      .get("/api/v1/post/explore?page=1&limit=15")
      .set("Cookie", author.cookie);

    expect(firstExplore.status).toBe(200);
    expect(firstExplore.body.data.formattedPosts).toHaveLength(1);
    expect(cache.has("feed:explore:1:15")).toBe(true);

    await createTestPost(author.cookie, "New post after cache warm");
    expect(cache.has("feed:explore:1:15")).toBe(false);

    const secondExplore = await request(app)
      .get("/api/v1/post/explore?page=1&limit=15")
      .set("Cookie", author.cookie);

    expect(secondExplore.status).toBe(200);
    expect(secondExplore.body.data.formattedPosts).toHaveLength(2);
    expect(
      secondExplore.body.data.formattedPosts.some(
        (p: { content: string }) => p.content === "New post after cache warm",
      ),
    ).toBe(true);
  });
});
