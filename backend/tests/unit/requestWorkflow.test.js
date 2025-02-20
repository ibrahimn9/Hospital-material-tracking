const { transition, STATUSES } = require("../../utils/requestWorkflow");

describe("request workflow", () => {
  it("moves a request along its allowed paths", () => {
    expect(transition("en_attente", "take")).toBe("en_cours");
    expect(transition("en_cours", "close")).toBe("terminee");
    expect(transition("en_attente", "reject")).toBe("rejetee");
    expect(transition("en_cours", "reject")).toBe("rejetee");
  });

  it("refuses every other move with a 409", () => {
    for (const [status, action] of [
      ["en_attente", "close"],
      ["en_cours", "take"],
      ["terminee", "reject"],
      ["terminee", "take"],
      ["rejetee", "close"],
    ]) {
      expect(() => transition(status, action)).toThrow(expect.objectContaining({ statusCode: 409 }));
    }
    expect(() => transition("terminee", "take")).toThrow("« Terminée »");
  });

  it("names every status", () => {
    expect(Object.keys(STATUSES)).toEqual(["en_attente", "en_cours", "terminee", "rejetee"]);
  });

  it("fails loudly on an action it does not know", () => {
    expect(() => transition("en_attente", "archive")).toThrow(/Unknown request action/);
  });
});
