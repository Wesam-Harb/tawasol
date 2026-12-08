import request from "supertest";
import app from "../src/app.js";

export interface RegisteredUser {
  id: string;
  cookie: string;
  username: string;
  email: string;
}

export async function registerTestUser(
  overrides: Partial<{
    fullName: string;
    username: string;
    email: string;
    password: string;
  }> = {},
): Promise<RegisteredUser> {
  const unique = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const payload = {
    fullName: overrides.fullName ?? `Test User ${unique}`,
    username: overrides.username ?? `user_${unique}`,
    email: overrides.email ?? `user_${unique}@example.com`,
    password: overrides.password ?? "Password123!",
  };

  const res = await request(app).post("/api/v1/user/register").send(payload);
  const setCookie = res.headers["set-cookie"];
  const cookies = Array.isArray(setCookie) ? setCookie : setCookie ? [setCookie] : [];
  const jwtCookie = cookies.find((c) => c.startsWith("jwt=")) ?? "";

  return {
    id: res.body.data.user._id,
    cookie: jwtCookie.split(";")[0],
    username: payload.username,
    email: payload.email,
  };
}

export async function createTestPost(
  cookie: string,
  content = "Hello world from test",
): Promise<string> {
  const res = await request(app)
    .post("/api/v1/post/create")
    .set("Cookie", cookie)
    .send({ content });

  return res.body.data.post._id;
}

export async function createTestComment(
  cookie: string,
  postId: string,
  content = "Nice post!",
): Promise<string> {
  const res = await request(app)
    .post("/api/v1/comment/create")
    .set("Cookie", cookie)
    .send({ postId, content });

  return res.body.data.comment._id;
}
