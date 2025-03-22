import { useStateContext } from "../context/StateContext";

const NavBar = () => {
  const { userData } = useStateContext();

  const fullName = [userData?.prenom, userData?.nom].filter(Boolean).join(" ");
  const initials =
    [userData?.prenom, userData?.nom]
      .filter(Boolean)
      .map((part) => part[0].toUpperCase())
      .join("") || userData?.username?.[0]?.toUpperCase();

  return (
    <nav className="sticky bg-white border-b border-gray4 bg-opacity-98 top-[0] z-10">
      <div className="px-2 md:px-6">
        <div className="flex justify-between h-16">
          {/* Left side */}
          <div className="flex items-center gap-4">
            <p className="text-darkGray font-medium text-sm">Bienvenue{fullName ? `, ${fullName}` : ""}</p>
          </div>
          {/* Right side */}
          <div className="flex items-center gap-4">
            <div className="flex items-center text-sm">
              <div
                className="h-10 w-10 rounded-full bg-lightGray flex justify-center items-center"
                aria-hidden="true"
              >
                {initials}
              </div>
              <div className="px-4 py-2 text-sm text-gray-700 text-left">
                <p className="font-semibold">{userData?.username?.toUpperCase()}</p>
                <p className="text-xs text-gray-500 capitalize">{userData?.type}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default NavBar;
