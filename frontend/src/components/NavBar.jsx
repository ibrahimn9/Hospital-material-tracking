import { HiMenu } from "react-icons/hi";
import { Link } from "react-router-dom";
import { roleLabel } from "../constants/accounts";
import { useStateContext } from "../context/StateContext";

/** The top bar: the menu button on phones, the greeting and the account. */
const NavBar = ({ menuOpen = false, onMenu = () => {} }) => {
  const { userData } = useStateContext();

  const fullName = [userData?.prenom, userData?.nom].filter(Boolean).join(" ");
  const initials =
    [userData?.prenom, userData?.nom]
      .filter(Boolean)
      .map((part) => part[0].toUpperCase())
      .join("") || userData?.username?.[0]?.toUpperCase();

  return (
    <header className="sticky bg-white border-b border-gray4 bg-opacity-98 top-[0] z-10">
      <div className="px-2 md:px-6">
        <div className="flex justify-between h-16">
          {/* Left side */}
          <div className="flex items-center gap-4">
            <button
              id="menu-button"
              type="button"
              onClick={onMenu}
              className="sm:hidden p-2 -ml-2 rounded-md text-darkGray"
              aria-label="Ouvrir le menu"
              aria-expanded={menuOpen}
              aria-controls="side-nav"
            >
              <HiMenu className="text-2xl" aria-hidden="true" />
            </button>
            <p className="hidden min-[400px]:block text-darkGray font-medium text-sm">
              Bienvenue{fullName ? `, ${fullName}` : ""}
            </p>
          </div>
          {/* Right side */}
          <div className="flex items-center gap-4">
            <Link
              to={`/${userData?.type}/profil`}
              className="flex items-center text-sm rounded-md hover:bg-gray-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"
              title="Mon profil"
            >
              <div
                className="h-10 w-10 rounded-full bg-lightGray flex justify-center items-center"
                aria-hidden="true"
              >
                {initials}
              </div>
              <div className="px-4 py-2 text-sm text-gray-700 text-left">
                <p className="font-semibold">{userData?.username?.toUpperCase()}</p>
                <p className="text-xs text-gray-500">{roleLabel(userData?.type)} · Mon profil</p>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
};

export default NavBar;
