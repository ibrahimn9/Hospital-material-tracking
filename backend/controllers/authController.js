const jwt = require("jsonwebtoken");
const config = require("../config");
const bcrypt = require("bcryptjs");
const { Compte, Personne, Type } = require("../models");
const ApiError = require("../utils/ApiError");
const catchAsync = require("../utils/catchAsync");

// The token carries the account's session counter, checked on every request.
const signToken = (user) => {
  return jwt.sign({ id: user.userId, v: user.tokenVersion }, config.jwtSecret, {
    expiresIn: `${config.sessionHours}h`,
  });
};

/**
 * The session cookie: out of reach of page scripts, sent on same-site
 * requests only, over HTTPS in production, expiring with its token.
 */
const sessionCookie = () => ({
  httpOnly: true,
  sameSite: "lax",
  secure: config.env === "production",
  maxAge: config.sessionHours * 60 * 60 * 1000,
});

/** What the web app knows of an account: who it is and what it may do. */
const describe = async (compte) => {
  const [type, personne] = await Promise.all([
    Type.findByPk(compte.typeID),
    compte.persID ? Personne.findByPk(compte.persID) : null,
  ]);
  return {
    id: compte.userId,
    username: compte.username,
    type: type ? type.TypeName : null,
    nom: personne ? personne.nom : null,
    prenom: personne ? personne.prenom : null,
  };
};

exports.login = catchAsync(async (req, res, next) => {
  const { username, password } = req.body;

  // 1. The fields were checked by loginValidator

  // 2. Check if user exists && password is correct
  const user = await Compte.scope("withPassword").findOne({ where: { username } });

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return next(
      new ApiError("Nom d'utilisateur ou mot de passe incorrect", 401)
    );
  }

  // 3. If everything is okay, open the session
  const token = signToken(user);

  res.cookie("jwt", token, sessionCookie());

  // The token stays in the httpOnly cookie, out of reach of page scripts.
  res.status(200).json({
    status: "success",
    data: { user: await describe(user) },
  });
});

/** The signed-in account, as the web app needs it on every page load. */
exports.me = catchAsync(async (req, res) => {
  res.status(200).json({ status: "success", data: { user: await describe(req.user) } });
});
/**
 * Changes the password of the signed-in account once its current one is
 * confirmed. Other sessions end; this one goes on with a fresh cookie.
 */
exports.changePassword = catchAsync(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const compte = await Compte.scope("withPassword").findByPk(req.user.userId);
  if (!(await bcrypt.compare(currentPassword, compte.password))) {
    throw new ApiError("Le mot de passe actuel est incorrect.", 400);
  }
  compte.password = newPassword;
  await compte.save();
  res.cookie("jwt", signToken(compte), sessionCookie());
  res.status(204).send();
});

/** Changes the name of the signed-in account's holder. */
exports.updateProfile = catchAsync(async (req, res) => {
  const changes = {};
  for (const field of ["nom", "prenom"]) {
    if (req.body[field] !== undefined) changes[field] = req.body[field];
  }
  const personne = req.user.persID ? await Personne.findByPk(req.user.persID) : null;
  // The birth date is required, so only an administrator creates the person.
  if (!personne) {
    throw new ApiError("Ce compte n'a pas de fiche personnelle : demandez-la à un administrateur.", 400);
  }
  await personne.update(changes);
  res.status(200).json({ status: "success", data: { user: await describe(req.user) } });
});

/** Ends the session by removing its cookie. */
exports.logout = (req, res) => {
  const { maxAge, ...options } = sessionCookie();
  res.clearCookie("jwt", options);
  res.status(204).send();
};
