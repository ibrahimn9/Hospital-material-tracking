const sequelize = require("../../config/database");
const { Structure, Service, Bureau, Salle } = require("../../models");
const { createAccount } = require("../helpers");
const { readableByAllWritableByAdmins } = require("../accessCases");

afterAll(() => sequelize.close());

const salle = async () => {
  const { structureID } = await Structure.create({ structureName: "Polyclinique" });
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

describe("/api/v1/material/materials", () => {
  readableByAllWritableByAdmins("/api/v1/material/materials", material);
});

describe("equipment fields", () => {
  it("ignores columns a request may not set", async () => {
    const { signedIn } = require("../helpers");
    const { agent } = await signedIn("admin");
    const res = await agent
      .post("/api/v1/material/materials")
      .send({ ...(await material()), materialID: 4242, createdAt: "2000-01-01" })
      .expect(201);
    expect(res.body.materialID).not.toBe(4242);
    expect(new Date(res.body.createdAt).getFullYear()).toBeGreaterThan(2000);

    const updated = await agent
      .put(`/api/v1/material/materials/${res.body.materialID}`)
      .send({ stateID: 3, materialID: 1 })
      .expect(200);
    expect(updated.body).toMatchObject({ materialID: res.body.materialID, stateID: 3 });
  });

  it("answers 404 for equipment that does not exist", async () => {
    const { signedIn } = require("../helpers");
    const { agent } = await signedIn("admin");
    await agent.get("/api/v1/material/materials/999999").expect(404);
    await agent.delete("/api/v1/material/materials/999999").expect(404);
  });
});

describe("equipment validation", () => {
  it("refuses an unknown type and missing references", async () => {
    const { signedIn } = require("../helpers");
    const { agent } = await signedIn("admin");
    const res = await agent
      .post("/api/v1/material/materials")
      .send({ type: "Grille-pain", materialName: "PC", model: "X" })
      .expect(400);
    expect(res.body.message).toMatch(/type doit être/);
    expect(res.body.message).toMatch(/salle est invalide/);
  });

  it("lets an update change a single field", async () => {
    const { signedIn } = require("../helpers");
    const { agent } = await signedIn("admin");
    const { body } = await agent.post("/api/v1/material/materials").send(await material()).expect(201);
    await agent.put(`/api/v1/material/materials/${body.materialID}`).send({ stateID: 2 }).expect(200);
    await agent.put(`/api/v1/material/materials/${body.materialID}`).send({ type: "Toaster" }).expect(400);
  });
});
