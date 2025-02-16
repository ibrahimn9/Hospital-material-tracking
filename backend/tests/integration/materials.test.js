const sequelize = require("../../config/database");
const { Structure, Service, Bureau, Salle } = require("../../models");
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
    const { body } = await agent.post("/api/v1/materials").send(await material()).expect(201);
    await agent.put(`/api/v1/materials/${body.materialID}`).send({ stateID: 2 }).expect(200);
    await agent.put(`/api/v1/materials/${body.materialID}`).send({ type: "Toaster" }).expect(400);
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
    expect(detail.Salle).toMatchObject({ salleName: "Salle 3", Bureau: { bureauName: "Accueil", Service: { serviceName: "Pédiatrie" } } });
    expect(detail.Salle.Bureau.Service.Structure.structureName).toMatch(/^Polyclinique /);
    expect(detail.Compte).toMatchObject({ userId: body.respID, Personne: { nom: "Test" } });
    expect(detail.Compte).not.toHaveProperty("password");

    const { body: list } = await agent.get("/api/v1/materials").expect(200);
    expect(list.find((m) => m.materialID === created.materialID).Salle.salleName).toBe("Salle 3");
  });
});
