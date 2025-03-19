import { Outlet } from "react-router-dom";
import SideNav from "../components/SideNav";
import NavBar from "../components/NavBar";

/** The frame of every signed-in page: side navigation, top bar, then the page. */
const AppLayout = () => (
  <div className="relative pb-10 bg-[#f5f5f5] w-full overflow-hidden min-h-screen">
    <SideNav />
    <div className="relative sm:ml-[200px] md:ml-[320px]">
      <NavBar />
      <main>
        <Outlet />
      </main>
    </div>
  </div>
);

export default AppLayout;
