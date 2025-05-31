import { afterEach, describe, expect, it, vi } from "vitest";
import { fileNameOf, saveFile } from "../download";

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

describe("saveFile", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    delete URL.createObjectURL;
    delete URL.revokeObjectURL;
  });

  it("clicks a link to the file under its name, then lets the file go", () => {
    // jsdom has no object URLs: stand in for them.
    URL.createObjectURL = vi.fn(() => "blob:inventaire");
    URL.revokeObjectURL = vi.fn();
    const clicked = [];
    vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(function () {
      clicked.push({ href: this.href, download: this.download, inPage: document.body.contains(this) });
    });

    const blob = new Blob(["nom;type"], { type: "text/csv" });
    saveFile(blob, "inventaire.csv");

    expect(URL.createObjectURL).toHaveBeenCalledWith(blob);
    expect(clicked).toEqual([{ href: "blob:inventaire", download: "inventaire.csv", inPage: true }]);
    expect(document.querySelector("a[download]")).toBeNull();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:inventaire");
  });
});
