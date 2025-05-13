import { describe, expect, it } from "vitest";
import { locationOf } from "../location";
import { fullName } from "../people";

describe("locationOf", () => {
  it("names the room and the levels above it", () => {
    const material = {
      Salle: {
        salleName: "Salle 3",
        Bureau: {
          bureauName: "Accueil",
          Service: { serviceName: "Pédiatrie", Structure: { structureName: "Polyclinique" } },
        },
      },
    };
    expect(locationOf(material)).toEqual({ room: "Salle 3", path: "Polyclinique › Pédiatrie › Accueil" });
  });

  it("copes with an item that has no room", () => {
    expect(locationOf({})).toEqual({ room: "—", path: "" });
  });
});

describe("fullName", () => {
  it("prefers the person's name to the username", () => {
    expect(fullName({ username: "kbenali", Personne: { prenom: "Karim", nom: "Benali" } })).toBe(
      "Karim Benali",
    );
    expect(fullName({ username: "kbenali" })).toBe("kbenali");
    expect(fullName(null)).toBe("—");
  });
});
