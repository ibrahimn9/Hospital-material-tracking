const config = require("../../config");

describe("config.problems", () => {
  const saved = { ...config.db, jwtSecret: config.jwtSecret, env: config.env };
  afterEach(() => {
    Object.assign(config.db, { host: saved.host, name: saved.name, user: saved.user });
    config.jwtSecret = saved.jwtSecret;
    config.env = saved.env;
  });

  it("names every missing setting", () => {
    config.db.host = undefined;
    config.jwtSecret = undefined;
    expect(config.problems()).toEqual(["DB_HOST is not set", "JWT_SECRET_KEY is not set"]);
  });

  it("wants a long secret in production", () => {
    config.env = "production";
    config.jwtSecret = "short";
    expect(config.problems()).toEqual(["JWT_SECRET_KEY must be at least 32 characters long in production"]);
  });

  it("is happy with a complete configuration", () => {
    config.jwtSecret = "x".repeat(40);
    expect(config.problems()).toEqual([]);
  });
});
