const http = require("http");
const config = require("./config");

config.assertValid();

const app = require("./app");
const sequelize = require("./config/database");
const logger = require("./utils/logger");
const retry = require("./utils/retry");

const server = http.createServer(app);

/**
 * Waits for the database, which may start after the API (docker compose),
 * then accepts connections.
 */
const start = async () => {
  await retry(() => sequelize.authenticate(), {
    attempts: config.dbConnectAttempts,
    delayMs: 1000,
    onRetry: (error, attempt, waitMs) =>
      logger.warn({ err: error, attempt, waitMs }, "database not reachable yet, retrying"),
  });
  logger.info("connected to the database");
  server.listen(config.port, () => logger.info({ port: config.port, env: config.env }, "listening"));
};

/**
 * Stops taking connections, lets the requests under way finish, closes the
 * database pool and exits; gives up after 10 seconds.
 * @param {string} reason
 * @param {number} [exitCode]
 */
const shutdown = (reason, exitCode = 0) => {
  logger.info({ reason }, "shutting down");
  setTimeout(() => {
    logger.error("requests still running after 10 s, exiting anyway");
    process.exit(1);
  }, 10000).unref();
  server.close(() => {
    sequelize.close().finally(() => process.exit(exitCode));
  });
  // Idle keep-alive connections would hold server.close() open.
  server.closeIdleConnections();
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
process.on("unhandledRejection", (err) => {
  logger.fatal({ err }, "unhandled rejection");
  shutdown("unhandled rejection", 1);
});

start().catch((error) => {
  logger.fatal({ err: error }, "cannot connect to the database");
  process.exit(1);
});
