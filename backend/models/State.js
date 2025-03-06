const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

/**
 * A state of a piece of equipment: actif, endommagé or maintenance.
 * @typedef {object} StateAttributes
 * @property {number} stateID
 * @property {string} stateName
 */

const State = /** @type {import("./types").ModelOf<StateAttributes>} */ (
  sequelize.define(
    "States",
    {
      stateID: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      stateName: {
        type: DataTypes.STRING,
        allowNull: false,
      },
    },
    {
      tableName: "states",
    },
  )
);

module.exports = State;
