import { Link } from "react-router";
import { useAuth } from "../context/useAuth.js";

function PageFrame({ children }) {
  const { user } = useAuth();

  return (
    <div className="site-shell">
      <header className="site-header">
        <Link className="wordmark" to="/dashboard">
          <span className="wordmark-icon" aria-hidden="true">L</span>
          <span>LoanDesk</span>
        </Link>
        <nav className="site-nav" aria-label="Main navigation">
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/requests">Requests</Link>
        </nav>
        {user && (
          <span className="user-chip">
            {user.name} <span>{user.role}</span>
          </span>
        )}
      </header>
      <main className="page-content">{children}</main>
    </div>
  );
}

export default PageFrame;
