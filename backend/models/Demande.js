const { DataTypes } = require("sequelize");
const sequelize = require("../config/database");

const Demande = sequelize.define(
  "Demande",
  {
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
    // en_attente → en_cours → terminee, or rejetee (see utils/requestWorkflow.js).
    status: {
      type: DataTypes.STRING(20),
      allowNull: false,
      defaultValue: "en_attente",
    },
    materialID: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    // The technician handling the request.
    assignedTo: {
      type: DataTypes.INTEGER,
      allowNull: true,
    },
    takenAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    closedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  },
  {
    tableName: "demandes",
  },
);

module.exports = Demande;
