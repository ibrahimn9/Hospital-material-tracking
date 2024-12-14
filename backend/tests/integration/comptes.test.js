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

  it("never sends password hashes", async () => {
    const { agent } = await signedIn("admin");
    const list = await agent.get("/api/v1/compte").expect(200);
    expect(list.body.length).toBeGreaterThan(0);
    list.body.forEach((compte) => expect(compte).not.toHaveProperty("password"));

    const created = await agent
      .post("/api/v1/auth/create-user")
      .send({
        nom: "Saidi",
        prenom: "Omar",
        date_naissance: "1988-02-01",
        username: `omar_${Date.now()}`,
        password: "Secret12345",
        typeName: "technicien",
      })
      .expect(201);
    expect(created.body.user).not.toHaveProperty("password");
  });
});
