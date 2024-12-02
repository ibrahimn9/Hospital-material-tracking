const express = require("express");
const cookieParser = require("cookie-parser");
const jwt = require("jsonwebtoken");
const sequelize = require("../../config/database");
const { protect } = require("../../middlewares/authMiddleware");
const globalError = require("../../middlewares/errorMiddleware");
const { request, createAccount } = require("../helpers");

afterAll(() => sequelize.close());

const app = express();
app.use(cookieParser());
app.get("/any", protect, (req, res) => res.json({ username: req.user.username }));
app.use(globalError);

const tokenFor = (compte) => jwt.sign({ id: compte.userId }, process.env.JWT_SECRET_KEY);

describe("protect", () => {
  it("refuses a request without a session", async () => {
    await request(app).get("/any").expect(401);
  });

  it("refuses an invalid token instead of crashing", async () => {
    await request(app).get("/any").set("Cookie", "jwt=not-a-token").expect(401);
  });

  it("accepts the session cookie", async () => {
    const { compte } = await createAccount();
    const res = await request(app).get("/any").set("Cookie", `jwt=${tokenFor(compte)}`).expect(200);
    expect(res.body.username).toBe(compte.username);
  });
});
