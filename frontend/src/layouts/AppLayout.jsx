import { useCallback, useEffect, useRef, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import SideNav from "../components/SideNav";
import NavBar from "../components/NavBar";

/** The frame of every signed-in page: side navigation, top bar, then the page. */
const AppLayout = () => {
  const { pathname } = useLocation();
  const mainRef = useRef(null);
  const firstRender = useRef(true);
  // The side navigation as a drawer on phones; always shown from sm up.
  const [menuOpen, setMenuOpen] = useState(false);
  const openMenu = useCallback(() => setMenuOpen(true), []);
  // Closed by hand, the drawer gives the focus back to the button that opened it.
  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    document.getElementById("menu-button")?.focus();
  }, []);

  // After a move to another page, the focus starts at its content, as on a
  // new page load. The path only: a filter in the query string keeps it.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    setMenuOpen(false);
    mainRef.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="relative pb-10 bg-[#f5f5f5] w-full overflow-hidden min-h-screen">
      {/* The first stop of the keyboard: past the navigation, to the page. */}
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[200] focus:px-4 focus:py-2 focus:rounded-md focus:bg-primary focus:text-white"
      >
        Aller au contenu
      </a>
      <SideNav open={menuOpen} onClose={closeMenu} />
      <div className="relative sm:ml-[200px] md:ml-[320px]">
        <NavBar menuOpen={menuOpen} onMenu={openMenu} />
        <main id="contenu" ref={mainRef} tabIndex={-1} className="focus:outline-none">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AppLayout;
