const { rateLimit } = require("express-rate-limit");
const config = require("../config");

/** At most `max` requests per IP address in `minutes`, then 429. */
const createLimiter = (max, minutes) =>
  rateLimit({
    windowMs: minutes * 60 * 1000,
    limit: max,
    standardHeaders: "draft-7",
    legacyHeaders: false,
    handler: (req, res) =>
      res.status(429).json({
        status: "fail",
        message: "Trop de tentatives, veuillez réessayer dans quelques minutes.",
      }),
  });

// Slows down password guessing; the tests sign in far more often.
const loginLimiter = createLimiter(config.env === "test" ? 10000 : config.loginAttempts, 15);

module.exports = { createLimiter, loginLimiter };
