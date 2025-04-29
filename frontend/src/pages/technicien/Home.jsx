import RequestsHome from "../RequestsHome";

const Home = () => (
  <RequestsHome
    title="Accueil"
    intro="voici où en sont les demandes de réparation."
    link={{ to: "/technicien/demandes", label: "Traiter les demandes" }}
  />
);

export default Home;
