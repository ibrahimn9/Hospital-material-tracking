const path = require("path");

// Local development reads backend/.env; in production the variables come
// from the environment and the file does not exist.
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const env = process.env;

module.exports = {
  env: env.NODE_ENV || "development",
  port: Number(env.PORT) || 3000,
  db: {
    host: env.DB_HOST,
    port: Number(env.DB_PORT) || 3306,
    // The tests drop and recreate their database: never the real one.
    name: env.NODE_ENV === "test" ? env.TEST_DB_NAME || "matguard_test" : env.DB_NAME,
    user: env.DB_USER,
    password: env.DB_PASSWORD,
  },
  jwtSecret: env.JWT_SECRET_KEY,
  // Origins of the web app allowed to call the API with the session cookie.
  corsOrigins: (env.CORS_ORIGINS || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
};
