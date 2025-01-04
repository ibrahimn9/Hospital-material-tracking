const sequelize = require("../../config/database");
const { app, request } = require("../helpers");

afterAll(() => sequelize.close());

describe("security headers", () => {
  it("sends the helmet headers and hides Express", async () => {
    const res = await request(app).get("/api/v1/auth/me");
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
    expect(res.headers["x-frame-options"]).toBe("SAMEORIGIN");
    expect(res.headers["x-powered-by"]).toBeUndefined();
  });
});

describe("rate limits", () => {
  it("answers 429 once the limit is reached", async () => {
    const express = require("express");
    const { createLimiter } = require("../../middlewares/rateLimit");
    const limited = express();
    limited.post("/login", createLimiter(2, 15), (req, res) => res.sendStatus(200));

    await request(limited).post("/login").expect(200);
    await request(limited).post("/login").expect(200);
    const res = await request(limited).post("/login").expect(429);
    expect(res.body.status).toBe("fail");
  });
});

describe("query parameters", () => {
  it("keeps the last value of a repeated parameter", async () => {
    const express = require("express");
    const hpp = require("hpp");
    const probe = express();
    probe.use(hpp());
    probe.get("/q", (req, res) => res.json(req.query));
    const res = await request(probe).get("/q?state=1&state=2").expect(200);
    expect(res.body.state).toBe("2");
  });
});

describe("unknown routes", () => {
  it("answer 404", async () => {
    const res = await request(app).get("/api/v1/nothing-here").expect(404);
    expect(res.body.status).toBe("fail");
  });
});

describe("malformed bodies", () => {
  it("answer 400 to invalid JSON", async () => {
    const res = await request(app)
      .post("/api/v1/auth/login")
      .set("Content-Type", "application/json")
      .send('{"username": ')
      .expect(400);
    expect(res.body).toEqual({ status: "fail", message: "Corps JSON invalide." });
  });
});
