const sequelize = require("../../config/database");
const { Structure, Service, Bureau, Salle, Material } = require("../../models");
const { createAccount, signedIn, uniqueName } = require("../helpers");
const { readableByAllWritableByAdmins } = require("../accessCases");

afterAll(() => sequelize.close());

const salle = async () => {
  const { structureID } = await Structure.create({ structureName: uniqueName("Polyclinique") });
  const { servID } = await Service.create({ serviceName: "Pédiatrie", structureID });
  const { bureauID } = await Bureau.create({ bureauName: "Accueil", servID });
  return Salle.create({ salleName: "Salle 3", bureauID });
};

const material = async () => ({
  type: "Ordinateur",
  materialName: "PC accueil",
  model: "Dell OptiPlex 3080",
  stateID: 1,
  salleID: (await salle()).salleID,
  respID: (await createAccount("technicien")).compte.userId,
});

describe("/api/v1/materials", () => {
  readableByAllWritableByAdmins("/api/v1/materials", material);
});

describe("equipment fields", () => {
  it("ignores columns a request may not set", async () => {
    const { agent } = await signedIn("admin");
    const res = await agent
      .post("/api/v1/materials")
      .send({ ...(await material()), materialID: 4242, createdAt: "2000-01-01" })
      .expect(201);
    expect(res.body.materialID).not.toBe(4242);
    expect(new Date(res.body.createdAt).getFullYear()).toBeGreaterThan(2000);

    const updated = await agent
      .put(`/api/v1/materials/${res.body.materialID}`)
      .send({ stateID: 3, materialID: 1 })
      .expect(200);
    expect(updated.body).toMatchObject({ materialID: res.body.materialID, stateID: 3 });
  });

  it("answers 404 for equipment that does not exist", async () => {
    const { agent } = await signedIn("admin");
    await agent.get("/api/v1/materials/999999").expect(404);
    await agent.delete("/api/v1/materials/999999").expect(404);
  });
});

describe("equipment validation", () => {
  it("refuses an unknown type and missing references", async () => {
    const { agent } = await signedIn("admin");
    const res = await agent
      .post("/api/v1/materials")
      .send({ type: "Grille-pain", materialName: "PC", model: "X" })
      .expect(400);
    expect(res.body.message).toMatch(/type doit être/);
    expect(res.body.message).toMatch(/salle est invalide/);
  });

  it("lets an update change a single field", async () => {
    const { agent } = await signedIn("admin");
    const { body } = await agent
      .post("/api/v1/materials")
      .send(await material())
      .expect(201);
    await agent.put(`/api/v1/materials/${body.materialID}`).send({ stateID: 2 }).expect(200);
    await agent.put(`/api/v1/materials/${body.materialID}`).send({ type: "Toaster" }).expect(400);
  });

  it("clears the description with null, on create and on update", async () => {
    const { agent } = await signedIn("admin");
    const { body } = await agent
      .post("/api/v1/materials")
      .send({ ...(await material()), desc: null })
      .expect(201);
    await agent.put(`/api/v1/materials/${body.materialID}`).send({ desc: "Écran fissuré" }).expect(200);
    const res = await agent.put(`/api/v1/materials/${body.materialID}`).send({ desc: null }).expect(200);
    expect(res.body.desc).toBeNull();
    await agent
      .put(`/api/v1/materials/${body.materialID}`)
      .send({ desc: "x".repeat(256) })
      .expect(400);
  });
});

describe("equipment details", () => {
  it("shows where each item stands and who is in charge of it", async () => {
    const { agent } = await signedIn("utilisateur");
    const admin = await signedIn("admin");
    const body = await material();
    const { body: created } = await admin.agent.post("/api/v1/materials").send(body).expect(201);

    const { body: detail } = await agent.get(`/api/v1/materials/${created.materialID}`).expect(200);
    expect(detail.State.stateName).toBe("actif");
    expect(detail.Salle).toMatchObject({
      salleName: "Salle 3",
      Bureau: { bureauName: "Accueil", Service: { serviceName: "Pédiatrie" } },
    });
    expect(detail.Salle.Bureau.Service.Structure.structureName).toMatch(/^Polyclinique /);
    expect(detail.Compte).toMatchObject({ userId: body.respID, Personne: { nom: "Test" } });
    expect(detail.Compte).not.toHaveProperty("password");

    const { body: list } = await agent.get("/api/v1/materials").query({ salleID: body.salleID }).expect(200);
    expect(list.data.find((m) => m.materialID === created.materialID).Salle.salleName).toBe("Salle 3");
  });
});

describe("equipment filters", () => {
  let agent;
  let room;
  let other;
  beforeAll(async () => {
    agent = (await signedIn("utilisateur")).agent;
    room = await salle();
    other = await Salle.create({ salleName: "Salle 4", bureauID: room.bureauID });
    const { userId } = (await createAccount("technicien")).compte;
    const item = (fields) =>
      Material.create({
        type: "Ordinateur",
        model: "HP",
        stateID: 1,
        respID: userId,
        salleID: room.salleID,
        ...fields,
      });
    await item({ materialName: "PC triage" });
    await item({ materialName: "Imprimante 100% couleur", type: "Imprimante", stateID: 2 });
    await item({ materialName: "PC repos", salleID: other.salleID, desc: "Écran fissuré" });
  });

  const names = async (query) => {
    const { body } = await agent.get("/api/v1/materials").query(query).expect(200);
    return body.data.map((m) => m.materialName).sort();
  };

  it("filters by place, from the room up to the structure", async () => {
    const { structureID } = await Service.findByPk((await Bureau.findByPk(room.bureauID)).servID);
    expect(await names({ structureID })).toEqual(["Imprimante 100% couleur", "PC repos", "PC triage"]);
    expect(await names({ bureauID: room.bureauID })).toHaveLength(3);
    expect(await names({ salleID: other.salleID })).toEqual(["PC repos"]);
  });

  it("filters by state, type and text", async () => {
    const bureauID = room.bureauID;
    expect(await names({ bureauID, stateID: 2 })).toEqual(["Imprimante 100% couleur"]);
    expect(await names({ bureauID, type: "Ordinateur" })).toEqual(["PC repos", "PC triage"]);
    expect(await names({ bureauID, q: "fissuré" })).toEqual(["PC repos"]);
    expect(await names({ bureauID, q: "100%" })).toEqual(["Imprimante 100% couleur"]);
    expect(await names({ bureauID, q: "0% " })).toEqual(["Imprimante 100% couleur"]);
    expect(await names({ bureauID, q: "_" })).toEqual([]);
  });

  it("filters by the account in charge", async () => {
    const { userId } = (await createAccount("utilisateur")).compte;
    await Material.create({
      type: "Autre",
      materialName: "Onduleur",
      model: "APC",
      stateID: 1,
      respID: userId,
      salleID: room.salleID,
    });
    expect(await names({ respID: userId })).toEqual(["Onduleur"]);
    await agent.get("/api/v1/materials").query({ respID: "moi" }).expect(400);
  });

  it("refuses a filter that is not valid", async () => {
    const res = await agent.get("/api/v1/materials").query({ stateID: "actif", type: "Fax" }).expect(400);
    expect(res.body.message).toContain("stateID");
    expect(res.body.message).toContain("Le type doit être");
  });
});

describe("equipment pages", () => {
  it("sends one page with the total", async () => {
    const { agent } = await signedIn("utilisateur");
    const room = await salle();
    const { userId } = (await createAccount("technicien")).compte;
    for (const name of ["C", "A", "B"]) {
      await Material.create({
        type: "Autre",
        materialName: name,
        model: "X",
        stateID: 1,
        respID: userId,
        salleID: room.salleID,
      });
    }
    const first = await agent
      .get("/api/v1/materials")
      .query({ salleID: room.salleID, pageSize: 2 })
      .expect(200);
    expect(first.body.data.map((m) => m.materialName)).toEqual(["A", "B"]);
    expect(first.body.meta).toEqual({ page: 1, pageSize: 2, total: 3, pages: 2 });
    const second = await agent
      .get("/api/v1/materials")
      .query({ salleID: room.salleID, pageSize: 2, page: 2 })
      .expect(200);
    expect(second.body.data.map((m) => m.materialName)).toEqual(["C"]);
    await agent.get("/api/v1/materials").query({ pageSize: 500 }).expect(400);
  });
});

describe("equipment history", () => {
  it("lists the requests on an item with their technician and report", async () => {
    const tech = await signedIn("technicien");
    const room = await salle();
    const item = await Material.create({
      type: "Imprimante",
      materialName: "Laser",
      model: "M1",
      stateID: 1,
      respID: tech.compte.userId,
      salleID: room.salleID,
    });
    const author = await signedIn("utilisateur");
    const file = async (desc) =>
      (
        await author.agent
          .post("/api/v1/demandes")
          .send({ type: "Imprimante", desc, materialID: item.materialID })
          .expect(201)
      ).body;
    const first = await file("Bourrage");
    await tech.agent.post(`/api/v1/demandes/${first.id}/take`).expect(200);
    await tech.agent
      .post(`/api/v1/demandes/${first.id}/close`)
      .send({ context: "Rouleau changé" })
      .expect(200);
    const second = await file("Traces");

    const { body } = await tech.agent.get(`/api/v1/materials/${item.materialID}/history`).expect(200);
    expect(body.map((d) => d.id)).toEqual([second.id, first.id]);
    expect(body[1]).toMatchObject({
      status: "terminee",
      technicien: { userId: tech.compte.userId },
      Rapport: { context: "Rouleau changé" },
    });
    expect(body[0]).toMatchObject({ status: "en_attente", Rapport: null });

    await author.agent.get(`/api/v1/materials/${item.materialID}/history`).expect(403);
    await tech.agent.get("/api/v1/materials/999999/history").expect(404);
  });
});

describe("equipment export", () => {
  it("sends the filtered inventory as a CSV file", async () => {
    const tech = await signedIn("technicien");
    const room = await salle();
    await Material.create({
      type: "Ordinateur",
      materialName: "PC; accueil",
      model: "=1+1",
      stateID: 2,
      respID: tech.compte.userId,
      salleID: room.salleID,
    });
    const res = await tech.agent.get("/api/v1/materials/export").query({ salleID: room.salleID }).expect(200);
    expect(res.headers["content-type"]).toBe("text/csv; charset=utf-8");
    expect(res.headers["content-disposition"]).toMatch(
      /^attachment; filename="inventaire-\d{4}-\d{2}-\d{2}\.csv"$/,
    );
    const lines = res.text
      .replace(/^\uFEFF/, "")
      .trim()
      .split("\r\n");
    expect(lines[0]).toBe("ID;Nom;Type;Modèle;État;Structure;Service;Bureau;Salle;Responsable;Description");
    expect(lines).toHaveLength(2);
    expect(lines[1]).toMatch(
      /;"PC; accueil";Ordinateur;'=1\+1;endommagé;Polyclinique [^;]+;Pédiatrie;Accueil;Salle 3;N\d+ Test;$/,
    );
  });

  it("keeps the export to staff", async () => {
    const { agent } = await signedIn("utilisateur");
    await agent.get("/api/v1/materials/export").expect(403);
  });
});
