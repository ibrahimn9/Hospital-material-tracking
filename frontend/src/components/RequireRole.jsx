import { Navigate, useLocation } from "react-router-dom";
import { useStateContext } from "../context/StateContext";

/**
 * Shows its children to accounts of the given type only. Visitors go to the
 * sign-in page, which brings them back here; other accounts go to their own
 * area.
 */
const RequireRole = ({ role, children }) => {
  const { userData, sessionChecked } = useStateContext();
  const location = useLocation();

  if (!userData && !sessionChecked) {
    return (
      <div className="h-screen flex items-center justify-center text-darkGray" role="status">
        Chargement…
      </div>
    );
  }
  if (!userData) return <Navigate to="/" replace state={{ from: location.pathname }} />;
  if (userData.type !== role) return <Navigate to={`/${userData.type}`} replace />;
  return children;
};

export default RequireRole;
