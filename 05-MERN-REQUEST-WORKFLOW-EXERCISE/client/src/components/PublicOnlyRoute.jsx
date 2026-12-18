import { Navigate } from "react-router";
import { useAuth } from "../context/useAuth.js";
import Loading from "./Loading.jsx";

function PublicOnlyRoute({ children }) {
  const { status } = useAuth();
  if (status === "loading") return <Loading label="Restoring your session…" />;
  if (status === "authenticated") {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

export default PublicOnlyRoute;
