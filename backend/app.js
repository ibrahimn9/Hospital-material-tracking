const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");
// helmet publishes its middleware as the default export.
const helmet = require("helmet").default;
const hpp = require("hpp");
const swaggerUi = require("swagger-ui-express");
const config = require("./config");
const ApiError = require("./utils/ApiError");
const globalError = require("./middlewares/errorMiddleware");
const requestLogger = require("./middlewares/requestLogger");

const authRoutes = require("./routes/authRoutes");
const materialRoutes = require("./routes/materialRoutes");
const compteRoutes = require("./routes/compteRoutes");
const structureRoutes = require("./routes/structureRoutes");
const serviceRoutes = require("./routes/serviceRoutes");
const bureauRoutes = require("./routes/bureauRoutes");
const salleRoutes = require("./routes/salleRoutes");
const demandeRoutes = require("./routes/demandeRoutes");
const rapportRoutes = require("./routes/rapportRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const { getHealth } = require("./controllers/healthController");
const openapi = require("./docs/openapi");

// Initialize express
const app = express();
app.set("trust proxy", config.trustProxy);

// Middleware setup
app.use(requestLogger);
// Security headers: no MIME sniffing, no framing, a strict referrer policy…
app.use(helmet());
// The web app reads the file name of a download (Content-Disposition) and
// the request id to quote in a bug report (X-Request-Id).
app.use(
  cors({
    origin: config.corsOrigins,
    credentials: true,
    exposedHeaders: ["Content-Disposition", "X-Request-Id"],
  }),
);

app.use(express.json({ limit: "20kb" }));
app.use(cookieParser());
// ?state=1&state=2 keeps the last value instead of an array a handler does not expect.
app.use(hpp());

// The API reference: the OpenAPI document, and Swagger UI to read and try it.
app.get("/api/docs/openapi.json", (req, res) => res.json(openapi));
app.use(
  "/api/docs",
  swaggerUi.serve,
  swaggerUi.setup(openapi, {
    customSiteTitle: "MatGuard API",
    // Try-it-out calls carry the session cookie of the browser.
    swaggerOptions: { withCredentials: true },
  }),
);

// Routes
app.get("/api/v1/health", getHealth);
app.use("/api/v1/auth", authRoutes);
app.use("/api/v1/materials", materialRoutes);
app.use("/api/v1/comptes", compteRoutes);
app.use("/api/v1/structures", structureRoutes);
app.use("/api/v1/services", serviceRoutes);
app.use("/api/v1/bureaux", bureauRoutes);
app.use("/api/v1/salles", salleRoutes);
app.use("/api/v1/demandes", demandeRoutes);
app.use("/api/v1/rapports", rapportRoutes);
app.use("/api/v1/dashboard", dashboardRoutes);

// Handle unmounted routes
app.all("*", (req, res, next) => {
  next(new ApiError(`Route introuvable : ${req.originalUrl}`, 404));
});

// Global error handling middleware
app.use(globalError);

module.exports = app;
