const ApiError = require("./ApiError");

/** The statuses of a repair request and how each one reads in the app. */
const STATUSES = {
  en_attente: "En attente",
  en_cours: "En cours",
  terminee: "Terminée",
  rejetee: "Rejetée",
};

/** What each action does: the statuses it starts from and the one it leads to. */
const ACTIONS = {
  take: { from: ["en_attente"], to: "en_cours" },
  close: { from: ["en_cours"], to: "terminee" },
  reject: { from: ["en_attente", "en_cours"], to: "rejetee" },
};

/**
 * The status a request reaches by the action, or a 409 naming why the
 * action does not apply to a request in its current status.
 */
const transition = (status, action) => {
  const rule = ACTIONS[action];
  if (!rule) throw new Error(`Unknown request action "${action}"`);
  if (!rule.from.includes(status)) {
    throw new ApiError(`Action impossible sur une demande « ${STATUSES[status] || status} ».`, 409);
  }
  return rule.to;
};

module.exports = { STATUSES, ACTIONS, transition };
