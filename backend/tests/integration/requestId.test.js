const sequelize = require("../../config/database");
const { app, request } = require("../helpers");

afterAll(() => sequelize.close());

describe("request ids", () => {
  it("gives each response an id", async () => {
    const first = await request(app).get("/api/v1/health");
    const second = await request(app).get("/api/v1/health");
    expect(first.headers["x-request-id"]).toMatch(/^[0-9a-f-]{36}$/);
    expect(second.headers["x-request-id"]).not.toBe(first.headers["x-request-id"]);
  });

  it("keeps the id a proxy sent when it looks like one", async () => {
    const kept = await request(app).get("/api/v1/health").set("X-Request-Id", "edge-42");
    expect(kept.headers["x-request-id"]).toBe("edge-42");
    const replaced = await request(app).get("/api/v1/health").set("X-Request-Id", "<script>");
    expect(replaced.headers["x-request-id"]).not.toBe("<script>");
  });
});
