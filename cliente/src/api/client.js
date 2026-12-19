import axios from "axios";
import { API_URL } from "../config.js";

let unauthorizedHandler = null;

export const setUnauthorizedHandler = (handler) => {
  unauthorizedHandler = typeof handler === "function" ? handler : null;
};

export const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  timeout: 15000,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401 && unauthorizedHandler) {
      unauthorizedHandler(error);
    }

    return Promise.reject(error);
  },
);

export const isCanceledError = (error) =>
  error?.code === "ERR_CANCELED" || axios.isCancel(error);