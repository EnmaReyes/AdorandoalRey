import { useAuth } from "../../context/userContext.js";
import { Loading } from "../Loading/Loading.jsx";

const AuthGate = ({ children }) => {
  const { status } = useAuth();

  if (status === "booting") {
    return <Loading />;
  }

  return children;
};

export default AuthGate;