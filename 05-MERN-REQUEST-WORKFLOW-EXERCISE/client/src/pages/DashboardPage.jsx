import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../context/useAuth.js";
import PageFrame from "../components/PageFrame.jsx";
import Message from "../components/Message.jsx";
import { getErrorMessage } from "../utils/errors.js";

function DashboardPage() {
  const navigate = useNavigate();
  const { user, reloadUser, signOut } = useAuth();
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState("");

  async function handleReload() {
    setPending("reload");
    setMessage("");
    setError("");
    try {
      await reloadUser();
      setMessage("Profile reloaded.");
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setPending("");
    }
  }

  async function handleLogout() {
    setPending("logout");
    setError("");
    try {
      await signOut();
      navigate("/login", { replace: true });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
      setPending("");
    }
  }

  return (
    <PageFrame>
      <section className="welcome-panel">
        <div>
          <p className="eyebrow">LOANDESK OVERVIEW</p>
          <h1>{user.role === "ADMIN" ? "Administrator dashboard" : "Your dashboard"}</h1>
          <p className="muted">
            {user.role === "ADMIN"
              ? "Review and decide submitted loan requests."
              : "Manage your loan requests from draft through decision."}
          </p>
        </div>
        <span className="role-pill">{user.role}</span>
      </section>

      <Message message={error} />
      {message && <Message message={message} tone="success" />}

      <section className="profile-card">
        <div className="section-heading">
          <div>
            <p className="eyebrow">ACCOUNT</p>
            <h2>Profile information</h2>
          </div>
          <button
            className="button button-secondary"
            disabled={Boolean(pending)}
            onClick={handleReload}
            type="button"
          >
            {pending === "reload" ? "Reloading…" : "Reload profile"}
          </button>
        </div>
        <dl className="profile-grid">
          <div><dt>Name</dt><dd>{user.name}</dd></div>
          <div><dt>Email</dt><dd>{user.email}</dd></div>
          <div><dt>Age</dt><dd>{user.age}</dd></div>
          <div><dt>Role</dt><dd>{user.role}</dd></div>
        </dl>
      </section>

      <section className="dashboard-cta">
        <div>
          <h2>{user.role === "ADMIN" ? "Review requests" : "Your loan requests"}</h2>
          <p className="muted">
            {user.role === "ADMIN"
              ? "Open submitted requests to approve or reject them."
              : "Create a draft, submit it when ready, and track its progress."}
          </p>
        </div>
        <Link className="button button-primary" to="/requests">
          View requests
        </Link>
      </section>

      <div className="dashboard-footer">
        <button
          className="button button-danger"
          disabled={Boolean(pending)}
          onClick={handleLogout}
          type="button"
        >
          {pending === "logout" ? "Signing out…" : "Log out"}
        </button>
      </div>
    </PageFrame>
  );
}

export default DashboardPage;
