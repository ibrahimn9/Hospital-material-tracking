const sequelize = require("../../config/database");
const { readableByAllWritableByAdmins } = require("../accessCases");

afterAll(() => sequelize.close());

describe("/api/v1/structures", () => {
  readableByAllWritableByAdmins("/api/v1/structures", () => ({ structureName: "Polyclinique Est" }));
});
