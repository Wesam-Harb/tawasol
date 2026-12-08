import { describe, expect, it } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import { registerTestUser } from "./helpers.js";

describe("Auth API", () => {
  it("registers a new user, sets the jwt cookie, and omits password", async () => {
    const res = await request(app).post("/api/v1/user/register").send({
      fullName: "Alice Johnson",
      username: "alice_j",
      email: "alice@example.com",
      password: "Password123!",
    });

    expect(res.status).toBe(201);
    expect(res.body.status).toBe("success");
    expect(res.body.data.user.email).toBe("alice@example.com");
    expect(res.body.data.user.username).toBe("alice_j");
    expect(res.body.data.user.password).toBeUndefined();

    const setCookie = res.headers["set-cookie"];
    const cookies = Array.isArray(setCookie) ? setCookie : [];
    expect(cookies.some((c) => c.startsWith("jwt=") && c.includes("HttpOnly"))).toBe(
      true,
    );
  });

  it("rejects registration when the email is already in use", async () => {
    await registerTestUser({
      email: "dup@example.com",
      username: "first_user",
    });

    const res = await request(app).post("/api/v1/user/register").send({
      fullName: "Second User",
      username: "second_user",
      email: "dup@example.com",
      password: "Password123!",
    });

    expect(res.status).toBe(400);
    expect(res.body.status).toBe("fail");
    expect(res.body.message).toMatch(/already in use/i);
  });

  it("logs in with valid credentials and sets the jwt cookie", async () => {
    await registerTestUser({
      email: "login@example.com",
      username: "login_user",
      password: "Password123!",
    });

    const res = await request(app).post("/api/v1/user/login").send({
      email: "login@example.com",
      password: "Password123!",
    });

    expect(res.status).toBe(200);
    expect(res.body.status).toBe("success");
    expect(res.body.data.user.email).toBe("login@example.com");
    expect(res.body.data.user.password).toBeUndefined();

    const setCookie = res.headers["set-cookie"];
    const cookies = Array.isArray(setCookie) ? setCookie : [];
    expect(cookies.some((c) => c.startsWith("jwt="))).toBe(true);
  });

  it("rejects login with invalid password or unknown email", async () => {
    await registerTestUser({
      email: "real@example.com",
      username: "real_user",
      password: "Password123!",
    });

    const wrongPass = await request(app).post("/api/v1/user/login").send({
      email: "real@example.com",
      password: "WrongPassword!",
    });
    expect(wrongPass.status).toBe(401);
    expect(wrongPass.body.message).toMatch(/invalid credentials/i);

    const unknownUser = await request(app).post("/api/v1/user/login").send({
      email: "nobody@example.com",
      password: "Password123!",
    });
    expect(unknownUser.status).toBe(404);
    expect(unknownUser.body.message).toMatch(/user not found/i);
  });

  it("rejects protected routes without a token and allows access with a valid jwt cookie", async () => {
    const unauth = await request(app).get("/api/v1/user/me");
    expect(unauth.status).toBe(401);

    const user = await registerTestUser({
      email: "me@example.com",
      username: "me_user",
    });

    const authed = await request(app)
      .get("/api/v1/user/me")
      .set("Cookie", user.cookie);

    expect(authed.status).toBe(200);
    expect(authed.body.data.user._id).toBe(user.id);
    expect(authed.body.data.user.email).toBe("me@example.com");
  });
});
