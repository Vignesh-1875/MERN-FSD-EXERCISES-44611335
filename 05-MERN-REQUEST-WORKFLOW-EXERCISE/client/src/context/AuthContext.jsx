import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useNavigate } from "react-router";
import { getCurrentUser, login as loginApi, logout as logoutApi } from "../api/authApi.js";
import { setUnauthorizedHandler } from "../api/axiosClient.js";
import { getErrorMessage } from "../utils/errors.js";
import AuthContext from "./authContext.js";

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const [status, setStatus] = useState("loading");
  const [user, setUser] = useState(null);
  const [sessionError, setSessionError] = useState("");

  const clearSession = useCallback(() => {
    setUser(null);
    setStatus("guest");
    setSessionError("");
    navigate("/login", {
      replace: true,
      state: { notice: "Your session has expired. Please sign in again." },
    });
  }, [navigate]);

  useEffect(() => {
    setUnauthorizedHandler(clearSession);
    return () => setUnauthorizedHandler(undefined);
  }, [clearSession]);

  useEffect(() => {
    const controller = new AbortController();
    getCurrentUser({
      signal: controller.signal,
      skipUnauthorizedHandler: true,
    })
      .then((response) => {
        setUser(response.data.data);
        setStatus("authenticated");
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        setUser(null);
        setStatus("guest");
        if (error.response?.status !== 401) {
          setSessionError(getErrorMessage(error));
        }
      });

    return () => controller.abort();
  }, []);

  const signIn = useCallback(async (credentials) => {
    const response = await loginApi(credentials);
    setUser(response.data.data);
    setSessionError("");
    setStatus("authenticated");
  }, []);

  const signOut = useCallback(async () => {
    await logoutApi();
    setUser(null);
    setStatus("guest");
    setSessionError("");
  }, []);

  const reloadUser = useCallback(async () => {
    const response = await getCurrentUser();
    setUser(response.data.data);
    setStatus("authenticated");
    return response.data.data;
  }, []);

  const value = useMemo(
    () => ({
      status,
      user,
      sessionError,
      signIn,
      signOut,
      reloadUser,
    }),
    [status, user, sessionError, signIn, signOut, reloadUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
