const { field, toCsv } = require("../../utils/csv");

describe("csv", () => {
  it("leaves plain values as they are", () => {
    expect(field("Imprimante")).toBe("Imprimante");
    expect(field(42)).toBe("42");
    expect(field(null)).toBe("");
  });

  it("quotes separators, quotes and line breaks", () => {
    expect(field("HP; série 400")).toBe('"HP; série 400"');
    expect(field('écran "16 pouces"')).toBe('"écran ""16 pouces"""');
    expect(field("ligne 1\nligne 2")).toBe('"ligne 1\nligne 2"');
  });

  it("keeps a spreadsheet from running a cell as a formula", () => {
    expect(field('=HYPERLINK("x")')).toBe('"\'=HYPERLINK(""x"")"');
    expect(field("-5")).toBe("'-5");
    expect(field("@cmd")).toBe("'@cmd");
  });

  it("writes a document Excel opens in French", () => {
    expect(toCsv(["Nom", "État"], [["PC", "actif"]])).toBe("\uFEFFNom;État\r\nPC;actif\r\n");
  });
});
