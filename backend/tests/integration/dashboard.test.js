const sequelize = require("../../config/database");
const { Structure, Service, Bureau, Salle, Material } = require("../../models");
const { app, request, signedIn, createAccount, uniqueName } = require("../helpers");

afterAll(() => sequelize.close());

const dashboard = async (agent) => (await agent.get("/api/v1/dashboard").expect(200)).body;

describe("GET /api/v1/dashboard", () => {
  it("refuses visitors without a session", async () => {
    await request(app).get("/api/v1/dashboard").expect(401);
  });

  it("counts the equipment by state, type and structure", async () => {
    const { agent } = await signedIn("utilisateur");
    const before = await dashboard(agent);

    const structure = await Structure.create({ structureName: uniqueName("Centre") });
    const empty = await Structure.create({ structureName: uniqueName("Annexe vide") });
    const { servID } = await Service.create({ serviceName: "Labo", structureID: structure.structureID });
    const { bureauID } = await Bureau.create({ bureauName: "B1", servID });
    const { salleID } = await Salle.create({ salleName: "S1", bureauID });
    const { userId } = (await createAccount("technicien")).compte;
    const item = (type, stateID) => Material.create({ type, materialName: "X", model: "Y", stateID, salleID, respID: userId });
    await item("Imprimante", 2);
    await item("Imprimante", 1);
    await item("Autre", 2);

    const { materials } = await dashboard(agent);
    expect(materials.total).toBe(before.materials.total + 3);
    const byState = (id) => materials.byState.find((row) => row.stateID === id).count - before.materials.byState.find((row) => row.stateID === id).count;
    expect(byState(2)).toBe(2);
    expect(byState(1)).toBe(1);
    expect(materials.byState.map((row) => row.stateName)).toEqual(["actif", "endommagé", "maintenance"]);
    const byType = (type) =>
      materials.byType.find((row) => row.type === type).count - (before.materials.byType.find((row) => row.type === type)?.count || 0);
    expect(byType("Imprimante")).toBe(2);
    expect(materials.byStructure).toEqual(
      expect.arrayContaining([
        { structureID: structure.structureID, structureName: structure.structureName, count: 3 },
        { structureID: empty.structureID, structureName: empty.structureName, count: 0 },
      ]),
    );
  });
});
