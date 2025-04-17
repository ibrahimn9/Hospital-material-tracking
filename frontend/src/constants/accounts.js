/** The kinds of account, as the API names them, and how the app shows them. */
export const ROLES = [
  { value: "admin", label: "Administrateur" },
  { value: "technicien", label: "Technicien" },
  { value: "utilisateur", label: "Utilisateur" },
];

export const roleLabel = (value) => ROLES.find((role) => role.value === value)?.label ?? value;
