const sequelize = require("../../config/database");
const { app, request } = require("../helpers");

afterAll(() => sequelize.close());

describe("GET /api/v1/health", () => {
  it("answers ok without a session when the database is up", async () => {
    const { body } = await request(app).get("/api/v1/health").expect(200);
    expect(body).toMatchObject({ status: "ok", database: "up" });
    expect(body.uptime).toEqual(expect.any(Number));
  });

  it("answers 503 when the database does not", async () => {
    const spy = jest.spyOn(sequelize, "query").mockRejectedValueOnce(new Error("ECONNREFUSED"));
    const { body } = await request(app).get("/api/v1/health").expect(503);
    expect(body).toMatchObject({ status: "unavailable", database: "down" });
    spy.mockRestore();
  });
});
