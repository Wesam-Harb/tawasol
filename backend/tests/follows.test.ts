import { describe, expect, it } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import User from "../src/models/user.model.js";
import { registerTestUser } from "./helpers.js";

describe("Follows API", () => {
  it("rejects self-follow with 400", async () => {
    const user = await registerTestUser();

    const res = await request(app)
      .post(`/api/v1/follow/${user.id}`)
      .set("Cookie", user.cookie);

    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/cannot follow yourself/i);
  });

  it("updates both followingCount and followersCount on follow and unfollow", async () => {
    const follower = await registerTestUser();
    const target = await registerTestUser();

    const followRes = await request(app)
      .post(`/api/v1/follow/${target.id}`)
      .set("Cookie", follower.cookie);
    expect(followRes.status).toBe(200);

    const [followerAfterFollow, targetAfterFollow] = await Promise.all([
      User.findById(follower.id).lean(),
      User.findById(target.id).lean(),
    ]);
    expect(followerAfterFollow?.followingCount).toBe(1);
    expect(targetAfterFollow?.followersCount).toBe(1);

    const unfollowRes = await request(app)
      .delete(`/api/v1/follow/${target.id}`)
      .set("Cookie", follower.cookie);
    expect(unfollowRes.status).toBe(200);

    const [followerAfterUnfollow, targetAfterUnfollow] = await Promise.all([
      User.findById(follower.id).lean(),
      User.findById(target.id).lean(),
    ]);
    expect(followerAfterUnfollow?.followingCount).toBe(0);
    expect(targetAfterUnfollow?.followersCount).toBe(0);
  });
});
