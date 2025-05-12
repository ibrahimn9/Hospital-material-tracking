import { useEffect, useRef } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { IoClose, IoLogOut } from "react-icons/io5";
import images from "../constants/images";
import { NAVIGATION } from "../constants/navigation";
import { useStateContext } from "../context/StateContext";
import auth from "../services/auth";

/**
 * The side navigation of the signed-in account's area, with the sign-out
 * button. From sm up it is always there; on a phone it is a drawer, `open`
 * from the top bar's menu button and closed by its own button, a tap beside
 * it or Escape.
 */
const SideNav = ({ open = false, onClose = () => {} }) => {
  const navigate = useNavigate();
  const { userData, setUserData } = useStateContext();
  const root = `/${userData?.type}`;
  const items = NAVIGATION[userData?.type] || [];

  const closeRef = useRef(null);

  // Open, the drawer takes the focus; Escape closes it.
  useEffect(() => {
    if (!open) return undefined;
    closeRef.current?.focus();
    const onKey = (event) => event.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  const logOut = async () => {
    // The API removes the session cookie; the page forgets the account.
    await auth.logout().catch(() => {});
    setUserData(undefined);
    navigate("/");
  };

  return (
    <>
      {open && (
        <div className="sm:hidden fixed inset-0 z-[90] bg-black/40" aria-hidden="true" onClick={onClose} />
      )}
      <div
        id="side-nav"
        className={`${open ? "flex" : "hidden"} sm:flex fixed left-0 top-0 h-screen z-[100] bg-white p-4 w-[80vw] max-w-[320px] sm:w-[200px] md:w-[320px] border-r border-gray4 flex-col items-center shadow-xl`}
      >
        <button
          type="button"
          ref={closeRef}
          onClick={onClose}
          className="sm:hidden self-end p-1 rounded-md text-gray-600"
          aria-label="Fermer le menu"
        >
          <IoClose className="text-2xl" aria-hidden="true" />
        </button>
        <NavLink to={root}>
          <img src={images.logo} className="h-[50px] w-auto" alt="MatGuard, accueil" />
        </NavLink>
        <nav aria-label="Navigation principale" className="mt-[5vh] overflow-y-auto w-full">
          {items.map(({ label, icon: Icon, path }) => (
            <NavLink
              key={label}
              to={path ? `${root}/${path}` : root}
              end
              className={({ isActive }) =>
                `py-2 sm:px-2 md:px-8 flex items-center rounded-md gap-12 text-md transition-colors duration-300 font-medium ${
                  isActive ? "bg-primary text-white" : "text-gray-500"
                } mb-5 hover:bg-primary hover:text-white`
              }
            >
              <Icon className="text-[22px] shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
          <button
            type="button"
            onClick={logOut}
            className="py-2 sm:px-2 md:px-8 mt-10 flex items-center rounded-md gap-3 text-md transition-colors duration-300 font-medium text-gray-500 hover:text-primary"
          >
            <IoLogOut className="text-[22px]" aria-hidden="true" />
            <span>Déconnexion</span>
          </button>
        </nav>
      </div>
    </>
  );
};

export default SideNav;
