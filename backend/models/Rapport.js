const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Rapport = sequelize.define(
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
);

module.exports = Rapport;
