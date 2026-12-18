import { Navigate } from "react-router";
import { useAuth } from "../auth/useAuth.js";
import { LoadingScreen } from "./Ui.jsx";

export function ProtectedRoute({ children }) {
  const { status } = useAuth();

  if (status === "loading") return <LoadingScreen />;
  if (status === "guest") return <Navigate to="/login" replace />;
  return children;
}

export function PublicOnlyRoute({ children }) {
  const { status } = useAuth();

  if (status === "loading") return <LoadingScreen />;
  if (status === "authenticated") {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}
