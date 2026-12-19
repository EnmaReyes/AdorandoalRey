import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../context/userContext.js";
import { Loading } from "../Loading/Loading.jsx";

const RequireAdmin = ({ children }) => {
  const { status, isAuthenticated, isAdmin } = useAuth();
  const location = useLocation();

  if (status === "booting") {
    return <Loading />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return children ?? <Outlet />;
};

export default RequireAdmin;