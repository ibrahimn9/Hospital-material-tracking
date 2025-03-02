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

describe("POST /api/v1/comptes, account creation", () => {
  it("refuses visitors, who could otherwise make themselves administrators", async () => {
    await request(app).post("/api/v1/comptes").send(newUser()).expect(401);
  });

  it("refuses accounts that are not administrators", async () => {
    const { agent } = await signedIn("technicien");
    await agent.post("/api/v1/comptes").send(newUser()).expect(403);
  });

  it("lets an administrator create an account", async () => {
    const { agent } = await signedIn("admin");
    await agent.post("/api/v1/comptes").send(newUser("utilisateur")).expect(201);
  });
});

describe("account validation", () => {
  it("names every invalid field", async () => {
    const { agent } = await signedIn("admin");
    const res = await agent
      .post("/api/v1/comptes")
      .send({
        username: "a b",
        password: "Secret12345",
        typeName: "chef",
        nom: "",
        prenom: "X",
        date_naissance: "10/04/1992",
      })
      .expect(400);
    for (const part of ["nom d'utilisateur", "type de compte", "Le nom est requis", "date de naissance"]) {
      expect(res.body.message).toContain(part);
    }
  });
});
