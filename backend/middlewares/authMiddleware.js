const jwt = require("jsonwebtoken");
const config = require("../config");
const { Compte, Type } = require("../models");
const ApiError = require("../utils/ApiError");
const catchAsync = require("../utils/catchAsync");

/** The session token: the httpOnly cookie, or a Bearer header for scripts. */
const tokenOf = (req) => {
  const header = req.headers.authorization;
  if (header && header.startsWith("Bearer ")) return header.slice(7);
  return req.cookies.jwt;
};

/**
 * Lets the request through only with a valid session, and puts the account
 * (with its type) on req.user.
 */
exports.protect = catchAsync(async (req, res, next) => {
  const token = tokenOf(req);
  if (!token) {
    return next(new ApiError("Vous n'êtes pas connecté.", 401));
  }

  let decoded;
  try {
    // The API signs { id, v } objects only (see signToken in authController).
    decoded = /** @type {import("jsonwebtoken").JwtPayload} */ (jwt.verify(token, config.jwtSecret));
  } catch {
    return next(new ApiError("Session invalide ou expirée, veuillez vous reconnecter.", 401));
  }

  const currentUser = await Compte.findByPk(decoded.id, { include: [{ model: Type }] });
  if (!currentUser) {
    return next(new ApiError("Le compte de cette session n'existe plus.", 401));
  }
  if (decoded.v !== currentUser.tokenVersion) {
    return next(new ApiError("Cette session a pris fin, veuillez vous reconnecter.", 401));
  }

  req.user = currentUser;
  next();
});

/** Lets the request through only for the given account types. */
exports.restrictTo =
  (...types) =>
  (req, res, next) => {
    if (!req.user || !types.includes(req.user.Type?.TypeName)) {
      return next(new ApiError("Vous n'avez pas accès à cette action.", 403));
    }
    next();
  };
