const sequelize = require("../../config/database");
const { Type, State, Demande, Rapport } = require("../../models");
const { createAccount } = require("../helpers");

afterAll(() => sequelize.close());

describe("database constraints", () => {
  it("keeps account type and equipment state names unique", async () => {
    await expect(Type.create({ TypeName: "admin" })).rejects.toThrow(/Validation error|Duplicate/);
    await expect(State.create({ stateName: "actif" })).rejects.toThrow(/Validation error|Duplicate/);
  });

  it("allows a single report per request", async () => {
    const { compte } = await createAccount("technicien");
    const demande = await Demande.create({ idCompte: compte.userId, type: "Autre", desc: "Souris" });
    const report = { idCompte: compte.userId, idDemande: demande.id, context: "Remplacée" };
    await Rapport.create(report);
    await expect(Rapport.create(report)).rejects.toThrow(/Validation error|Duplicate/);
  });
});
