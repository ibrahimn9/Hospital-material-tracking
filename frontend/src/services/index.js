import structures from "./structure";
import services from "./service";
import bureaux from "./bureau";
import salles from "./salle";
import materials from "./material";
import comptes from "./compte";
import demandes from "./demande";
import rapports from "./rapport";

/** The API client of each resource, by the name its queries are cached under. */
export default { structures, services, bureaux, salles, materials, comptes, demandes, rapports };
