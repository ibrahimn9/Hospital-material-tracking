import { TiHome } from "react-icons/ti";
import { HiServer } from "react-icons/hi";
import { FaUsers } from "react-icons/fa";
import { BsDoorOpenFill } from "react-icons/bs";
import { MdAssignmentAdd } from "react-icons/md";

/** The pages of each area, as paths under the area's root. */
export const NAVIGATION = {
  admin: [
    { label: "Tableau de Bord", icon: TiHome, path: "" },
    { label: "Gestion des Matériaux", icon: HiServer, path: "material-management" },
    { label: "Gestion des Utilisateurs", icon: FaUsers, path: "user-management" },
    { label: "Gestion des Salles et Structures", icon: BsDoorOpenFill, path: "room-department-management" },
    { label: "Demandes de réparation", icon: MdAssignmentAdd, path: "demandes" },
  ],
  technicien: [
    { label: "Accueil", icon: TiHome, path: "" },
    { label: "Demandes de réparation", icon: MdAssignmentAdd, path: "demandes" },
    { label: "Mes matériels", icon: HiServer, path: "materials" },
  ],
  utilisateur: [
    { label: "Accueil", icon: TiHome, path: "" },
    { label: "Mes demandes", icon: MdAssignmentAdd, path: "demandes" },
    { label: "Mes matériels", icon: HiServer, path: "materials" },
  ],
};
