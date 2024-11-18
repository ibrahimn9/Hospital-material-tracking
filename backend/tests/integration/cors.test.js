const sequelize = require("../../config/database");
const { app, request } = require("../helpers");

afterAll(() => sequelize.close());

describe("CORS", () => {
  it("lets the web app call the API with its cookie", async () => {
    const res = await request(app)
      .options("/api/v1/auth/login")
      .set("Origin", "http://localhost:5173")
      .set("Access-Control-Request-Method", "POST");
    expect(res.headers["access-control-allow-origin"]).toBe("http://localhost:5173");
    expect(res.headers["access-control-allow-credentials"]).toBe("true");
  });

  it("does not allow other origins", async () => {
    const res = await request(app)
      .options("/api/v1/auth/login")
      .set("Origin", "https://elsewhere.example")
      .set("Access-Control-Request-Method", "POST");
    expect(res.headers["access-control-allow-origin"]).toBeUndefined();
  });
});
