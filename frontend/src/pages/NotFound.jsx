import { Link } from "react-router-dom";
import images from "../constants/images";
import { useStateContext } from "../context/StateContext";
import { usePageTitle } from "../hooks/usePageTitle";

/** The page of any address the app does not know. */
const NotFound = () => {
  usePageTitle("Page introuvable");
  const { userData } = useStateContext();
  return (
    <main className="h-screen w-full flex flex-col items-center justify-center gap-4 bg-[#f5f5f5] p-6 text-center">
      <img src={images.logo} alt="MatGuard" className="h-[50px] w-auto" />
      <h1 className="text-2xl font-bold text-primary">Page introuvable</h1>
      <p className="text-darkGray">Cette adresse ne correspond à aucune page de l&apos;application.</p>
      <Link
        to={userData ? `/${userData.type}` : "/"}
        className="py-2 px-4 rounded-md bg-primary text-white font-medium hover:opacity-80"
      >
        {userData ? "Retour à l'accueil" : "Se connecter"}
      </Link>
    </main>
  );
};

export default NotFound;
