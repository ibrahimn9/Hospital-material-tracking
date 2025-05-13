import { describe, expect, it } from "vitest";
import { fileNameOf } from "../download";

describe("fileNameOf", () => {
  it("takes the name a response suggests", () => {
    const headers = { "content-disposition": 'attachment; filename="inventaire-2025-04-14.csv"' };
    expect(fileNameOf(headers, "x.csv")).toBe("inventaire-2025-04-14.csv");
  });

  it("decodes an encoded name", () => {
    const headers = { "content-disposition": "attachment; filename*=UTF-8''inventaire%20%C3%A9t%C3%A9.csv" };
    expect(fileNameOf(headers, "x.csv")).toBe("inventaire été.csv");
  });

  it("falls back when the header is missing or out of reach", () => {
    expect(fileNameOf({}, "inventaire.csv")).toBe("inventaire.csv");
    expect(fileNameOf(undefined, "inventaire.csv")).toBe("inventaire.csv");
  });
});
