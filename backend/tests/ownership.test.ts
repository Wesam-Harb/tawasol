import { describe, expect, it } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import Post from "../src/models/post.model.js";
import Comment from "../src/models/comment.model.js";
import {
  createTestComment,
  createTestPost,
  registerTestUser,
} from "./helpers.js";

describe("Ownership Authorization", () => {
  it("returns 403 when editing another user's post", async () => {
    const owner = await registerTestUser();
    const attacker = await registerTestUser();
    const postId = await createTestPost(owner.cookie, "Owner original post");

    const res = await request(app)
      .put(`/api/v1/post/${postId}`)
      .set("Cookie", attacker.cookie)
      .send({ content: "Hacked content" });

    expect(res.status).toBe(403);
    const saved = await Post.findById(postId).lean();
    expect(saved?.content).toBe("Owner original post");
  });

  it("returns 403 when deleting another user's post", async () => {
    const owner = await registerTestUser();
    const attacker = await registerTestUser();
    const postId = await createTestPost(owner.cookie, "Owner post to protect");

    const res = await request(app)
      .delete(`/api/v1/post/${postId}`)
      .set("Cookie", attacker.cookie);

    expect(res.status).toBe(403);
    const saved = await Post.findById(postId).lean();
    expect(saved).not.toBeNull();
  });

  it("returns 403 when deleting another user's comment", async () => {
    const postOwner = await registerTestUser();
    const commentOwner = await registerTestUser();
    const attacker = await registerTestUser();

    const postId = await createTestPost(postOwner.cookie, "Post with comment");
    const commentId = await createTestComment(
      commentOwner.cookie,
      postId,
      "Comment owner text",
    );

    const res = await request(app)
      .delete(`/api/v1/comment/${commentId}`)
      .set("Cookie", attacker.cookie);

    expect(res.status).toBe(403);
    const saved = await Comment.findById(commentId).lean();
    expect(saved).not.toBeNull();
  });
});
