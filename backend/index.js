const http = require("http");
const config = require("./config");

config.assertValid();

const app = require("./app");
const sequelize = require("./config/database");
const logger = require("./utils/logger");

const PORT = config.port;

// Start server and connect to database
const server = http.createServer(app);

sequelize
  .authenticate()
  .then(() => {
    logger.info("connected to the database");
    server.listen(PORT, () => {
      logger.info({ port: PORT, env: config.env }, "listening");
    });
  })
  .catch((error) => {
    logger.fatal({ err: error }, "cannot connect to the database");
    process.exitCode = 1;
  });

// Handle unhandled promise rejections
process.on("unhandledRejection", (err) => {
  logger.fatal({ err }, "unhandled rejection");
  server.close(() => {
    process.exit(1);
  });
});
