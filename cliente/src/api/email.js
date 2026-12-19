import { api } from "./client.js";

export const sendContactEmail = async (payload) => {
  const { data } = await api.post("/api/email/contact", payload);
  return data;
};
