import { useAuth } from "../context/useAuth.js";
import NotAllowedPage from "../pages/NotAllowedPage.jsx";

function RoleRoute({ role, children }) {
  const { user } = useAuth();
  if (user?.role !== role) return <NotAllowedPage />;
  return children;
}

export default RoleRoute;
