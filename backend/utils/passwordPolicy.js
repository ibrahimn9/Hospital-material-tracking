/** Why a password is refused, or null when it is acceptable. */
const passwordProblem = (password) => {
  if (typeof password !== "string" || password.length < 8) {
    return "Le mot de passe doit contenir au moins 8 caractères.";
  }
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return "Le mot de passe doit contenir des lettres et des chiffres.";
  }
  return null;
};

module.exports = { passwordProblem };
