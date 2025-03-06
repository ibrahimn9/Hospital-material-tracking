const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

/**
 * A room of an office, where equipment stands.
 * @typedef {object} SalleAttributes
 * @property {number} salleID
 * @property {string} salleName
 * @property {number} bureauID
 */

const Salle = /** @type {import("./types").ModelOf<SalleAttributes>} */ (
  sequelize.define(
    "Salle",
    {
      salleID: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      salleName: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      bureauID: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "bureaux",
          key: "bureauID",
        },
      },
    },
    {
      tableName: "salles",
    },
  )
);

module.exports = Salle;
