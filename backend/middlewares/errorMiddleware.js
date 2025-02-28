const logger = require("../utils/logger");
const config = require("../config");

/**
 * Turns any error into a status and a message safe to show: the errors the
 * API raises on purpose keep theirs, database errors get a 4xx that says
 * what was wrong, anything else is a 500 with a generic message.
 */
const normalize = (err) => {
  if (err.isOperational) return { statusCode: err.statusCode, message: err.message };

  switch (err.name) {
    case "SequelizeValidationError":
      return { statusCode: 400, message: err.errors.map((e) => e.message).join(" ") };
    case "SequelizeUniqueConstraintError":
      return { statusCode: 409, message: "Cet élément existe déjà." };
    case "SequelizeForeignKeyConstraintError":
      // A row still pointing at it (delete) or a reference to nothing (insert).
      return err.sql && /^\s*DELETE/i.test(err.sql)
        ? { statusCode: 409, message: "Impossible de supprimer : d'autres éléments en dépendent." }
        : { statusCode: 400, message: "Un élément référencé n'existe pas." };
    case "SequelizeDatabaseError":
      return { statusCode: 400, message: "Requête invalide." };
    default:
      break;
  }
  if (err.type === "entity.parse.failed") return { statusCode: 400, message: "Corps JSON invalide." };
  if (err.type === "entity.too.large") return { statusCode: 413, message: "Requête trop volumineuse." };
  return { statusCode: 500, message: "Erreur interne du serveur." };
};

// eslint-disable-next-line no-unused-vars
module.exports = (err, req, res, next) => {
  const { statusCode, message } = normalize(err);
  // pino-http logs the response; this adds the cause of a server error.
  if (statusCode >= 500) (req.log || logger).error({ err }, "request failed");

  const body = { status: statusCode < 500 ? "fail" : "error", message };
  if (config.env === "development") body.stack = err.stack;
  res.status(statusCode).json(body);
};

module.exports.normalize = normalize;
