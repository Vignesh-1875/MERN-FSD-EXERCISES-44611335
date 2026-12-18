import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../auth/useAuth.js";
import { FormError } from "../components/Ui.jsx";
import { getApiErrorMessage } from "../utils/apiErrors.js";

function DashboardPage() {
  const navigate = useNavigate();
  const { user, refreshProfile, logout } = useAuth();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pendingAction, setPendingAction] = useState("");

  async function handleRefresh() {
    setPendingAction("refresh");
    setError("");
    setMessage("");
    try {
      await refreshProfile();
      setMessage("Profile refreshed.");
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
    } finally {
      setPendingAction("");
    }
  }

  async function handleLogout() {
    setPendingAction("logout");
    setError("");
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (requestError) {
      setError(getApiErrorMessage(requestError));
      setPendingAction("");
    }
  }

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <Link className="brand" to="/dashboard">
          <span className="brand-mark brand-mark-small" aria-hidden="true">
            U
          </span>
          <span>Account</span>
        </Link>
        <span className="role-pill">{user.role}</span>
      </header>

      <section className="dashboard-content">
        <p className="eyebrow">YOUR ACCOUNT</p>
        <h1>{user.role === "ADMIN" ? "Admin Dashboard" : "User Dashboard"}</h1>
        <p className="muted">You’re signed in and your profile is up to date.</p>

        <FormError message={error} />
        {message && (
          <div className="notice notice-success" role="status">
            {message}
          </div>
        )}

        <section className="profile-card" aria-labelledby="profile-heading">
          <h2 id="profile-heading">Profile information</h2>
          <dl className="profile-list">
            <div>
              <dt>Name</dt>
              <dd>{user.name}</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>{user.email}</dd>
            </div>
            <div>
              <dt>Age</dt>
              <dd>{user.age}</dd>
            </div>
            <div>
              <dt>Role</dt>
              <dd>{user.role}</dd>
            </div>
          </dl>
        </section>

        <div className="dashboard-actions">
          <button
            className="button button-secondary"
            disabled={Boolean(pendingAction)}
            onClick={handleRefresh}
            type="button"
          >
            {pendingAction === "refresh" ? "Refreshing…" : "Reload profile"}
          </button>
          <button
            className="button button-danger"
            disabled={Boolean(pendingAction)}
            onClick={handleLogout}
            type="button"
          >
            {pendingAction === "logout" ? "Signing out…" : "Log out"}
          </button>
        </div>
      </section>
    </main>
  );
}

export default DashboardPage;
