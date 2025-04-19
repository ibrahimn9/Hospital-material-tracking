const sequelize = require("../../config/database");
const { signedIn, uniqueName } = require("../helpers");
const { Rapport, Material, Structure, Service, Bureau, Salle } = require("../../models");

afterAll(() => sequelize.close());

/** A new waiting request filed by a new user, with that user's agent. */
const filed = async () => {
  const author = await signedIn("utilisateur");
  const { body } = await author.agent
    .post("/api/v1/demandes")
    .send({ type: "Ordinateur", desc: "Ne démarre plus" })
    .expect(201);
  return { author, demande: body };
};

describe("POST /api/v1/demandes/:id/take", () => {
  it("assigns the request to the technician who takes it", async () => {
    const { demande } = await filed();
    expect(demande.status).toBe("en_attente");
    const tech = await signedIn("technicien");
    const { body } = await tech.agent.post(`/api/v1/demandes/${demande.id}/take`).expect(200);
    expect(body).toMatchObject({ status: "en_cours", assignedTo: tech.compte.userId });
    expect(new Date(body.takenAt).getTime()).toBeGreaterThan(Date.now() - 60000);
  });

  it("lets an administrator hand it to a technician", async () => {
    const { demande } = await filed();
    const admin = await signedIn("admin");
    const tech = await signedIn("technicien");
    const { body } = await admin.agent
      .post(`/api/v1/demandes/${demande.id}/take`)
      .send({ technicianId: tech.compte.userId })
      .expect(200);
    expect(body.assignedTo).toBe(tech.compte.userId);
  });

  it("assigns only technicians", async () => {
    const { demande, author } = await filed();
    const admin = await signedIn("admin");
    const res = await admin.agent
      .post(`/api/v1/demandes/${demande.id}/take`)
      .send({ technicianId: author.compte.userId })
      .expect(400);
    expect(res.body.message).toContain("technicien");
  });

  it("refuses to take a request twice", async () => {
    const { demande } = await filed();
    const tech = await signedIn("technicien");
    await tech.agent.post(`/api/v1/demandes/${demande.id}/take`).expect(200);
    const res = await tech.agent.post(`/api/v1/demandes/${demande.id}/take`).expect(409);
    expect(res.body.message).toContain("« En cours »");
  });

  it("keeps the action to technicians and administrators", async () => {
    const { demande, author } = await filed();
    await author.agent.post(`/api/v1/demandes/${demande.id}/take`).expect(403);
    const tech = await signedIn("technicien");
    await tech.agent.post("/api/v1/demandes/999999/take").expect(404);
  });
});

describe("POST /api/v1/demandes/:id/reject", () => {
  it("refuses a request with its reason", async () => {
    const { demande, author } = await filed();
    const tech = await signedIn("technicien");
    const { body } = await tech.agent
      .post(`/api/v1/demandes/${demande.id}/reject`)
      .send({ remarque: "Matériel hors parc" })
      .expect(200);
    expect(body).toMatchObject({ status: "rejetee", remarque: "Matériel hors parc" });
    expect(body.closedAt).toBeTruthy();
    const { body: seen } = await author.agent.get(`/api/v1/demandes/${demande.id}`).expect(200);
    expect(seen.status).toBe("rejetee");
  });

  it("asks for a reason", async () => {
    const { demande } = await filed();
    const tech = await signedIn("technicien");
    await tech.agent.post(`/api/v1/demandes/${demande.id}/reject`).send({ remarque: " " }).expect(400);
  });

  it("leaves a taken request to its technician or an administrator", async () => {
    const { demande } = await filed();
    const owner = await signedIn("technicien");
    const other = await signedIn("technicien");
    await owner.agent.post(`/api/v1/demandes/${demande.id}/take`).expect(200);
    await other.agent.post(`/api/v1/demandes/${demande.id}/reject`).send({ remarque: "Non" }).expect(403);
    const admin = await signedIn("admin");
    await admin.agent.post(`/api/v1/demandes/${demande.id}/reject`).send({ remarque: "Doublon" }).expect(200);
    await admin.agent.post(`/api/v1/demandes/${demande.id}/reject`).send({ remarque: "Encore" }).expect(409);
  });
});

describe("POST /api/v1/demandes/:id/close", () => {
  it("closes a request under way with its report", async () => {
    const { demande, author } = await filed();
    const tech = await signedIn("technicien");
    await tech.agent.post(`/api/v1/demandes/${demande.id}/take`).expect(200);
    const { body } = await tech.agent
      .post(`/api/v1/demandes/${demande.id}/close`)
      .send({ context: "Alimentation remplacée" })
      .expect(200);
    expect(body).toMatchObject({
      status: "terminee",
      rapport: { idCompte: tech.compte.userId, context: "Alimentation remplacée" },
    });
    expect(body.closedAt).toBeTruthy();
    const { body: reports } = await author.agent.get("/api/v1/rapports").expect(200);
    expect(reports.map((r) => r.idDemande)).toContain(demande.id);
  });

  it("closes only a request that was taken", async () => {
    const { demande } = await filed();
    const tech = await signedIn("technicien");
    await tech.agent.post(`/api/v1/demandes/${demande.id}/close`).send({ context: "Fait" }).expect(409);
    expect(await Rapport.count({ where: { idDemande: demande.id } })).toBe(0);
  });

  it("leaves the report to the assigned technician", async () => {
    const { demande } = await filed();
    const owner = await signedIn("technicien");
    const other = await signedIn("technicien");
    await owner.agent.post(`/api/v1/demandes/${demande.id}/take`).expect(200);
    await other.agent.post(`/api/v1/demandes/${demande.id}/close`).send({ context: "Fait" }).expect(403);
    await owner.agent.post(`/api/v1/demandes/${demande.id}/close`).send({ context: "" }).expect(400);
    expect(await Rapport.count({ where: { idDemande: demande.id } })).toBe(0);
  });
});

describe("the equipment of a request", () => {
  it("names the equipment it is about and its technician", async () => {
    const tech = await signedIn("technicien");
    const { structureID } = await Structure.create({ structureName: uniqueName("Clinique") });
    const { servID } = await Service.create({ serviceName: "Imagerie", structureID });
    const { bureauID } = await Bureau.create({ bureauName: "Scanner", servID });
    const { salleID } = await Salle.create({ salleName: "S1", bureauID });
    const material = await Material.create({
      type: "Ordinateur",
      materialName: "Console scanner",
      model: "Z1",
      stateID: 1,
      salleID,
      respID: tech.compte.userId,
    });

    const author = await signedIn("utilisateur");
    const { body } = await author.agent
      .post("/api/v1/demandes")
      .send({ type: "Ordinateur", desc: "Gel", materialID: material.materialID })
      .expect(201);
    await tech.agent.post(`/api/v1/demandes/${body.id}/take`).expect(200);

    const { body: detail } = await author.agent.get(`/api/v1/demandes/${body.id}`).expect(200);
    expect(detail.Material).toMatchObject({ materialName: "Console scanner" });
    expect(detail.technicien).toMatchObject({ userId: tech.compte.userId });
    const { body: list } = await author.agent.get("/api/v1/demandes").expect(200);
    expect(list[0]).toMatchObject({ id: body.id, Material: { materialID: material.materialID } });
  });

  it("lists each request with its author, technician and report", async () => {
    const { demande, author } = await filed();
    const tech = await signedIn("technicien");
    await tech.agent.post(`/api/v1/demandes/${demande.id}/take`).expect(200);
    await tech.agent
      .post(`/api/v1/demandes/${demande.id}/close`)
      .send({ context: "Barrette mémoire changée" })
      .expect(200);

    const { body: list } = await author.agent.get("/api/v1/demandes").expect(200);
    const item = list.find((d) => d.id === demande.id);
    expect(item.Compte).toMatchObject({ userId: author.compte.userId, Personne: { nom: "Test" } });
    expect(item.technicien).toMatchObject({ userId: tech.compte.userId, Personne: { nom: "Test" } });
    expect(item.Rapport).toMatchObject({
      context: "Barrette mémoire changée",
      Compte: { userId: tech.compte.userId },
    });
    expect(item.Compte).not.toHaveProperty("password");
    expect(item.technicien).not.toHaveProperty("password");
  });

  it("refuses equipment that does not exist", async () => {
    const author = await signedIn("utilisateur");
    await author.agent.post("/api/v1/demandes").send({ type: "Autre", materialID: 999999 }).expect(400);
    await author.agent.post("/api/v1/demandes").send({ type: "Autre", materialID: "pc" }).expect(400);
  });
});
