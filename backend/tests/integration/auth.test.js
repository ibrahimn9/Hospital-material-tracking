const sequelize = require("../../config/database");
const { app, request, createAccount, signedIn } = require("../helpers");

afterAll(() => sequelize.close());

describe("POST /api/v1/auth/login", () => {
  it("signs in with the right password", async () => {
    const { compte, password } = await createAccount("technicien");
    const res = await request(app)
      .post("/api/v1/auth/login")
      .send({ username: compte.username, password })
      .expect(200);
    expect(res.body.data.user).toMatchObject({ username: compte.username, type: "technicien", nom: "Test" });
  });

  it("keeps the session in an httpOnly cookie that expires", async () => {
    const { compte, password } = await createAccount();
    const res = await request(app)
      .post("/api/v1/auth/login")
      .send({ username: compte.username, password })
      .expect(200);
    const cookies = /** @type {string[]} */ (/** @type {unknown} */ (res.headers["set-cookie"]));
    const cookie = cookies.find((c) => c.startsWith("jwt="));
    expect(cookie).toMatch(/HttpOnly/);
    expect(cookie).toMatch(/SameSite=Lax/);
    expect(cookie).toMatch(/Max-Age=86400/);
    expect(res.body).not.toHaveProperty("token");
  });

  it("opens a session for an account without personal details", async () => {
    const { compte, password } = await createAccount("utilisateur", { persID: null });
    const res = await request(app)
      .post("/api/v1/auth/login")
      .send({ username: compte.username, password })
      .expect(200);
    expect(res.body.status).toBe("success");
  });

  it("refuses a wrong password", async () => {
    const { compte } = await createAccount();
    await request(app)
      .post("/api/v1/auth/login")
      .send({ username: compte.username, password: "wrong-password" })
      .expect(401);
  });

  it("asks for both fields", async () => {
    const res = await request(app).post("/api/v1/auth/login").send({ username: "someone" }).expect(400);
    expect(res.body.message).toBe("Le mot de passe est requis.");
  });

  it("refuses credentials that are not strings", async () => {
    await request(app)
      .post("/api/v1/auth/login")
      .send({ username: { $gt: "" }, password: ["x"] })
      .expect(400);
  });
});

describe("GET /api/v1/auth/me", () => {
  it("describes the account of the session", async () => {
    const { agent, compte } = await signedIn("technicien");
    const res = await agent.get("/api/v1/auth/me").expect(200);
    expect(res.body.data.user).toMatchObject({
      id: compte.userId,
      username: compte.username,
      type: "technicien",
      nom: "Test",
    });
  });

  it("answers 401 without a session", async () => {
    await request(app).get("/api/v1/auth/me").expect(401);
  });
});

describe("POST /api/v1/auth/logout", () => {
  it("ends the session", async () => {
    const { agent } = await signedIn();
    await agent.post("/api/v1/auth/logout").expect(204);
    await agent.get("/api/v1/auth/me").expect(401);
  });
});

describe("PATCH /api/v1/auth/password", () => {
  it("changes the password and keeps this session open", async () => {
    const { agent, compte } = await signedIn("utilisateur");
    const other = request.agent(app);
    await other
      .post("/api/v1/auth/login")
      .send({ username: compte.username, password: "Secret12345" })
      .expect(200);

    await agent
      .patch("/api/v1/auth/password")
      .send({ currentPassword: "Secret12345", newPassword: "Changed12345" })
      .expect(204);
    await agent.get("/api/v1/auth/me").expect(200);
    await other.get("/api/v1/auth/me").expect(401);
    await request(app)
      .post("/api/v1/auth/login")
      .send({ username: compte.username, password: "Changed12345" })
      .expect(200);
  });

  it("asks for the current password", async () => {
    const { agent } = await signedIn("utilisateur");
    const res = await agent
      .patch("/api/v1/auth/password")
      .send({ currentPassword: "Wrong12345", newPassword: "Changed12345" })
      .expect(400);
    expect(res.body.message).toBe("Le mot de passe actuel est incorrect.");
  });

  it("applies the password policy", async () => {
    const { agent } = await signedIn("utilisateur");
    await agent
      .patch("/api/v1/auth/password")
      .send({ currentPassword: "Secret12345", newPassword: "short" })
      .expect(400);
  });
});

describe("PATCH /api/v1/auth/profile", () => {
  it("changes only the name fields sent", async () => {
    const { agent } = await signedIn("technicien");
    const res = await agent
      .patch("/api/v1/auth/profile")
      .send({ nom: "Benali", username: "taken" })
      .expect(200);
    expect(res.body.data.user).toMatchObject({ nom: "Benali", prenom: expect.stringMatching(/^N\d+$/) });
    expect(res.body.data.user.username).not.toBe("taken");
  });

  it("refuses an empty name", async () => {
    const { agent } = await signedIn("technicien");
    await agent.patch("/api/v1/auth/profile").send({ prenom: "  " }).expect(400);
  });

  it("explains that an account without a person cannot edit its name", async () => {
    const { compte, password } = await createAccount("utilisateur", { persID: null });
    const agent = request.agent(app);
    await agent.post("/api/v1/auth/login").send({ username: compte.username, password }).expect(200);
    const res = await agent.patch("/api/v1/auth/profile").send({ nom: "Haddad" }).expect(400);
    expect(res.body.message).toContain("fiche personnelle");
  });
});
