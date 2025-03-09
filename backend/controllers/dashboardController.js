const { QueryTypes } = require("sequelize");
const sequelize = require("../config/database");
const { Material, State } = require("../models");
const catchAsync = require("../utils/catchAsync");
const { STATUSES } = require("../utils/requestWorkflow");

/**
 * The rows of a read-only query. Counts go through Number(): the driver
 * may return a BIGINT as a string.
 * @param {string} sql
 * @param {Record<string, unknown>} [replacements]
 * @returns {Promise<Array<Record<string, any>>>}
 */
const select = (sql, replacements) => sequelize.query(sql, { type: QueryTypes.SELECT, replacements });

/** The equipment by state, by type and by structure (structures without any count 0). */
const equipment = async () => {
  const [total, states, byStateRows, byType, byStructure] = await Promise.all([
    Material.count(),
    State.findAll({ attributes: ["stateID", "stateName"], order: [["stateID", "ASC"]] }),
    select("SELECT stateID, COUNT(*) AS count FROM materials GROUP BY stateID"),
    select("SELECT type, COUNT(*) AS count FROM materials GROUP BY type ORDER BY type"),
    select(
      `SELECT st.structureID, st.structureName, COUNT(m.materialID) AS count
         FROM structures st
         LEFT JOIN services s ON s.structureID = st.structureID
         LEFT JOIN bureaux b ON b.servID = s.servID
         LEFT JOIN salles sa ON sa.bureauID = b.bureauID
         LEFT JOIN materials m ON m.salleID = sa.salleID
        GROUP BY st.structureID, st.structureName
        ORDER BY st.structureName`,
    ),
  ]);
  const countOf = Object.fromEntries(byStateRows.map((row) => [row.stateID, Number(row.count)]));
  return {
    total,
    byState: states.map(({ stateID, stateName }) => ({ stateID, stateName, count: countOf[stateID] || 0 })),
    byType: byType.map((row) => ({ type: row.type, count: Number(row.count) })),
    byStructure: byStructure.map((row) => ({ ...row, count: Number(row.count) })),
  };
};

/** The months from `count - 1` months ago to this one, as "YYYY-MM" (UTC). */
const lastMonths = (count, now = new Date()) =>
  Array.from({ length: count }, (_, i) => {
    const month = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (count - 1 - i), 1));
    return month.toISOString().slice(0, 7);
  });

/**
 * The requests by status, how many are still open, and how many were filed
 * in each of the last twelve months. Staff count every request, the others
 * their own.
 */
const requests = async (user) => {
  const staff = ["admin", "technicien"].includes(user.Type?.TypeName);
  const scope = staff ? "" : "AND idCompte = :userId";
  const months = lastMonths(12);
  const [byStatusRows, perMonthRows] = await Promise.all([
    select(`SELECT status, COUNT(*) AS count FROM demandes WHERE 1 = 1 ${scope} GROUP BY status`, {
      userId: user.userId,
    }),
    select(
      `SELECT DATE_FORMAT(date, '%Y-%m') AS month, COUNT(*) AS count FROM demandes
        WHERE date >= :since ${scope} GROUP BY month`,
      { userId: user.userId, since: `${months[0]}-01` },
    ),
  ]);
  const byStatus = Object.fromEntries(Object.keys(STATUSES).map((status) => [status, 0]));
  for (const row of byStatusRows) byStatus[row.status] = Number(row.count);
  const perMonthOf = Object.fromEntries(perMonthRows.map((row) => [row.month, Number(row.count)]));
  return {
    open: byStatus.en_attente + byStatus.en_cours,
    byStatus,
    perMonth: months.map((month) => ({ month, count: perMonthOf[month] || 0 })),
  };
};

/** The figures of the home pages, computed by the database. */
exports.getDashboard = catchAsync(async (req, res) => {
  const [materials, demandes] = await Promise.all([equipment(), requests(req.user)]);
  res.status(200).json({ materials, demandes });
});

exports.lastMonths = lastMonths;
