const sequelize = require("../../config/database");
const { Structure, Service, Bureau } = require("../../models");
const { readableByAllWritableByAdmins } = require("../accessCases");

afterAll(() => sequelize.close());

const structure = () => Structure.create({ structureName: "Polyclinique" });

describe("/api/v1/services", () => {
  readableByAllWritableByAdmins("/api/v1/services", async () => ({ serviceName: "Pédiatrie", structureID: (await structure()).structureID }));
});
