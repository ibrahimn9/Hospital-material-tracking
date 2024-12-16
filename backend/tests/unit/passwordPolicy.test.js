const { passwordProblem } = require("../../utils/passwordPolicy");

describe("passwordProblem", () => {
  it.each(["court1", "sanschiffres", "12345678"])("refuses %s", (password) => {
    expect(passwordProblem(password)).toEqual(expect.any(String));
  });

  it("accepts letters and digits, 8 characters or more", () => {
    expect(passwordProblem("Matguard2024")).toBeNull();
  });
});
