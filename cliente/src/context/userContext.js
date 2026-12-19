import { createContext, useContext } from "react";

export const UserContext = createContext(null);

export const useAuth = () => {
  const context = useContext(UserContext);

  if (!context) {
    throw new Error("useAuth debe usarse dentro de UserProvider");
  }

  return context;
};