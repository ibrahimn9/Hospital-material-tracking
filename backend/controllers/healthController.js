const sequelize = require("../config/database");

/**
 * Whether the API can serve requests: 200 when the database answers, 503
 * when it does not. Load balancers and container checks call it.
 */
exports.getHealth = async (req, res) => {
  let database = "up";
  try {
    await sequelize.query("SELECT 1");
  } catch {
    database = "down";
  }
  const healthy = database === "up";
  res.status(healthy ? 200 : 503).json({
    status: healthy ? "ok" : "unavailable",
    database,
    uptime: Math.round(process.uptime()),
  });
};
