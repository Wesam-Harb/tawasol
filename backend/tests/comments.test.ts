import { describe, expect, it } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import Post from "../src/models/post.model.js";
import { createTestPost, registerTestUser } from "./helpers.js";

describe("Comments API", () => {
  it("increments commentsCount on comment creation and decrements it on deletion", async () => {
    const author = await registerTestUser();
    const commenter = await registerTestUser();
    const postId = await createTestPost(author.cookie, "Post for comments");

    const createRes = await request(app)
      .post("/api/v1/comment/create")
      .set("Cookie", commenter.cookie)
      .send({ postId, content: "First comment" });

    expect(createRes.status).toBe(201);
    const commentId = createRes.body.data.comment._id;

    const afterCreate = await Post.findById(postId).lean();
    expect(afterCreate?.commentsCount).toBe(1);

    const deleteRes = await request(app)
      .delete(`/api/v1/comment/${commentId}`)
      .set("Cookie", commenter.cookie);

    expect(deleteRes.status).toBe(200);

    const afterDelete = await Post.findById(postId).lean();
    expect(afterDelete?.commentsCount).toBe(0);
  });
});
