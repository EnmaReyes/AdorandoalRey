import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../context/userContext.js";
import { Loading } from "../Loading/Loading.jsx";

const RequireAuth = ({ children }) => {
  const { status, isAuthenticated } = useAuth();
  const location = useLocation();

  if (status === "booting") {
    return <Loading />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children ?? <Outlet />;
};

export default RequireAuth;