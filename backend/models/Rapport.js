const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

/**
 * The report a technician writes when closing a request: one per request.
 * @typedef {object} RapportAttributes
 * @property {number} id
 * @property {number} idCompte
 * @property {number} idDemande
 * @property {Date | null} date
 * @property {string} context
 */

const Rapport = /** @type {import("./types").ModelOf<RapportAttributes>} */ (
  sequelize.define(
    "Rapport",
    {
      id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      idCompte: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "comptes",
          key: "userId",
        },
      },
      idDemande: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
          model: "demandes",
          key: "id",
        },
      },
      date: {
        type: DataTypes.DATE,
      },
      context: {
        type: DataTypes.TEXT,
        allowNull: false,
      },
    },
    {
      tableName: "rapports",
    },
  )
);

module.exports = Rapport;
