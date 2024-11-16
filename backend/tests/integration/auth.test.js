const sequelize = require("../../config/database");
const { app, request, createAccount } = require("../helpers");

afterAll(() => sequelize.close());

describe("POST /api/v1/auth/login", () => {
  it("signs in with the right password", async () => {
    const { compte, password } = await createAccount("technicien");
    const res = await request(app)
      .post("/api/v1/auth/login")
      .send({ username: compte.username, password })
      .expect(200);
    expect(res.body.data.user).toMatchObject({ username: compte.username, type: "technicien" });
  });

  it("refuses a wrong password", async () => {
    const { compte } = await createAccount();
    await request(app)
      .post("/api/v1/auth/login")
      .send({ username: compte.username, password: "wrong-password" })
      .expect(401);
  });

  it("asks for both fields", async () => {
    await request(app).post("/api/v1/auth/login").send({ username: "someone" }).expect(400);
  });
});
