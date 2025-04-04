/** How an account is named in the app: first and last name, else its username. */
export const fullName = (compte) => {
  const person = compte?.Personne;
  return person ? `${person.prenom} ${person.nom}` : (compte?.username ?? "—");
};
