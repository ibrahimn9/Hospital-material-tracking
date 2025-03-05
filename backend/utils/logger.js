const { pino } = require("pino");
const config = require("../config");

/**
 * The API's logger: one JSON line per event, ready for a log collector; in
 * development, coloured lines. The tests keep quiet unless LOG_LEVEL says.
 */
const logger = pino({
  level: config.logLevel,
  // Sessions and passwords never reach the logs.
  redact: ["req.headers.cookie", "req.headers.authorization", 'res.headers["set-cookie"]', "password"],
  transport:
    config.env === "development"
      ? { target: "pino-pretty", options: { translateTime: "SYS:HH:MM:ss" } }
      : undefined,
});

module.exports = logger;
