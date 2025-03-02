const sequelize = require("../../config/database");
const { uniqueName } = require("../helpers");
const { Structure, Service, Bureau } = require("../../models");
const { readableByAllWritableByAdmins } = require("../accessCases");

afterAll(() => sequelize.close());

const service = async () => {
  const { structureID } = await Structure.create({ structureName: uniqueName("Polyclinique") });
  return Service.create({ serviceName: "Pédiatrie", structureID });
};

describe("/api/v1/bureaux", () => {
  readableByAllWritableByAdmins("/api/v1/bureaux", async () => ({
    bureauName: "Accueil",
    servID: (await service()).servID,
  }));
});
