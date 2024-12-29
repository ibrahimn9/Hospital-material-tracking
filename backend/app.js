const express = require("express");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const helmet = require("helmet");
const config = require("./config");
const ApiError = require("./utils/ApiError");
const globalError = require("./middlewares/errorMiddleware");

const authRoutes = require("./routes/authRoutes");
const materialRoutes = require("./routes/materialRoutes");
const compteRoutes = require("./routes/compteRoutes");
const structureRoutes = require("./routes/structureRoutes");
const serviceRoutes = require("./routes/serviceRoutes");
const bureauRoutes = require("./routes/bureauRoutes");
const salleRoutes = require("./routes/salleRoutes");
const demandeRoutes = require("./routes/demandeRoutes");
const rapportRoutes = require("./routes/rapportRoutes");

// Initialize express
const app = express();

// Middleware setup
// Security headers: no MIME sniffing, no framing, a strict referrer policy…
app.use(helmet());
app.use(cors({ origin: config.corsOrigins, credentials: true }));

app.use(express.json({ limit: "20kb" }));
app.use(cookieParser());

//Development logging
if (config.env === "development") {
  app.use(morgan("dev"));
  console.log(`Mode: ${config.env}`);
}

// Routes
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/material", materialRoutes);
app.use("/api/v1/compte", compteRoutes);
app.use("/api/v1/structures", structureRoutes);
app.use("/api/v1/services", serviceRoutes);
app.use("/api/v1/bureaux", bureauRoutes);
app.use("/api/v1/salles", salleRoutes);
app.use("/api/v1/demandes", demandeRoutes);
app.use("/api/v1/rapports", rapportRoutes);

// Handle unmounted routes
app.all("*", (req, res, next) => {
  next(new ApiError(`Can't find this route: ${req.originalUrl}`, 400));
});

// Global error handling middleware
app.use(globalError);

module.exports = app;
