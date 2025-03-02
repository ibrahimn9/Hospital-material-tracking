const sequelize = require("../../config/database");
const { Structure, Service, Bureau, Salle, Material } = require("../../models");
const { signedIn, createAccount, uniqueName } = require("../helpers");

afterAll(() => sequelize.close());

let admin;
beforeAll(async () => {
  admin = (await signedIn("admin")).agent;
});

const facility = async () => {
  const structure = await Structure.create({ structureName: uniqueName("Polyclinique Ouest") });
  const service = await Service.create({ serviceName: "Urgences", structureID: structure.structureID });
  const bureau = await Bureau.create({ bureauName: "Tri", servID: service.servID });
  const salle = await Salle.create({ salleName: "Box 1", bureauID: bureau.bureauID });
  return { structure, service, bureau, salle };
};

describe("place endpoints", () => {
  it("rename a place", async () => {
    const { bureau } = await facility();
    const res = await admin
      .put(`/api/v1/bureaux/${bureau.bureauID}`)
      .send({ bureauName: "Triage" })
      .expect(200);
    expect(res.body).toMatchObject({ bureauName: "Triage", servID: bureau.servID });
  });

  it("answer 404 for a place that does not exist", async () => {
    await admin.get("/api/v1/salles/999999").expect(404);
    await admin.put("/api/v1/services/999999").send({ serviceName: "X" }).expect(404);
    await admin.delete("/api/v1/structures/999999").expect(404);
  });

  it("refuse to delete a place that still holds something", async () => {
    const { structure, service, bureau, salle } = await facility();
    await admin.delete(`/api/v1/structures/${structure.structureID}`).expect(409);
    await admin.delete(`/api/v1/services/${service.servID}`).expect(409);
    await admin.delete(`/api/v1/bureaux/${bureau.bureauID}`).expect(409);

    const { compte } = await createAccount("technicien");
    await Material.create({
      type: "Ordinateur",
      materialName: "PC box",
      model: "HP",
      salleID: salle.salleID,
      stateID: 1,
      respID: compte.userId,
    });
    const res = await admin.delete(`/api/v1/salles/${salle.salleID}`).expect(409);
    expect(res.body.message).toMatch(/dépendent/);
  });

  it("delete an empty place", async () => {
    const structure = await Structure.create({ structureName: uniqueName("Annexe") });
    await admin.delete(`/api/v1/structures/${structure.structureID}`).expect(200);
  });

  it("refuse a second place with the same name in the same parent", async () => {
    const { structure, service } = await facility();
    const res = await admin
      .post("/api/v1/services")
      .send({ serviceName: "Urgences", structureID: structure.structureID })
      .expect(409);
    expect(res.body.message).toBe("Cet élément existe déjà.");
    await admin.post("/api/v1/structures").send({ structureName: structure.structureName }).expect(409);
    // The same name is fine under another parent.
    const other = await Service.create({ serviceName: "Radiologie", structureID: structure.structureID });
    await admin.post("/api/v1/bureaux").send({ bureauName: "Tri", servID: other.servID }).expect(201);
    await admin
      .put(`/api/v1/services/${other.servID}`)
      .send({ serviceName: service.serviceName })
      .expect(409);
  });

  it("refuse a reference to a place that does not exist", async () => {
    await admin.post("/api/v1/services").send({ serviceName: "Fantôme", structureID: 999999 }).expect(400);
  });
});

describe("place validation", () => {
  it("refuses a structure without a name", async () => {
    const res = await admin.post("/api/v1/structures").send({ structureName: "   " }).expect(400);
    expect(res.body.message).toMatch(/nom de la structure/);
  });

  it("refuses an id that is not a number", async () => {
    await admin.get("/api/v1/structures/abc").expect(400);
  });
});

describe("service validation", () => {
  it("refuses a missing name or parent", async () => {
    const res = await admin.post("/api/v1/services").send({ serviceName: "" }).expect(400);
    expect(res.body.message).toMatch(/La structure est invalide/);
  });
});

describe("office validation", () => {
  it("refuses a missing name or parent", async () => {
    const res = await admin.post("/api/v1/bureaux").send({ bureauName: "" }).expect(400);
    expect(res.body.message).toMatch(/Le service est invalide/);
  });
});

describe("room validation", () => {
  it("refuses a missing name or parent", async () => {
    const res = await admin.post("/api/v1/salles").send({ salleName: "" }).expect(400);
    expect(res.body.message).toMatch(/Le bureau est invalide/);
  });
});
