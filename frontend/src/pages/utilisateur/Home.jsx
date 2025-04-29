import RequestsHome from "../RequestsHome";

const Home = () => (
  <RequestsHome
    title="Accueil"
    intro="voici où en sont vos demandes de réparation."
    link={{ to: "/utilisateur/demandes", label: "Déposer ou suivre une demande" }}
  />
);

export default Home;
