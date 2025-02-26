const { lastMonths } = require("../../controllers/dashboardController");

describe("lastMonths", () => {
  it("lists the months up to the current one, across years", () => {
    expect(lastMonths(3, new Date(Date.UTC(2024, 1, 29)))).toEqual(["2023-12", "2024-01", "2024-02"]);
  });
});
