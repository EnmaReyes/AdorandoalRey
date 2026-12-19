import { api } from "./client.js";
import { normalizeUser } from "../lib/normalize.js";

export const login = async (credentials) => {
  const { data } = await api.post("/api/auth/login", credentials);
  return normalizeUser(data);
};

export const register = async (payload) => {
  const { data } = await api.post("/api/auth/register", payload);
  return data;
};

export const logout = async () => {
  await api.post("/api/auth/logout");
};

export const getMe = async ({ signal } = {}) => {
  const { data } = await api.get("/api/auth/me", { signal });
  return normalizeUser(data);
};