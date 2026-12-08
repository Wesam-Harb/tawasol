import { describe, expect, it } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import Like from "../src/models/likes.model.js";
import Post from "../src/models/post.model.js";
import { createTestPost, registerTestUser } from "./helpers.js";

describe("Likes API", () => {
  it("prevents duplicate likes and keeps likesCount consistent across like/unlike", async () => {
    const author = await registerTestUser();
    const liker = await registerTestUser();
    const postId = await createTestPost(author.cookie, "Likeable post");

    const firstLike = await request(app)
      .post(`/api/v1/like/${postId}`)
      .set("Cookie", liker.cookie);
    expect(firstLike.status).toBe(200);

    const afterFirst = await Post.findById(postId).lean();
    expect(afterFirst?.likesCount).toBe(1);

    const duplicateLike = await request(app)
      .post(`/api/v1/like/${postId}`)
      .set("Cookie", liker.cookie);
    expect(duplicateLike.status).toBeGreaterThanOrEqual(400);

    const afterDuplicate = await Post.findById(postId).lean();
    expect(afterDuplicate?.likesCount).toBe(1);
    expect(await Like.countDocuments({ post: postId })).toBe(1);

    const unlike = await request(app)
      .delete(`/api/v1/like/${postId}`)
      .set("Cookie", liker.cookie);
    expect(unlike.status).toBe(200);

    const afterUnlike = await Post.findById(postId).lean();
    expect(afterUnlike?.likesCount).toBe(0);
    expect(await Like.countDocuments({ post: postId })).toBe(0);
  });
});
