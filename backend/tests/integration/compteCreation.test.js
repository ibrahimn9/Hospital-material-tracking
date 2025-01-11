const sequelize = require("../../config/database");
const { app, request, signedIn } = require("../helpers");

afterAll(() => sequelize.close());

let n = 0;
const newUser = (typeName = "admin") => {
  n += 1;
  return {
    nom: "Mansouri",
    prenom: "Lina",
    date_naissance: "1992-04-10",
    username: `lina${n}_${Date.now()}`,
    password: "Secret12345",
    typeName,
  };
};

describe("POST /api/v1/compte, account creation", () => {
  it("refuses visitors, who could otherwise make themselves administrators", async () => {
    await request(app).post("/api/v1/compte").send(newUser()).expect(401);
  });

  it("refuses accounts that are not administrators", async () => {
    const { agent } = await signedIn("technicien");
    await agent.post("/api/v1/compte").send(newUser()).expect(403);
  });

  it("lets an administrator create an account", async () => {
    const { agent } = await signedIn("admin");
    await agent.post("/api/v1/compte").send(newUser("utilisateur")).expect(201);
  });
});
