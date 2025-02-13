const sequelize = require("../../config/database");
const { Type, State } = require("../../models");

afterAll(() => sequelize.close());

describe("database constraints", () => {
  it("keeps account type and equipment state names unique", async () => {
    await expect(Type.create({ TypeName: "admin" })).rejects.toThrow(/Validation error|Duplicate/);
    await expect(State.create({ stateName: "actif" })).rejects.toThrow(/Validation error|Duplicate/);
  });
});
