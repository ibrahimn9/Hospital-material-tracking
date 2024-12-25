const jwt = require("jsonwebtoken");
const config = require("../config");
const bcrypt = require("bcryptjs");
const { Compte, Personne, Type } = require("../models");
const ApiError = require("../utils/ApiError");
const catchAsync = require("../utils/catchAsync");

const signToken = (id) => {
  return jwt.sign({ id }, config.jwtSecret, {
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

exports.login = catchAsync(async (req, res, next) => {
  const { username, password } = req.body;

  // 1. Check if username and password exist
  if (!username || !password) {
    return next(
      new ApiError(
        "Veuillez fournir un nom d'utilisateur et un mot de passe !",
        400
      )
    );
  }

  // 2. Check if user exists && password is correct
  const user = await Compte.scope("withPassword").findOne({ where: { username } });

  if (!user || !(await bcrypt.compare(password, user.password))) {
    return next(
      new ApiError("Nom d'utilisateur ou mot de passe incorrect", 401)
    );
  }

  // 3. Retrieve user type information
  const userType = await Type.findByPk(user.typeID); // Assuming Type is the model for user types

  // 4. If everything is okay, open the session
  const token = signToken(user.userId);

  res.cookie("jwt", token, sessionCookie());

  // The token stays in the httpOnly cookie, out of reach of page scripts.
  res.status(200).json({
    status: "success",
    data: {
      user: {
        id: user.userId,
        username: user.username,
        type: userType ? userType.TypeName : null, // Assuming 'name' is the field for type name
      },
    },
  });
});

exports.createUser = async (req, res, next) => {
  try {
    const { nom, prenom, date_naissance, username, password, typeName } =
      req.body;

    // Check if username already exists
    const existingUser = await Compte.findOne({ where: { username } });
    if (existingUser) {
      return res
        .status(400)
        .json({ message: "Le nom d'utilisateur existe déjà" });
    }

    // Create Personne record
    const personne = await Personne.create({ nom, prenom, date_naissance });

    // Find typeID by typeName
    const type = await Type.findOne({ where: { TypeName: typeName } });
    if (!type) {
      return res.status(400).json({ message: "Type de nom invalide" });
    }

    const typeID = type.typeID;

    // Create Compte record
    const user = await Compte.create({
      username,
      password,
      typeID,
      persID: personne.persID,
    });

    res.status(201).json({ message: "Utilisateur créé avec succès", user });
  } catch (error) {
    next(error);
  }
};

/** The signed-in account, as the web app needs it on every page load. */
exports.me = catchAsync(async (req, res) => {
  const personne = await Personne.findByPk(req.user.persID);
  res.status(200).json({
    status: "success",
    data: {
      user: {
        id: req.user.userId,
        username: req.user.username,
        type: req.user.Type ? req.user.Type.TypeName : null,
        nom: personne ? personne.nom : null,
        prenom: personne ? personne.prenom : null,
      },
    },
  });
});

/** Ends the session by removing its cookie. */
exports.logout = (req, res) => {
  const { maxAge, ...options } = sessionCookie();
  res.clearCookie("jwt", options);
  res.status(204).send();
};
