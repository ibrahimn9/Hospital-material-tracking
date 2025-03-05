const { randomUUID } = require("crypto");
const { pinoHttp } = require("pino-http");
const logger = require("../utils/logger");

// A request id from a proxy is kept when it looks like one.
const VALID_ID = /^[\w-]{1,64}$/;

/**
 * Logs each request when it ends, under an id sent back in X-Request-Id so
 * a user's report can be matched with its log line. Handlers log through
 * req.log, which carries the id.
 */
module.exports = pinoHttp({
  logger,
  genReqId: (req, res) => {
    const incoming = req.headers["x-request-id"];
    const id = typeof incoming === "string" && VALID_ID.test(incoming) ? incoming : randomUUID();
    res.setHeader("X-Request-Id", id);
    return id;
  },
  customLogLevel: (req, res, err) =>
    err || res.statusCode >= 500 ? "error" : res.statusCode >= 400 ? "warn" : "info",
  autoLogging: { ignore: (req) => req.url === "/api/v1/health" },
});
