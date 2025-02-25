const { QueryTypes } = require("sequelize");
const sequelize = require("../config/database");
const { Material, State } = require("../models");
const catchAsync = require("../utils/catchAsync");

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

/** The figures of the home pages, computed by the database. */
exports.getDashboard = catchAsync(async (req, res) => {
  res.status(200).json({ materials: await equipment() });
});
