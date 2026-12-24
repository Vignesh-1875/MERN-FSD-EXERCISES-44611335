import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useNavigate } from "react-router";
import api, { setUnauthorizedHandler } from "../api/client.js";
import { getApiErrorMessage } from "../utils/apiErrors.js";
import { AuthContext } from "./context.js";

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const [status, setStatus] = useState("loading");
  const [user, setUser] = useState(null);
  const [sessionError, setSessionError] = useState("");

  const handleUnauthorized = useCallback(() => {
    setUser(null);
    setStatus("guest");
    setSessionError("");

    if (window.location.pathname !== "/login") {
      navigate("/login", { replace: true });
    }
  }, [navigate]);

  useEffect(() => {
    setUnauthorizedHandler(handleUnauthorized);
    return () => setUnauthorizedHandler(undefined);
  }, [handleUnauthorized]);

  useEffect(() => {
    const controller = new AbortController();

    async function restoreSession() {
      try {
        const response = await api.get("/auth/me", {
          signal: controller.signal,
          skipUnauthorizedHandler: true,
        });
        setUser(response.data.data);
        setStatus("authenticated");
      } catch (error) {
        if (controller.signal.aborted) return;

        setUser(null);
        setStatus("guest");
        if (error.response?.status === 401) {
          setSessionError("Session expired");
        } else {
          setSessionError(getApiErrorMessage(error));
        }
      }
    }

    restoreSession();
    return () => controller.abort();
  }, []);

  const login = useCallback(async (credentials) => {
    const response = await api.post("/auth/login", credentials);
    setUser(response.data.data);
    setSessionError("");
    setStatus("authenticated");
  }, []);

  const register = useCallback(async (details) => {
    const response = await api.post("/auth/register", details);
    setSessionError("");
    return response.data;
  }, []);

  const refreshProfile = useCallback(async () => {
    const response = await api.get("/auth/me");
    setUser(response.data.data);
    setStatus("authenticated");
    return response.data.data;
  }, []);

  const logout = useCallback(async () => {
    await api.post("/auth/logout");
    setUser(null);
    setStatus("guest");
    setSessionError("");
  }, []);

  const value = useMemo(
    () => ({
      status,
      user,
      sessionError,
      login,
      register,
      refreshProfile,
      logout,
    }),
    [status, user, sessionError, login, register, refreshProfile, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
