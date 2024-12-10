const sequelize = require("../../config/database");
const { app, request } = require("../helpers");

afterAll(() => sequelize.close());

describe("/api/v1/demandes", () => {
  it("refuses visitors without a session", async () => {
    await request(app).get("/api/v1/demandes").expect(401);
    await request(app).post("/api/v1/demandes").send({ type: "Ordinateur", desc: "Écran noir" }).expect(401);
  });
});
