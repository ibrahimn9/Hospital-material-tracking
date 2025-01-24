const sequelize = require("../../config/database");
const { app, request, signedIn } = require("../helpers");

afterAll(() => sequelize.close());

const fileRequest = async () => {
  const author = await signedIn("utilisateur");
  const { body } = await author.agent
    .post("/api/v1/demandes")
    .send({ type: "Imprimante", desc: "Ne s'allume plus" })
    .expect(201);
  return { author, demande: body };
};

describe("/api/v1/rapports", () => {
  it("refuses visitors without a session", async () => {
    await request(app).get("/api/v1/rapports").expect(401);
  });

  it("keeps writing reports to technicians and administrators", async () => {
    const { author, demande } = await fileRequest();
    await author.agent.post("/api/v1/rapports").send({ idDemande: demande.id, context: "Rien" }).expect(403);
  });

  it("signs the report with the technician who writes it", async () => {
    const { demande } = await fileRequest();
    const tech = await signedIn("technicien");
    const res = await tech.agent
      .post("/api/v1/rapports")
      .send({ idDemande: demande.id, idCompte: 1, context: "Fusible remplacé" })
      .expect(201);
    expect(res.body.rapport.idCompte).toBe(tech.compte.userId);
  });

  it("shows staff only the reports on their own requests", async () => {
    const mine = await fileRequest();
    const theirs = await fileRequest();
    const tech = await signedIn("technicien");
    for (const { demande } of [mine, theirs]) {
      await tech.agent.post("/api/v1/rapports").send({ idDemande: demande.id, context: "Réparé" }).expect(201);
    }
    const res = await mine.author.agent.get("/api/v1/rapports").expect(200);
    expect(res.body.map((r) => r.idDemande)).toEqual([mine.demande.id]);

    const all = await tech.agent.get("/api/v1/rapports").expect(200);
    expect(all.body.map((r) => r.idDemande)).toEqual(expect.arrayContaining([mine.demande.id, theirs.demande.id]));
  });

  it("answers 404 for a report on a request that does not exist", async () => {
    const tech = await signedIn("technicien");
    await tech.agent.post("/api/v1/rapports").send({ idDemande: 999999, context: "Rien" }).expect(404);
  });

  it("refuses an empty report", async () => {
    const tech = await signedIn("technicien");
    const res = await tech.agent.post("/api/v1/rapports").send({ idDemande: "abc", context: "   " }).expect(400);
    expect(res.body.message).toContain("La demande est invalide");
    expect(res.body.message).toContain("Le rapport est requis");
  });
});
