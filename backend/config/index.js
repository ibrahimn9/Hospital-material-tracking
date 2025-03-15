const path = require("path");

// Local development reads backend/.env; in production the variables come
// from the environment and the file does not exist.
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });

const env = process.env;

const config = {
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
  // fatal, error, warn, info, debug, trace or silent.
  logLevel: env.LOG_LEVEL || (env.NODE_ENV === "test" ? "silent" : "info"),
  // Lifetime of a session, in hours.
  sessionHours: Number(env.SESSION_HOURS) || 24,
  // Tries to reach the database at start, about 1, 2, 4, 5, 5… seconds apart.
  dbConnectAttempts: Number(env.DB_CONNECT_ATTEMPTS) || 10,
  // Sign-in attempts allowed per IP address in 15 minutes.
  loginAttempts: Number(env.LOGIN_ATTEMPTS) || 10,
  // Proxies in front of the API (nginx in docker-compose.prod.yml): the
  // client address used for rate limiting is read from X-Forwarded-For past
  // that many hops. 0 when the API faces the clients directly.
  trustProxy: Number(env.TRUST_PROXY) || 0,
  // Origins of the web app allowed to call the API with the session cookie.
  corsOrigins: (env.CORS_ORIGINS || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean),
};

/**
 * The settings the API cannot run without, as a list of problems (empty
 * when everything is set). index.js and the scripts stop on the first run.
 */
config.problems = () => {
  const problems = [];
  for (const [name, value] of [
    ["DB_HOST", config.db.host],
    ["DB_NAME", config.db.name],
    ["DB_USER", config.db.user],
    ["JWT_SECRET_KEY", config.jwtSecret],
  ]) {
    if (!value) problems.push(`${name} is not set`);
  }
  if (config.env === "production" && config.jwtSecret && config.jwtSecret.length < 32) {
    problems.push("JWT_SECRET_KEY must be at least 32 characters long in production");
  }
  return problems;
};

/** Stops the process with a readable message when a setting is missing. */
config.assertValid = () => {
  const problems = config.problems();
  if (problems.length > 0) {
    console.error(`Invalid configuration (see backend/.env.example):\n- ${problems.join("\n- ")}`);
    process.exit(1);
  }
};

module.exports = config;
