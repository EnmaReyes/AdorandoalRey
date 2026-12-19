import { api } from "./client.js";
import { normalizeUser } from "../lib/normalize.js";

export const getCurrentUser = async ({ signal } = {}) => {
  const { data } = await api.get("/api/user/edit", { signal });
  return normalizeUser(data);
};

export const updateCurrentUser = async (payload) => {
  const { data } = await api.put("/api/user/edit", payload);

  const message =
    typeof data === "string"
      ? data
      : data?.message || "Usuario actualizado con éxito!";

  const user =
    data && typeof data === "object"
      ? normalizeUser(data.user ?? data)
      : null;

  return { message, user };
};