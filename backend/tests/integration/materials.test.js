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
