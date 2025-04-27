import { TiHome } from "react-icons/ti";
import { HiServer } from "react-icons/hi";
import { FaUsers } from "react-icons/fa";
import { BsDoorOpenFill } from "react-icons/bs";
import { MdAssignmentAdd } from "react-icons/md";

/** The pages of each area, as paths under the area's root. */
const staffPages = [
  { label: "Accueil", icon: TiHome, path: "" },
  { label: "Gestion des Matériaux", icon: HiServer, path: "materials" },
  { label: "Gestion de demandes", icon: MdAssignmentAdd, path: "demandes" },
];

export const NAVIGATION = {
  admin: [
    { label: "Tableau de Bord", icon: TiHome, path: "" },
    { label: "Gestion des Matériaux", icon: HiServer, path: "material-management" },
    { label: "Gestion des Utilisateurs", icon: FaUsers, path: "user-management" },
    { label: "Gestion des Salles et Structures", icon: BsDoorOpenFill, path: "room-department-management" },
    { label: "Demandes de réparation", icon: MdAssignmentAdd, path: "demandes" },
  ],
  technicien: staffPages,
  utilisateur: staffPages,
};
