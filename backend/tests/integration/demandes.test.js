const sequelize = require("../../config/database");
const { app, request, signedIn, createAccount } = require("../helpers");

afterAll(() => sequelize.close());

describe("/api/v1/demandes", () => {
  it("refuses visitors without a session", async () => {
    await request(app).get("/api/v1/demandes").expect(401);
    await request(app).post("/api/v1/demandes").send({ type: "Ordinateur", desc: "Écran noir" }).expect(401);
  });

  it("files the request in the name of the signed-in account", async () => {
    const { agent, compte } = await signedIn("utilisateur");
    const other = await createAccount("utilisateur");
    const res = await agent
      .post("/api/v1/demandes")
      .send({ type: "Imprimante", desc: "Bourrage papier", idCompte: other.compte.userId })
      .expect(201);
    expect(res.body.idCompte).toBe(compte.userId);
  });
});
