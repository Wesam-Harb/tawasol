import { afterEach, describe, expect, it, vi } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import Follow from "../src/models/follow.model.js";
import Notification from "../src/models/notification.model.js";
import User from "../src/models/user.model.js";
import { registerTestUser } from "./helpers.js";

describe("Transaction Rollback", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("rolls back Follow document and both user counters when Notification.create fails", async () => {
    const follower = await registerTestUser();
    const target = await registerTestUser();

    vi.spyOn(Notification, "create").mockRejectedValueOnce(
      new Error("Simulated notification failure"),
    );

    const res = await request(app)
      .post(`/api/v1/follow/${target.id}`)
      .set("Cookie", follower.cookie);

    expect(res.status).toBe(500);
    expect(await Follow.countDocuments()).toBe(0);

    const [followerDoc, targetDoc] = await Promise.all([
      User.findById(follower.id).lean(),
      User.findById(target.id).lean(),
    ]);
    expect(followerDoc?.followingCount).toBe(0);
    expect(targetDoc?.followersCount).toBe(0);
  });
});
