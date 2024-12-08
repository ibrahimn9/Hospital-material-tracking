const sequelize = require("../../config/database");
const { app, request, signedIn } = require("../helpers");

afterAll(() => sequelize.close());

describe("/api/v1/compte", () => {
  it("refuses visitors without a session", async () => {
    await request(app).get("/api/v1/compte").expect(401);
  });

  it("keeps the accounts to administrators", async () => {
    for (const type of ["utilisateur", "technicien"]) {
      const { agent } = await signedIn(type);
      await agent.get("/api/v1/compte").expect(403);
    }
  });

  it("lists the accounts for an administrator", async () => {
    const { agent } = await signedIn("admin");
    await agent.get("/api/v1/compte").expect(200);
  });
});
