/**
 * npm run db:seed   creates the first administrator account
 *
 * Idempotent: an account that already exists is left as it is. Without
 * SEED_ADMIN_PASSWORD a random password is generated and printed once.
 */
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const sequelize = require("../config/database");
const { Compte, Personne, Type } = require("../models");

const createAccount = async ({ username, password, typeName, nom, prenom }) => {
  if (await Compte.findOne({ where: { username } })) {
    console.log(`${username}: already exists`);
    return;
  }
  const type = await Type.findOne({ where: { TypeName: typeName } });
  if (!type) throw new Error(`Unknown account type "${typeName}": run npm run db:migrate first`);

  const generated = !password;
  const secret = password || crypto.randomBytes(9).toString("base64url");
  await sequelize.transaction(async (transaction) => {
    const personne = await Personne.create(
      { nom, prenom, date_naissance: "1990-01-01" },
      { transaction },
    );
    await Compte.create(
      {
        username,
        password: await bcrypt.hash(secret, 12),
        typeID: type.typeID,
        persID: personne.persID,
      },
      { transaction },
    );
  });
  console.log(`${username}: created${generated ? `, password ${secret}` : ""}`);
};

const main = async () => {
  await createAccount({
    username: process.env.SEED_ADMIN_USERNAME || "admin",
    password: process.env.SEED_ADMIN_PASSWORD,
    typeName: "admin",
    nom: process.env.SEED_ADMIN_NOM || "Administrateur",
    prenom: process.env.SEED_ADMIN_PRENOM || "Principal",
  });
};

main()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => sequelize.close());
