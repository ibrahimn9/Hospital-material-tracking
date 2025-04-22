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
    const { body } = await author.agent
      .post("/api/v1/demandes")
      .send({ type: "Autre", desc: "Onduleur" })
      .expect(201);
    await author.agent.get(`/api/v1/demandes/${body.id}`).expect(200);
    await other.agent.get(`/api/v1/demandes/${body.id}`).expect(404);
  });

  it("lets only the author or an administrator delete a request", async () => {
    const author = await signedIn("utilisateur");
    const tech = await signedIn("technicien");
    const admin = await signedIn("admin");
    const file = async () =>
      (await author.agent.post("/api/v1/demandes").send({ type: "Autre", desc: "Clavier" }).expect(201)).body;

    const first = await file();
    await tech.agent.delete(`/api/v1/demandes/${first.id}`).expect(403);
    await author.agent.delete(`/api/v1/demandes/${first.id}`).expect(204);

    const second = await file();
    await admin.agent.delete(`/api/v1/demandes/${second.id}`).expect(204);
  });

  it("lets the author withdraw a request only while it waits", async () => {
    const author = await signedIn("utilisateur");
    const tech = await signedIn("technicien");
    const admin = await signedIn("admin");
    const { body } = await author.agent
      .post("/api/v1/demandes")
      .send({ type: "Autre", desc: "Souris" })
      .expect(201);
    await tech.agent.post(`/api/v1/demandes/${body.id}/take`).expect(200);
    const res = await author.agent.delete(`/api/v1/demandes/${body.id}`).expect(409);
    expect(res.body.message).toMatch(/ne peut plus être retirée/);
    await admin.agent.delete(`/api/v1/demandes/${body.id}`).expect(204);
  });

  it("keeps editing a request to technicians and administrators", async () => {
    const author = await signedIn("utilisateur");
    const { body } = await author.agent
      .post("/api/v1/demandes")
      .send({ type: "Autre", desc: "Souris" })
      .expect(201);
    await author.agent.put(`/api/v1/demandes/${body.id}`).send({ remarque: "Urgent" }).expect(403);

    const tech = await signedIn("technicien");
    const res = await tech.agent
      .put(`/api/v1/demandes/${body.id}`)
      .send({ remarque: "Souris sans fil", status: "terminee" })
      .expect(200);
    expect(res.body).toMatchObject({ remarque: "Souris sans fil", status: "en_attente" });
  });

  it("lets a technician clear a remark", async () => {
    const author = await signedIn("utilisateur");
    const { body } = await author.agent
      .post("/api/v1/demandes")
      .send({ type: "Autre", desc: "Scanner" })
      .expect(201);
    const tech = await signedIn("technicien");
    await tech.agent.put(`/api/v1/demandes/${body.id}`).send({ remarque: "Pièce commandée" }).expect(200);
    const res = await tech.agent.put(`/api/v1/demandes/${body.id}`).send({ remarque: "" }).expect(200);
    expect(res.body).toMatchObject({ remarque: "", desc: "Scanner" });
  });

  it("refuses an unknown type", async () => {
    const author = await signedIn("utilisateur");
    const bad = await author.agent.post("/api/v1/demandes").send({ type: "Fax", desc: "Ligne" }).expect(400);
    expect(bad.body.message).toContain("Le type doit être");
    const { body } = await author.agent
      .post("/api/v1/demandes")
      .send({ type: "Autre", desc: "Clavier" })
      .expect(201);
    const tech = await signedIn("technicien");
    await tech.agent.put(`/api/v1/demandes/${body.id}`).send({ type: "Fax" }).expect(400);
  });
});
