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

/** The technician takes the request and closes it with a report. */
const closeWithReport = async (tech, demande, context = "Réparé") => {
  await tech.agent.post(`/api/v1/demandes/${demande.id}/take`).expect(200);
  await tech.agent.post(`/api/v1/demandes/${demande.id}/close`).send({ context }).expect(200);
};

describe("/api/v1/rapports", () => {
  it("refuses visitors without a session", async () => {
    await request(app).get("/api/v1/rapports").expect(401);
  });

  it("writes reports only by closing a request", async () => {
    const { demande } = await fileRequest();
    const tech = await signedIn("technicien");
    await tech.agent.post("/api/v1/rapports").send({ idDemande: demande.id, context: "Rien" }).expect(404);
  });

  it("shows staff only the reports on their own requests", async () => {
    const mine = await fileRequest();
    const theirs = await fileRequest();
    const tech = await signedIn("technicien");
    for (const { demande } of [mine, theirs]) await closeWithReport(tech, demande);

    const res = await mine.author.agent.get("/api/v1/rapports").expect(200);
    expect(res.body.map((r) => r.idDemande)).toEqual([mine.demande.id]);

    const all = await tech.agent.get("/api/v1/rapports").expect(200);
    expect(all.body.map((r) => r.idDemande)).toEqual(
      expect.arrayContaining([mine.demande.id, theirs.demande.id]),
    );
  });

  it("names the technician who wrote each report", async () => {
    const { author, demande } = await fileRequest();
    const tech = await signedIn("technicien");
    await closeWithReport(tech, demande, "Fusible remplacé");
    const { body } = await author.agent.get("/api/v1/rapports").expect(200);
    expect(body[0]).toMatchObject({
      idCompte: tech.compte.userId,
      context: "Fusible remplacé",
      Compte: { username: tech.compte.username },
    });
  });
});
