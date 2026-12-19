import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { UserContext } from "./userContext.js";
import {
  getMe,
  login as loginRequest,
  logout as logoutRequest,
  register as registerRequest,
} from "../api/auth.js";
import { updateCurrentUser } from "../api/users.js";
import { isCanceledError, setUnauthorizedHandler } from "../api/client.js";
import { getApiErrorMessage, normalizeUser } from "../lib/normalize.js";

const STORAGE_KEY = "adorandoalrey.user.v1";
const LEGACY_STORAGE_KEY = "user";
const INACTIVITY_TIMEOUT_MS = 10 * 60 * 60 * 1000;
const ACTIVITY_THROTTLE_MS = 30 * 1000;
const ACTIVITY_EVENTS = [
  "mousedown",
  "mousemove",
  "keydown",
  "scroll",
  "touchstart",
  "touchmove",
];

const hasStorage = () => typeof window !== "undefined" && "localStorage" in window;

const readStoredUser = () => {
  if (!hasStorage()) return null;

  try {
    const raw =
      window.localStorage.getItem(STORAGE_KEY) ??
      window.localStorage.getItem(LEGACY_STORAGE_KEY);

    if (!raw) return null;

    return normalizeUser(JSON.parse(raw));
  } catch {
    return null;
  }
};

const writeStoredUser = (user) => {
  if (!hasStorage()) return;

  try {
    if (user) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
      window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
      window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    }
  } catch {
    // Si el almacenamiento no está disponible, la sesión sigue en memoria.
  }
};

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState(readStoredUser);
  const [status, setStatus] = useState("booting");
  const [error, setError] = useState(null);
  const [isStale, setIsStale] = useState(false);
  const inactivityTimerRef = useRef(null);

  const clearSession = useCallback(() => {
    setUser(null);
    setStatus("anonymous");
    setError(null);
    setIsStale(false);
  }, []);

  const applyUser = useCallback(
    (nextUser) => {
      const normalized = normalizeUser(nextUser);

      if (!normalized) {
        clearSession();
        return null;
      }

      setUser(normalized);
      setStatus("authenticated");
      setError(null);
      setIsStale(false);

      return normalized;
    },
    [clearSession],
  );

  const handleUnauthorized = useCallback(() => {
    clearSession();
  }, [clearSession]);

  useEffect(() => {
    writeStoredUser(user);
  }, [user]);

  useEffect(() => {
    setUnauthorizedHandler(handleUnauthorized);
    return () => setUnauthorizedHandler(null);
  }, [handleUnauthorized]);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    const bootstrap = async () => {
      try {
        const currentUser = await getMe({ signal: controller.signal });

        if (!active) return;

        if (currentUser) {
          applyUser(currentUser);
        } else {
          clearSession();
        }
      } catch (err) {
        if (!active || isCanceledError(err)) return;

        const statusCode = err?.response?.status;

        if (statusCode === 401 || statusCode === 404) {
          clearSession();
          return;
        }

        const cachedUser = readStoredUser();

        if (cachedUser) {
          setUser(cachedUser);
          setStatus("authenticated");
          setIsStale(true);
          setError(getApiErrorMessage(err));
        } else {
          clearSession();
          setError(getApiErrorMessage(err));
        }
      }
    };

    bootstrap();

    return () => {
      active = false;
      controller.abort();
    };
  }, [applyUser, clearSession]);

  const login = useCallback(
    async (credentials) => {
      const nextUser = await loginRequest(credentials);

      if (!nextUser) {
        throw new Error("No se pudo iniciar sesión.");
      }

      return applyUser(nextUser);
    },
    [applyUser],
  );

  const register = useCallback((payload) => registerRequest(payload), []);

  const logout = useCallback(async () => {
    clearSession();

    try {
      await logoutRequest();
    } catch {
      // La sesión local ya quedó cerrada; no bloqueamos la salida.
    }
  }, [clearSession]);

  const refreshUser = useCallback(async () => {
    try {
      const currentUser = await getMe();

      if (currentUser) {
        return applyUser(currentUser);
      }

      clearSession();
      return null;
    } catch (err) {
      const statusCode = err?.response?.status;

      if (statusCode === 401 || statusCode === 404) {
        clearSession();
        return null;
      }

      setIsStale(true);
      setError(getApiErrorMessage(err));
      return null;
    }
  }, [applyUser, clearSession]);

  const updateUser = useCallback(
    async (payload) => {
      const result = await updateCurrentUser(payload);

      if (result.user) {
        applyUser(result.user);
      } else {
        await refreshUser();
      }

      return result;
    },
    [applyUser, refreshUser],
  );

  useEffect(() => {
    if (status !== "authenticated") {
      if (inactivityTimerRef.current) {
        clearTimeout(inactivityTimerRef.current);
        inactivityTimerRef.current = null;
      }
      return undefined;
    }

    if (typeof document === "undefined") return undefined;

    let lastActivity = 0;

    const resetTimer = () => {
      if (inactivityTimerRef.current) {
        clearTimeout(inactivityTimerRef.current);
      }

      inactivityTimerRef.current = setTimeout(() => {
        logout();
      }, INACTIVITY_TIMEOUT_MS);
    };

    const handleActivity = () => {
      const now = Date.now();

      if (now - lastActivity < ACTIVITY_THROTTLE_MS) return;

      lastActivity = now;
      resetTimer();
    };

    resetTimer();

    ACTIVITY_EVENTS.forEach((event) =>
      document.addEventListener(event, handleActivity, { passive: true }),
    );

    return () => {
      ACTIVITY_EVENTS.forEach((event) =>
        document.removeEventListener(event, handleActivity),
      );

      if (inactivityTimerRef.current) {
        clearTimeout(inactivityTimerRef.current);
        inactivityTimerRef.current = null;
      }
    };
  }, [status, logout]);

  const isAuthenticated = status === "authenticated" && Boolean(user);
  const isAdmin = user?.admin === true;

  const value = useMemo(
    () => ({
      user,
      status,
      error,
      isStale,
      isAuthenticated,
      isAdmin,
      login,
      register,
      logout,
      refreshUser,
      updateUser,
    }),
    [
      user,
      status,
      error,
      isStale,
      isAuthenticated,
      isAdmin,
      login,
      register,
      logout,
      refreshUser,
      updateUser,
    ],
  );

  return (
    <UserContext.Provider value={value}>{children}</UserContext.Provider>
  );
};