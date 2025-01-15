const { validationResult } = require("express-validator");
const ApiError = require("../utils/ApiError");

/**
 * Runs the given express-validator chains, then answers 400 with every
 * problem found, or lets the request through.
 */
const validate = (chains) => [
  ...chains,
  (req, res, next) => {
    const result = validationResult(req);
    if (result.isEmpty()) return next();
    const messages = [...new Set(result.array().map((error) => error.msg))];
    return next(new ApiError(messages.join(" "), 400));
  },
];

module.exports = validate;
