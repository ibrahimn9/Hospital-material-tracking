const sequelize = require("../../config/database");
const { readableByAllWritableByAdmins } = require("../accessCases");
const { uniqueName } = require("../helpers");

afterAll(() => sequelize.close());

describe("/api/v1/structures", () => {
  readableByAllWritableByAdmins("/api/v1/structures", () => ({
    structureName: uniqueName("Polyclinique Est"),
  }));
});
