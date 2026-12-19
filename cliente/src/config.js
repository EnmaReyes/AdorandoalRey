export const API_URL =
  import.meta.env.VITE_API_URL ||
  (import.meta.env.MODE === "production"
    ? "https://api.adorandoalrey.com"
    : "http://localhost:4000");

export const FRONT_URL =
  import.meta.env.VITE_FRONT_URL ||
  (import.meta.env.MODE === "production"
    ? "https://adorandoalrey.com"
    : typeof window !== "undefined"
      ? window.location.origin
      : "https://adorandoalrey.com");