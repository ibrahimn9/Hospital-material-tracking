const http = require("http");
const config = require("./config");

config.assertValid();

const app = require("./app");
const sequelize = require("./config/database");

const PORT = process.env.PORT || 3000;

// Start server and connect to database
const server = http.createServer(app);

sequelize
  .authenticate()
  .then(() => {
    console.log("Connected to the database.");
    server.listen(PORT, () => {
      console.log(`Server is listening on PORT ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("Unable to connect to the database:", error);
  });

// Handle unhandled promise rejections
process.on("unhandledRejection", (err) => {
  console.error(`Unhandled Rejection Errors: ${err.name} | ${err.message}`);
  server.close(() => {
    process.exit(1);
  });
});
