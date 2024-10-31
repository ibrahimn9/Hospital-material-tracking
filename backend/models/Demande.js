const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Demande = sequelize.define("Demande", {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  idCompte: {
    type: DataTypes.INTEGER,
    allowNull: false,
    references: {
      model: "comptes",
      key: "userId",
    },
  },
  date: {
    type: DataTypes.DATE,
  },
  type: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  desc: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  remarque: {
    type: DataTypes.STRING,
    allowNull: true,
  },
  decision: {
    type: DataTypes.STRING,
    allowNull: true,
  },
}, {
  tableName: "demandes",
});

module.exports = Demande;
