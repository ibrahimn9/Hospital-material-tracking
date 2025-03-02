const sequelize = require("../../config/database");
const { Compte, Personne } = require("../../models");
const { app, request, signedIn } = require("../helpers");

afterAll(() => sequelize.close());

describe("/api/v1/comptes", () => {
  it("refuses visitors without a session", async () => {
    await request(app).get("/api/v1/comptes").expect(401);
  });

  it("keeps the accounts to administrators", async () => {
    for (const type of ["utilisateur", "technicien"]) {
      const { agent } = await signedIn(type);
      await agent.get("/api/v1/comptes").expect(403);
    }
  });

  it("lists the accounts for an administrator", async () => {
    const { agent } = await signedIn("admin");
    await agent.get("/api/v1/comptes").expect(200);
  });

  it("never sends password hashes", async () => {
    const { agent } = await signedIn("admin");
    const list = await agent.get("/api/v1/comptes").expect(200);
    expect(list.body.length).toBeGreaterThan(0);
    list.body.forEach((compte) => expect(compte).not.toHaveProperty("password"));

    const created = await agent
      .post("/api/v1/comptes")
      .send({
        nom: "Saidi",
        prenom: "Omar",
        date_naissance: "1988-02-01",
        username: `omar_${Date.now()}`,
        password: "Secret12345",
        typeName: "technicien",
      })
      .expect(201);
    expect(created.body).not.toHaveProperty("password");
  });

  it("stores a hash when an account is created or its password changed", async () => {
    const { agent } = await signedIn("admin");
    const username = `hash_${Date.now()}`;
    const { body } = await agent
      .post("/api/v1/comptes")
      .send({
        username,
        password: "First12345",
        typeName: "utilisateur",
        nom: "Kaci",
        prenom: "Rym",
        date_naissance: "1995-05-05",
      })
      .expect(201);
    const stored = await Compte.scope("withPassword").findByPk(body.userId);
    expect(stored.password).not.toBe("First12345");
    await request(app).post("/api/v1/auth/login").send({ username, password: "First12345" }).expect(200);

    await Compte.findByPk(body.userId).then((c) => c.update({ password: "Second12345" }));
    await request(app).post("/api/v1/auth/login").send({ username, password: "Second12345" }).expect(200);
  });

  it("refuses a weak password", async () => {
    const { agent } = await signedIn("admin");
    await agent
      .post("/api/v1/comptes")
      .send({
        nom: "A",
        prenom: "B",
        date_naissance: "1990-01-01",
        username: `weak_${Date.now()}`,
        password: "123",
        typeName: "utilisateur",
      })
      .expect(400);
  });

  it("creates an account and its person together", async () => {
    const { agent } = await signedIn("admin");
    const res = await agent
      .post("/api/v1/comptes")
      .send({
        username: `rym_${Date.now()}`,
        password: "Secret12345",
        typeName: "technicien",
        nom: "Kaci",
        prenom: "Rym",
        date_naissance: "1995-05-05",
      })
      .expect(201);
    expect(res.body).toMatchObject({
      Personne: { nom: "Kaci", prenom: "Rym" },
      Type: { TypeName: "technicien" },
    });
  });

  it("rolls the person back when the account cannot be created", async () => {
    const { agent } = await signedIn("admin");
    const before = await Personne.count();
    await agent
      .post("/api/v1/comptes")
      .send({
        username: `x_${Date.now()}`,
        password: "123",
        typeName: "utilisateur",
        nom: "A",
        prenom: "B",
        date_naissance: "1990-01-01",
      })
      .expect(400);
    expect(await Personne.count()).toBe(before);
  });

  it("updates only the fields sent", async () => {
    const { agent } = await signedIn("admin");
    const { body } = await agent
      .post("/api/v1/comptes")
      .send({
        username: `edit_${Date.now()}`,
        password: "Secret12345",
        typeName: "utilisateur",
        nom: "Old",
        prenom: "Name",
        date_naissance: "1990-01-01",
      })
      .expect(201);
    const res = await agent
      .put(`/api/v1/comptes/${body.userId}`)
      .send({ nom: "New", typeName: "technicien" })
      .expect(200);
    expect(res.body).toMatchObject({
      username: body.username,
      Personne: { nom: "New", prenom: "Name" },
      Type: { TypeName: "technicien" },
    });
    await request(app)
      .post("/api/v1/auth/login")
      .send({ username: body.username, password: "Secret12345" })
      .expect(200);
  });

  it("does not let an administrator delete their own account", async () => {
    const { agent, compte } = await signedIn("admin");
    await agent.delete(`/api/v1/comptes/${compte.userId}`).expect(400);
  });

  it("ends the sessions of an account whose password changes", async () => {
    const { agent, compte } = await signedIn("utilisateur");
    await agent.get("/api/v1/auth/me").expect(200);
    await Compte.findByPk(compte.userId).then((c) => c.update({ password: "Renewed12345" }));
    const res = await agent.get("/api/v1/auth/me").expect(401);
    expect(res.body.message).toContain("Cette session a pris fin");
  });

  it("lets an administrator reset a password, ending the account's sessions", async () => {
    const admin = await signedIn("admin");
    const user = await signedIn("utilisateur");
    await admin.agent
      .put(`/api/v1/comptes/${user.compte.userId}`)
      .send({ password: "Reset12345" })
      .expect(200);
    await user.agent.get("/api/v1/auth/me").expect(401);
    await request(app)
      .post("/api/v1/auth/login")
      .send({ username: user.compte.username, password: "Reset12345" })
      .expect(200);
  });
});
