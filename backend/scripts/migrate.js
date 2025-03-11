/**
 * npm run db:migrate             applies the pending migrations
 * npm run db:migrate -- status   lists the applied and pending ones
 * npm run db:migrate -- down     reverts the last one
 * npm run db:migrate -- down all reverts every one (the tables are dropped)
 */
require("../config").assertValid();
const { migrator, sequelize } = require("../db/migrator");

const main = async () => {
  const command = process.argv[2] || "up";
  if (command === "up") {
    await migrator.up();
  } else if (command === "down") {
    await migrator.down(process.argv[3] === "all" ? { to: /** @type {0} */ (0) } : undefined);
  } else if (command === "status") {
    const executed = await migrator.executed();
    const pending = await migrator.pending();
    executed.forEach((m) => console.log(`applied  ${m.name}`));
    pending.forEach((m) => console.log(`pending  ${m.name}`));
  } else {
    throw new Error(`Unknown command "${command}": use up, down or status`);
  }
};

main()
  .catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  })
  .finally(() => sequelize.close());
