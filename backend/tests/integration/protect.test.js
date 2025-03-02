const express = require("express");
const cookieParser = require("cookie-parser");
const jwt = require("jsonwebtoken");
const sequelize = require("../../config/database");
const { protect, restrictTo } = require("../../middlewares/authMiddleware");
const globalError = require("../../middlewares/errorMiddleware");
const { request, createAccount } = require("../helpers");

afterAll(() => sequelize.close());

const app = express();
app.use(cookieParser());
app.get("/any", protect, (req, res) => res.json({ username: req.user.username }));
app.get("/admin", protect, restrictTo("admin"), (req, res) => res.json({ ok: true }));
app.use(globalError);

const tokenFor = (compte) =>
  jwt.sign({ id: compte.userId, v: compte.tokenVersion }, require("../../config").jwtSecret);

describe("protect", () => {
  it("refuses a request without a session", async () => {
    await request(app).get("/any").expect(401);
  });

  it("refuses an invalid token instead of crashing", async () => {
    await request(app).get("/any").set("Cookie", "jwt=not-a-token").expect(401);
  });

  it("accepts the session cookie", async () => {
    const { compte } = await createAccount();
    const res = await request(app)
      .get("/any")
      .set("Cookie", `jwt=${tokenFor(compte)}`)
      .expect(200);
    expect(res.body.username).toBe(compte.username);
  });
});

describe("restrictTo", () => {
  it("refuses other account types", async () => {
    const { compte } = await createAccount("technicien");
    await request(app)
      .get("/admin")
      .set("Cookie", `jwt=${tokenFor(compte)}`)
      .expect(403);
  });

  it("lets the right type through", async () => {
    const { compte } = await createAccount("admin");
    await request(app)
      .get("/admin")
      .set("Cookie", `jwt=${tokenFor(compte)}`)
      .expect(200);
  });
});
