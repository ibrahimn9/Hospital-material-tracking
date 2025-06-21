const sequelize = require("../../config/database");
const { app, request } = require("../helpers");

afterAll(() => sequelize.close());

describe("the API reference", () => {
  it("serves the OpenAPI document as JSON, without a session", async () => {
    const { body } = await request(app).get("/api/docs/openapi.json").expect(200);
    expect(body.openapi).toMatch(/^3\./);
    expect(body.info.title).toBe("MatGuard API");
    expect(body.paths["/auth/login"]).toBeDefined();
  });

  it("serves Swagger UI on it", async () => {
    const res = await request(app).get("/api/docs/").expect(200);
    expect(res.type).toBe("text/html");
    expect(res.text).toContain("<title>MatGuard API</title>");
    await request(app).get("/api/docs/swagger-ui-init.js").expect(200);
  });
});
