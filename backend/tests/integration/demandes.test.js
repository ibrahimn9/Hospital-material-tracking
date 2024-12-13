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

  it("shows staff only their own requests", async () => {
    const author = await signedIn("utilisateur");
    const other = await signedIn("utilisateur");
    await author.agent.post("/api/v1/demandes").send({ type: "Ordinateur", desc: "Lent" }).expect(201);
    const res = await other.agent.get("/api/v1/demandes").expect(200);
    expect(res.body.every((d) => d.idCompte === other.compte.userId)).toBe(true);
  });

  it("shows technicians every request", async () => {
    const author = await signedIn("utilisateur");
    const { body: created } = await author.agent
      .post("/api/v1/demandes")
      .send({ type: "Ordinateur", desc: "Ne démarre plus" })
      .expect(201);
    const { agent } = await signedIn("technicien");
    const res = await agent.get("/api/v1/demandes").expect(200);
    expect(res.body.map((d) => d.id)).toContain(created.id);
  });

  it("hides the request of another account", async () => {
    const author = await signedIn("utilisateur");
    const other = await signedIn("utilisateur");
    const { body } = await author.agent.post("/api/v1/demandes").send({ type: "Autre", desc: "Onduleur" }).expect(201);
    await author.agent.get(`/api/v1/demandes/${body.id}`).expect(200);
    await other.agent.get(`/api/v1/demandes/${body.id}`).expect(404);
  });
});
