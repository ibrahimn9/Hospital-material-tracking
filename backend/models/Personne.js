const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

/**
 * The person behind an account.
 * @typedef {object} PersonneAttributes
 * @property {number} persID
 * @property {string} nom
 * @property {string} prenom
 * @property {string} date_naissance
 */

const Personne = /** @type {import("./types").ModelOf<PersonneAttributes>} */ (
  sequelize.define(
    "Personne",
    {
      persID: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      nom: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      prenom: {
        type: DataTypes.STRING,
        allowNull: false,
      },
      date_naissance: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },
    },
    {
      tableName: "personnes",
      timestamps: false,
    },
  )
);

module.exports = Personne;
