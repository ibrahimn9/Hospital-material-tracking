const sequelize = require("../../config/database");
const { uniqueName } = require("../helpers");
const { Structure, Service, Bureau } = require("../../models");
const { readableByAllWritableByAdmins } = require("../accessCases");

afterAll(() => sequelize.close());

const bureau = async () => {
  const { structureID } = await Structure.create({ structureName: uniqueName("Polyclinique") });
  const { servID } = await Service.create({ serviceName: "Pédiatrie", structureID });
  return Bureau.create({ bureauName: "Accueil", servID });
};

describe("/api/v1/salles", () => {
  readableByAllWritableByAdmins("/api/v1/salles", async () => ({
    salleName: "Salle 3",
    bureauID: (await bureau()).bureauID,
  }));
});
